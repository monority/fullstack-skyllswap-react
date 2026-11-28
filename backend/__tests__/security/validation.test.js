const request = require('supertest');

const mockPrisma = {
    $transaction: jest.fn((arg) => (Array.isArray(arg) ? Promise.all(arg) : arg(mockPrisma))),
    user: {
        findUnique: jest.fn(),
        create: jest.fn(),
    },
    csrfToken: { upsert: jest.fn() },
    refreshToken: { deleteMany: jest.fn(), create: jest.fn() },
};
jest.mock('@prisma/client', () => ({ PrismaClient: jest.fn(() => mockPrisma) }));
const { app } = require('../../src/index');

describe('Input Validation', () => {
    test('rejects name too short', async () => {
        const response = await request(app).post('/api/auth/register').send({ name: 'A', email: 'test@test.com', password: 'password123' });
        expect(response.status).toBe(400);
    });

    test('rejects name too long', async () => {
        const response = await request(app).post('/api/auth/register').send({ name: 'A'.repeat(41), email: 'test@test.com', password: 'password123' });
        expect(response.status).toBe(400);
    });

    test('rejects empty name', async () => {
        const response = await request(app).post('/api/auth/register').send({ name: '', email: 'test@test.com', password: 'password123' });
        expect(response.status).toBe(400);
    });

    test('rejects invalid email format', async () => {
        const response = await request(app).post('/api/auth/register').send({ name: 'Test', email: 'invalid', password: 'password123' });
        expect(response.status).toBe(400);
    });

    test('rejects a name containing the U+FFFD replacement character (mojibake guard)', async () => {
        // Un JSON valide peut transporter un U+FFFD echappe (\uFFFD) : l'API
        // doit refuser plutot que stocker un nom mojibake.
        const response = await request(app)
            .post('/api/auth/register')
            .send({ name: 'D\uFFFDmo', email: 'test@test.com', password: 'password123' });
        expect(response.status).toBe(400);
        expect(response.body.message).toBe('name or email contains invalid encoding');
    });

    test('accepts valid data (basic validation)', async () => {
        mockPrisma.user.findUnique.mockResolvedValueOnce(null);
        mockPrisma.user.create.mockResolvedValueOnce({
            id: 1,
            name: 'Test User',
            email: 'test@test.com',
            profile: null,
        });

        const response = await request(app).post('/api/auth/register').send({ name: 'Test User', email: 'test@test.com', password: 'password123' });
        expect(response.status).toBe(201);
    });
});