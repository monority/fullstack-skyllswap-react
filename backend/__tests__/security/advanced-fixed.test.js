const request = require('supertest');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const mockPrisma = {
    $transaction: jest.fn((arg) => (Array.isArray(arg) ? Promise.all(arg) : arg(mockPrisma))),
    user: { findUnique: jest.fn(), create: jest.fn() },
    profile: { findUnique: jest.fn(), update: jest.fn() },
    csrfToken: { findUnique: jest.fn() },
    refreshToken: { findUnique: jest.fn(), deleteMany: jest.fn(), create: jest.fn() }
};
jest.mock('@prisma/client', () => ({ PrismaClient: jest.fn(() => mockPrisma) }));

// App fraîche à chaque test : les limiteurs (authLimiter max 10/15 min) sont
// en mémoire et sinon se partagent un budget d'un test à l'autre.
let app;
beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    app = require('../../src/index').app;
});

describe('Advanced Security Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('rejects excessively long input in registration', async () => {
        const longName = 'A'.repeat(100);
        const response = await request(app).post('/api/auth/register').send({
            name: longName,
            email: 'test@test.com',
            password: 'password123'
        });
        expect(response.status).toBe(400);
        expect(response.body.message).toContain('between 2 and 40 chars');
    });

    test('rejects SQL injection in email field', async () => {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Test User',
            email: "test@test.com'; DROP TABLE users;--",
            password: 'password123'
        });
        expect(response.status).toBe(400);
        expect(response.body.message).toBe('invalid email format');
    });

    test('stores XSS payload in name without server-side sanitization (escaping is done at render time)', async () => {
        mockPrisma.user.findUnique.mockResolvedValue(null);
        mockPrisma.user.create.mockResolvedValue({
            id: 1,
            name: '<script>alert("xss")</script>',
            email: 'test@test.com',
            profile: null
        });

        const response = await request(app).post('/api/auth/register').send({
            name: '<script>alert("xss")</script>',
            email: 'test@test.com',
            password: 'password123'
        });
        expect(response.status).toBe(201);
        // Le nom est stocké tel quel : c'est le rendu (React) qui échappe.
        expect(mockPrisma.user.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({ name: '<script>alert("xss")</script>' })
            })
        );
    });

    test('accepts any password of at least 8 chars (length-only policy, no common-password check)', async () => {
        const weakPasswords = ['12345678', 'password', 'abcdefgh', 'qwertyui'];

        for (const password of weakPasswords) {
            mockPrisma.user.findUnique.mockResolvedValue(null);
            mockPrisma.user.create.mockResolvedValue({
                id: 1,
                name: 'Test User',
                email: 'test@test.com',
                profile: null
            });

            const response = await request(app).post('/api/auth/register').send({
                name: 'Test User',
                email: 'test@test.com',
                password: password
            });
            expect(response.status).toBe(201);
        }
    });

    test('rejects passwords shorter than 8 chars', async () => {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Test User',
            email: 'test@test.com',
            password: 'short'
        });
        expect(response.status).toBe(400);
    });

    test('rejects malformed JSON in request body', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .set('Content-Type', 'application/json')
            .send('{malformed json');
        expect(response.status).toBe(400);
    });

    test('rejects excessively large request body', async () => {
        const largeBody = { data: 'A'.repeat(200000) }; // 200KB > limite 100kb
        const response = await request(app)
            .post('/api/auth/register')
            .send(largeBody);
        expect(response.status).toBe(413);
    });

    test('validates content-type header', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .set('Content-Type', 'text/plain')
            .send('name=test&email=test@test.com&password=test123');
        // express.json ignore un body non-JSON : les champs requis manquent -> 400
        expect(response.status).toBe(400);
    });

    test('rejects path traversal attempts', async () => {
        const paths = ['../../../etc/passwd', '..\\..\\windows\\system32', '%2e%2e%2f'];

        for (const path of paths) {
            const response = await request(app).get(`/api/${path}`);
            expect(response.status).toBe(404);
            expect(response.body.message).toBe('Not found');
        }
    });

    test('validates CORS preflight for invalid origins', async () => {
        const response = await request(app)
            .options('/api/health')
            .set('Origin', 'https://malicious-site.com')
            .set('Access-Control-Request-Method', 'GET');
        expect(response.headers['access-control-allow-origin']).toBeUndefined();
    });

    test('checks for information disclosure in error messages', async () => {
        // Simuler une erreur interne
        mockPrisma.user.findUnique.mockRejectedValue(new Error('Database connection failed'));

        const response = await request(app).post('/api/auth/login').send({
            email: 'test@test.com',
            password: 'password123'
        });

        // Le message d'erreur ne doit pas révéler d'informations internes
        expect(response.body.message).not.toContain('Database');
        expect(response.body.message).not.toContain('connection');
        expect(response.body.message).toBe('internal server error');
    });

    test('validates session cookie attributes', async () => {
        // Simuler une connexion réussie
        mockPrisma.user.findUnique.mockResolvedValue({
            id: 1,
            name: 'Test User',
            email: 'test@test.com',
            passwordHash: bcrypt.hashSync('password123', 10),
            profile: null
        });
        mockPrisma.csrfToken.findUnique.mockResolvedValue(null);
        mockPrisma.refreshToken.deleteMany.mockResolvedValue({});
        mockPrisma.refreshToken.create.mockResolvedValue({});

        const response = await request(app).post('/api/auth/login').send({
            email: 'test@test.com',
            password: 'password123'
        });

        expect(response.status).toBe(200);
        const cookies = response.headers['set-cookie'];
        expect(cookies).toBeDefined();

        const sessionCookie = cookies.find(c => c.includes('skyllswap_session'));
        expect(sessionCookie).toBeDefined();
        expect(sessionCookie).toContain('HttpOnly');
        expect(sessionCookie).toContain('Path=/');

        const refreshCookie = cookies.find(c => c.includes('skyllswap_refresh'));
        expect(refreshCookie).toBeDefined();
        expect(refreshCookie).toContain('HttpOnly');
    });

    test('detects and blocks rapid fire requests', async () => {
        const requests = [];
        for (let i = 0; i < 15; i++) {
            requests.push(request(app).post('/api/auth/login').send({
                email: `test${i}@test.com`,
                password: 'password123'
            }));
        }

        const responses = await Promise.all(requests);
        const rateLimited = responses.filter(r => r.status === 429);
        expect(rateLimited.length).toBeGreaterThan(0);
    });

    test('validates JWT token algorithm', async () => {
        // Créer un token avec un algorithme faible
        const weakToken = jwt.sign({ sub: 1 }, 'weak-secret', { algorithm: 'none' });

        const response = await request(app)
            .get('/api/auth/me')
            .set('Authorization', `Bearer ${weakToken}`);

        expect(response.status).toBe(401);
    });
});

describe('Security Headers Validation', () => {
    test('CSP header is present and properly configured', async () => {
        const response = await request(app).get('/api/health');

        expect(response.headers['content-security-policy']).toBeDefined();

        const csp = response.headers['content-security-policy'];
        expect(csp).toContain("default-src 'self'");
        expect(csp).toContain("frame-ancestors 'none'");
        expect(csp).toContain("object-src 'none'");
    });

    test('X-Content-Type-Options is nosniff', async () => {
        const response = await request(app).get('/api/health');
        expect(response.headers['x-content-type-options']).toBe('nosniff');
    });

    test('X-Frame-Options is SAMEORIGIN or DENY', async () => {
        const response = await request(app).get('/api/health');
        expect(['SAMEORIGIN', 'DENY']).toContain(response.headers['x-frame-options']);
    });

    test('Referrer-Policy is set', async () => {
        const response = await request(app).get('/api/health');
        expect(response.headers['referrer-policy']).toBeDefined();
    });

    test('HSTS header is always present (set unconditionally by helmet config)', async () => {
        const response = await request(app).get('/api/health');
        expect(response.headers['strict-transport-security']).toBeDefined();
    });
});