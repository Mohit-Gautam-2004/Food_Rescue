const test = require('node:test');
const request = require('supertest');
const app = require('./app');

test('posting needs login', () => request(app).post('/listings').expect(401));
test('location is required', () => request(app).get('/listings').expect(400));