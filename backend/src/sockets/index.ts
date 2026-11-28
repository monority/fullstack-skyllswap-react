import http from 'http';
import jwt from 'jsonwebtoken';
import { Server as SocketIOServer } from 'socket.io';
import { ALLOWED_ORIGINS, JWT_SECRET, SESSION_COOKIE_NAME } from '../config';
import { prisma } from '../lib/prisma';
import { logger } from '../lib/logger';

let io: SocketIOServer | null = null;

// cookie-parser n'expose pas de parseur de header Cookie brut : le parseur
// maison extrait les paires clé=valeur sans décodage (les JWT n'en nécessitent pas).
const parseCookieHeader = (header: string): Record<string, string> => {
    const cookies: Record<string, string> = {};
    for (const part of header.split(';')) {
        const separatorIndex = part.indexOf('=');
        if (separatorIndex === -1) continue;
        const key = part.slice(0, separatorIndex).trim();
        const value = part.slice(separatorIndex + 1).trim();
        if (key) cookies[key] = value;
    }
    return cookies;
};

export const initSocketIO = (server: http.Server) => {
    io = new SocketIOServer(server, {
        cors: {
            origin: ALLOWED_ORIGINS,
            credentials: true,
        },
        pingTimeout: 60000,
        pingInterval: 25000,
    });

    io.use(async (socket, next) => {
        try {
            const cookies = parseCookieHeader(socket.handshake.headers.cookie || '');
            const sessionToken = cookies[SESSION_COOKIE_NAME];

            if (!sessionToken) {
                return next(new Error('Authentication required'));
            }

            const payload = jwt.verify(sessionToken, JWT_SECRET);
            if (typeof payload === 'string' || payload.type !== 'access') {
                return next(new Error('Invalid token'));
            }
            socket.data.userId = Number(payload.sub);
            next();
        } catch (_error) {
            next(new Error('Invalid token'));
        }
    });

    io.on('connection', (socket) => {
        logger.info('User connected', { userId: socket.data.userId });

        socket.join(`user:${socket.data.userId}`);

        socket.on('joinConversation', async (conversationId: unknown, ack?: (joined: boolean) => void) => {
            const convId = Number(conversationId);
            if (!Number.isInteger(convId) || convId <= 0) {
                ack?.(false);
                return;
            }

            // Seuls les participants d'une conversation peuvent rejoindre sa room.
            const membership = await prisma.conversation.findFirst({
                where: {
                    id: convId,
                    participants: { some: { id: socket.data.userId } },
                },
                select: { id: true },
            });
            if (!membership) {
                ack?.(false);
                return;
            }

            socket.join(`conv:${convId}`);
            logger.info('User joined conversation', { userId: socket.data.userId, conversationId: convId });
            ack?.(true);
        });

        socket.on('leaveConversation', (conversationId: unknown) => {
            const convId = Number(conversationId);
            if (!Number.isInteger(convId) || convId <= 0) return;
            socket.leave(`conv:${convId}`);
        });

        socket.on('disconnect', () => {
            logger.info('User disconnected', { userId: socket.data.userId });
        });
    });

    return io;
};

export const getSocketServer = () => io;
