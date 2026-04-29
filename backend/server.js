const express = require('express');
const cors = require('cors');
const os = require('os');
const { Pool } = require('pg');
const redis = require('redis');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Wczytywanie konfiguracji z Compose Config (niemutowalny plik JSON)
let appConfig = { timeout: 3000, environment: "default" };
if (fs.existsSync('/app/app.config.json')) {
    appConfig = JSON.parse(fs.readFileSync('/app/app.config.json', 'utf8'));
    console.log(`Wczytano konfigurację z pliku: ${appConfig.environment}`);
}

// 2. Wczytywanie haseł z Docker Secrets (zamiast zmiennych środowiskowych)
const dbUser = fs.existsSync('/run/secrets/db_user') ? fs.readFileSync('/run/secrets/db_user', 'utf8').trim() : 'user';
const dbPassword = fs.existsSync('/run/secrets/db_password') ? fs.readFileSync('/run/secrets/db_password', 'utf8').trim() : 'pass';

const pool = new Pool({
    host: 'postgres',
    user: dbUser,
    password: dbPassword,
    database: process.env.POSTGRES_DB || 'products',
    port: 5432,
    connectionTimeoutMillis: appConfig.timeout
});

// ... (reszta kodu endpointów /items, /health pozostaje taka sama jak w Lab05) ...

const PORT = process.env.BACKEND_PORT || 3000;
if (require.main === module) {
    app.listen(PORT, () => console.log(`Backend (${process.env.INSTANCE_ID}) działa na porcie ${PORT}`));
}
module.exports = app;