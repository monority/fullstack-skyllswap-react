import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { REFRESH_TOKEN_COOKIE_NAME } from '../config';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';
import { authLimiter } from '../middleware/limiters';
import { authRequired } from '../middleware/auth';
import { csrfProtection, generateCsrfToken } from '../middleware/csrf';
import {
    clearAllCookies,
    hashRefreshToken,
    setSessionCookies,
    verifyRefreshToken,
} from '../services/auth';
import { isValidEmail } from '../services/validation';
import { toPublicUser } from '../services/mappers';

const router = Router();

router.post('/api/auth/register', authLimiter, async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'name, email and password are required' });
        }

        const normalizedEmail = email.toString().trim().toLowerCase();
        if (!isValidEmail(normalizedEmail)) {
            return res.status(400).json({ message: 'invalid email format' });
        }

        const normalizedName = name.toString().trim();
        if (normalizedName.length < 2 || normalizedName.length > 40) {
            return res.status(400).json({ message: 'name must contain between 2 and 40 chars' });
        }

        // Un corps non-UTF8 arrive ici avec des U+FFFD (remplacement) :
        // on refuse plutot que de stocker un nom mojibake.
        if (normalizedName.includes('\uFFFD') || normalizedEmail.includes('\uFFFD')) {
            return res.status(400).json({ message: 'name or email contains invalid encoding' });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: 'password must contain at least 8 chars' });
        }

        const existing = await prisma.user.findUnique({
            where: { email: normalizedEmail },
        });

        if (existing) {
            return res.status(409).json({ message: 'unable to create account' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        let user;
        try {
            user = await prisma.user.create({
                data: {
                    name: normalizedName,
                    email: normalizedEmail,
                    passwordHash,
                    profile: {
                        create: {
                            city: 'Paris',
                            availability: 'flexible',
                            offers: [],
                            needs: [],
                        },
                    },
                },
                include: {
                    profile: true,
                },
            });
        } catch (error) {
            // Deux inscriptions concurrentes du même email : l'index unique tranche.
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                return res.status(409).json({ message: 'unable to create account' });
            }
            throw error;
        }

        await setSessionCookies(res, user);
        const csrfToken = await generateCsrfToken(user.id);
        return res.status(201).json({ user: toPublicUser(user), csrfToken });
    } catch (error) {
        logger.error('Register failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.post('/api/auth/login', authLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({ message: 'email and password are required' });
        }

        const normalizedEmail = email.toString().trim().toLowerCase();
        if (!isValidEmail(normalizedEmail)) {
            return res.status(400).json({ message: 'invalid email format' });
        }

        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail },
            include: {
                profile: true,
            },
        });

        if (!user) {
            return res.status(401).json({ message: 'invalid credentials' });
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            return res.status(401).json({ message: 'invalid credentials' });
        }

        await setSessionCookies(res, user);
        const csrfToken = await generateCsrfToken(user.id);
        return res.json({ user: toPublicUser(user), csrfToken });
    } catch (error) {
        logger.error('Login failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.post('/api/auth/refresh', async (req, res) => {
    try {
        const refreshToken = req.cookies ? req.cookies[REFRESH_TOKEN_COOKIE_NAME] : null;

        if (!refreshToken) {
            return res.status(401).json({ message: 'Refresh token required' });
        }

        const payload = await verifyRefreshToken(refreshToken);
        if (!payload) {
            clearAllCookies(res);
            return res.status(401).json({ message: 'Invalid or expired refresh token' });
        }

        const user = await prisma.user.findUnique({
            where: { id: Number(payload.sub) },
            include: { profile: true },
        });

        if (!user) {
            clearAllCookies(res);
            return res.status(401).json({ message: 'User not found' });
        }

        await setSessionCookies(res, user);
        const csrfToken = await generateCsrfToken(user.id);

        return res.json({ user: toPublicUser(user), csrfToken });
    } catch (error) {
        logger.error('Refresh failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.get('/api/auth/me', authRequired, csrfProtection, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: Number(req.auth?.sub) },
            include: {
                profile: true,
            },
        });

        if (!user) {
            return res.status(404).json({ message: 'user not found' });
        }

        return res.json({ user: toPublicUser(user) });
    } catch (error) {
        logger.error('Fetch current user failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.post('/api/auth/logout', async (req, res) => {
    try {
        const refreshToken = req.cookies ? req.cookies[REFRESH_TOKEN_COOKIE_NAME] : null;
        if (refreshToken) {
            await prisma.refreshToken.deleteMany({
                where: { token: hashRefreshToken(refreshToken) },
            }).catch(() => { });
        }
    } catch (_e) { }

    clearAllCookies(res);
    return res.json({ message: 'logout ok' });
});

export default router;
