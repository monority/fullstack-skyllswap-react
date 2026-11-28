const http = require('http');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const { io: ioClient } = require('socket.io-client');

const mockPrisma = {
    user: { findUnique: jest.fn() },
    csrfToken: { findUnique: jest.fn() },
    refreshToken: { deleteMany: jest.fn(), create: jest.fn() },
    conversation: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
    },
    message: { create: jest.fn() },
};

jest.mock('@prisma/client', () => ({ PrismaClient: jest.fn(() => mockPrisma) }));

const { app, initSocketIO } = require('../src/index');

const signAccessToken = (sub) =>
    jwt.sign({ sub, email: `user${sub}@test.com`, type: 'access' }, process.env.JWT_SECRET, {
        expiresIn: '15m',
    });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForEvent = (client, event, timeoutMs = 3000) =>
    new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`timeout waiting for "${event}"`)), timeoutMs);
        client.once(event, (data) => {
            clearTimeout(timer);
            resolve(data);
        });
    });

// Résout true si l'événement arrive, false après un délai de grâce sinon.
const receiveEventWithin = async (client, event, graceMs = 800) => {
    const received = await Promise.race([
        waitForEvent(client, event, graceMs).then(() => true),
        sleep(graceMs + 100).then(() => false),
    ]).catch(() => false);
    return received;
};

describe('Socket.IO authentication and rooms', () => {
    let httpServer;
    let port;
    let clients = [];

    const connectClient = (cookie) =>
        new Promise((resolve, reject) => {
            const client = ioClient(`http://localhost:${port}`, {
                transports: ['websocket'],
                reconnection: false,
                extraHeaders: cookie ? { cookie } : {},
            });
            clients.push(client);
            client.once('connect', () => resolve(client));
            client.once('connect_error', (error) => reject(error));
        });

    beforeAll((done) => {
        httpServer = http.createServer(app);
        initSocketIO(httpServer);
        httpServer.listen(0, () => {
            port = httpServer.address().port;
            done();
        });
    });

    beforeEach(() => {
        jest.clearAllMocks();
        mockPrisma.csrfToken.findUnique.mockResolvedValue({
            userId: 8,
            token: 'test-csrf-token',
            expiresAt: new Date(Date.now() + 3600000),
        });
    });

    afterEach(() => {
        clients.forEach((client) => client.close());
        clients = [];
    });

    afterAll((done) => {
        httpServer.close(() => done());
    });

    test('rejects a connection without session cookie', async () => {
        await expect(connectClient(null)).rejects.toThrow('Authentication required');
    });

    test('rejects a connection with an invalid session cookie', async () => {
        await expect(connectClient('skyllswap_session=not-a-real-token')).rejects.toThrow('Invalid token');
    });

    test('accepts a connection with a valid access token cookie', async () => {
        const cookie = `skyllswap_session=${signAccessToken(7)}`;
        const client = await connectClient(cookie);
        expect(client.connected).toBe(true);
    });

    test('a participant receives newMessage after joining the conversation room', async () => {
        // L'utilisateur 7 est participant de la conversation 5
        mockPrisma.conversation.findFirst.mockImplementation(({ where }) => {
            const some = where && where.participants && where.participants.some;
            if (some && some.id === 7) return Promise.resolve({ id: 5 });
            if (some && some.id === 8) return Promise.resolve({ id: 5 });
            return Promise.resolve(null);
        });
        mockPrisma.message.create.mockResolvedValueOnce({
            id: 55,
            content: 'Hello !',
            senderId: 8,
            conversationId: 5,
            sender: { id: 8, name: 'Hugo' },
        });
        mockPrisma.conversation.update.mockResolvedValueOnce({ id: 5 });

        const cookie = `skyllswap_session=${signAccessToken(7)}`;
        const client = await connectClient(cookie);

        // Le join est confirmé par ack avant d'envoyer le message
        const joined = await new Promise((resolve) => client.emit('joinConversation', 5, resolve));
        expect(joined).toBe(true);

        // L'écoute est attachée AVANT la requête HTTP : le serveur émet
        // newMessage avant de répondre 201.
        const receivedPromise = waitForEvent(client, 'newMessage');

        // Le message est envoyé par l'utilisateur 8 (participant) via l'API HTTP
        const senderToken = signAccessToken(8);
        const response = await request(app)
            .post('/api/conversations/5/messages')
            .set('Authorization', `Bearer ${senderToken}`)
            .set('x-csrf-token', 'test-csrf-token')
            .send({ content: 'Hello !' });

        expect(response.status).toBe(201);

        const received = await receivedPromise;
        expect(received.message).toMatchObject({ id: 55, content: 'Hello !' });
        expect(received.conversationId).toBe(5);
    });

    test('a non-participant does not receive newMessage', async () => {
        // L'utilisateur 7 n'est PAS participant de la conversation 5
        mockPrisma.conversation.findFirst.mockImplementation(({ where }) => {
            const some = where && where.participants && where.participants.some;
            if (some && some.id === 7) return Promise.resolve(null);
            if (some && some.id === 8) return Promise.resolve({ id: 5 });
            return Promise.resolve(null);
        });
        mockPrisma.message.create.mockResolvedValueOnce({
            id: 56,
            content: 'Secret',
            senderId: 8,
            conversationId: 5,
            sender: { id: 8, name: 'Hugo' },
        });
        mockPrisma.conversation.update.mockResolvedValueOnce({ id: 5 });

        const cookie = `skyllswap_session=${signAccessToken(7)}`;
        const client = await connectClient(cookie);

        // Le join est refusé (non-participant) mais on attend l'ack pour la stabilité
        const joined = await new Promise((resolve) => client.emit('joinConversation', 5, resolve));
        expect(joined).toBe(false);

        const senderToken = signAccessToken(8);
        const response = await request(app)
            .post('/api/conversations/5/messages')
            .set('Authorization', `Bearer ${senderToken}`)
            .set('x-csrf-token', 'test-csrf-token')
            .send({ content: 'Secret' });

        expect(response.status).toBe(201);

        const received = await receiveEventWithin(client, 'newMessage');
        expect(received).toBe(false);
    });
});
