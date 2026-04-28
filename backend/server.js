const express = require('express');
const cors = require('cors');
const os = require('os');
const { Pool } = require('pg');
const redis = require('redis');

const app = express();
app.use(cors());
app.use(express.json());

// Konfiguracja PostgreSQL
const pool = new Pool({
    host: process.env.DB_HOST || 'postgres',
    user: process.env.DB_USER || 'user',
    password: process.env.DB_PASSWORD || 'pass',
    database: process.env.DB_NAME || 'products',
    port: 5432,
});

// Automatyczne utworzenie tabeli przy starcie
pool.query(`
    CREATE TABLE IF NOT EXISTS items (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL
    )
`).catch(err => console.error("Błąd tworzenia tabeli:", err));

// Konfiguracja Redis
const redisClient = redis.createClient({
    url: process.env.REDIS_URL || 'redis://redis:6379'
});
redisClient.on('error', (err) => console.error('Redis Error:', err));
redisClient.connect().catch(console.error);

let totalRequests = 0;
app.use((req, res, next) => {
    totalRequests++;
    next();
});

// Endpointy PostgreSQL
app.get('/items', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM items ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/items', async (req, res) => {
    try {
        const name = req.body.name || 'Nowy produkt';
        const result = await pool.query('INSERT INTO items (name) VALUES ($1) RETURNING *', [name]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Endpoint Healthcheck z weryfikacją połączeń
app.get('/health', async (req, res) => {
    let pgStatus = 'disconnected';
    let redisStatus = redisClient.isReady ? 'connected' : 'disconnected';
    
    try {
        await pool.query('SELECT 1');
        pgStatus = 'connected';
    } catch (e) {
        pgStatus = 'error';
    }

    res.json({
        status: 'ok',
        uptime: process.uptime(),
        services: {
            postgres: pgStatus,
            redis: redisStatus
        }
    });
});

// Endpoint statystyk z wykorzystaniem Cache Redis
app.get('/stats', async (req, res) => {
    try {
        const cachedStats = await redisClient.get('api_stats');
        
        // HIT: Zwracamy dane z Redis
        if (cachedStats) {
            res.setHeader('X-Cache', 'HIT');
            return res.json(JSON.parse(cachedStats));
        }

        // MISS: Obliczamy dane z PostgreSQL
        const result = await pool.query('SELECT COUNT(*) FROM items');
        const stats = {
            totalItems: parseInt(result.rows[0].count),
            backendInstance: process.env.INSTANCE_ID || os.hostname(),
            serverTime: new Date().toISOString(),
            totalRequests: totalRequests,
            uptime: process.uptime()
        };

        // Zapisujemy do Redis z TTL 10 sekund
        await redisClient.set('api_stats', JSON.stringify(stats), { EX: 10 });

        res.setHeader('X-Cache', 'MISS');
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = 3000;
if (require.main === module) {
    app.listen(PORT, () => console.log(`Backend działa na porcie ${PORT}`));
}
module.exports = app;