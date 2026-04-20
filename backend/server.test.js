const request = require('supertest');
const app = require('./server');

describe('Testy API - Product Dashboard', () => {
    it('GET /health powinien zwrócić status ok oraz czas działania', async () => {
        const res = await request(app).get('/health');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('status', 'ok');
        expect(res.body).toHaveProperty('uptime');
    });

    it('GET /stats powinien zwrócić poprawną strukturę danych statystycznych', async () => {
        const res = await request(app).get('/stats');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('totalItems');
        expect(res.body).toHaveProperty('totalRequests');
        expect(res.body).toHaveProperty('serverTime');
    });
});