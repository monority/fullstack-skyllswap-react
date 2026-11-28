import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';
import { authRequired } from '../middleware/auth';
import { csrfProtection } from '../middleware/csrf';
import { validateProfileUpdate } from '../services/validation';
import { serializeProfile } from '../services/mappers';

const router = Router();

router.get('/api/profile/me', authRequired, csrfProtection, async (req, res) => {
    try {
        const profile = await prisma.profile.findUnique({
            where: { userId: Number(req.auth?.sub) },
        });

        if (!profile) {
            return res.status(404).json({ message: 'profile not found' });
        }

        return res.json({ profile: serializeProfile(profile) });
    } catch (error) {
        logger.error('Fetch profile failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.put('/api/profile/me', authRequired, csrfProtection, async (req, res) => {
    try {
        const result = validateProfileUpdate(req.body || {});

        if (result.error || !result.next) {
            return res.status(400).json({ message: result.error ?? 'invalid payload' });
        }

        const profile = await prisma.profile.update({
            where: { userId: Number(req.auth?.sub) },
            data: result.next,
        });

        return res.json({
            profile: serializeProfile(profile),
            message: 'profile updated',
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
            return res.status(404).json({ message: 'profile not found' });
        }

        logger.error('Update profile failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

export default router;
