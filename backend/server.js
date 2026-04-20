const express = require('express');
const cors = require('cors');
const os = require('os');

const app = express();
app.use(cors());
app.use(express.json());

const items = [
    { id: 1, name: 'Produkt A' },
    { id: 2, name: 'Produkt B' }
];

// Globalny licznik obsłużonych żądań
let totalRequests = 0;

// Middleware zliczający każde żądanie
app.use((req, res, next) => {
    totalRequests++;
    next();
});

app.get('/items', (req, res) => {
    res.json(items);
});

app.post('/items', (req, res) => {
    const newItem = {
        id: items.length ? items[items.length - 1].id + 1 : 1,
        name: req.body.name || 'Nowy produkt'
    };
    items.push(newItem);
    res.status(201).json(newItem);
});

// NOWOŚĆ: Endpoint Healthcheck
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime()
    });
});

// ZAKTUALIZOWANE: Endpoint Statystyk
app.get('/stats', (req, res) => {
    res.json({
        totalItems: items.length,
        backendInstance: process.env.INSTANCE_ID || os.hostname(),
        serverTime: new Date().toISOString(),
        totalRequests: totalRequests,
        uptime: process.uptime()
    });
});

if (require.main === module) {
    app.listen(PORT, () => console.log(`Backend działa na porcie ${PORT}`));
}

// Eksportujemy aplikację na potrzeby testów
module.exports = app;