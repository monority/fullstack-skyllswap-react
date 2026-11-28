import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';

export const generateCsrfToken = async (userId: number) => {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3600000);

    try {
        await prisma.csrfToken.upsert({
            where: { userId },
            update: { token, expiresAt, createdAt: new Date() },
            create: { userId, token, expiresAt },
        });
    } catch (error) {
        // Sans persistance, le token retourné ne vérifiera jamais : on signale l'incident.
        logger.warn('CSRF token persistence failed', { error: errorMessage(error) });
    }

    return token;
};

const verifyCsrfToken = async (userId: number, token: string) => {
    if (!token || !userId) return false;

    try {
        const stored = await prisma.csrfToken.findUnique({ where: { userId } });
        if (stored && stored.expiresAt > new Date() && stored.token === token) {
            return true;
        }
    } catch (_e) { }

    return false;
};

export const csrfProtection = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    if (req.method === 'GET') {
        return next();
    }
    const headerToken = req.headers['x-csrf-token'];
    const token = Array.isArray(headerToken) ? headerToken[0] : headerToken;
    if (!token || !req.auth?.sub || !(await verifyCsrfToken(Number(req.auth.sub), token))) {
        return res.status(403).json({ message: 'invalid csrf token' });
    }
    return next();
};
