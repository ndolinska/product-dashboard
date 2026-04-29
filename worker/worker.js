const fs = require('fs');
const { Pool } = require('pg');

const dbUser = fs.existsSync('/run/secrets/db_user') ? fs.readFileSync('/run/secrets/db_user', 'utf8').trim() : 'user';
const dbPassword = fs.existsSync('/run/secrets/db_password') ? fs.readFileSync('/run/secrets/db_password', 'utf8').trim() : 'pass';

const pool = new Pool({
    host: 'postgres',
    user: dbUser,
    password: dbPassword,
    database: process.env.POSTGRES_DB || 'products',
    port: 5432,
});

console.log("Worker uruchomiony. Oczekiwanie na zadania...");
setInterval(() => {
    pool.query('SELECT NOW()')
        .then(res => console.log('Worker: Ping bazy danych OK:', res.rows[0].now))
        .catch(err => console.error('Worker: Błąd bazy:', err.message));
}, 5000);