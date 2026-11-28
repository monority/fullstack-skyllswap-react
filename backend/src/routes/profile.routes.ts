import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';
import { authRequired } from '../middleware/auth';
import { csrfProtection } from '../middleware/csrf';
import { validateProfileUpdate } from '../services/validation';
import { serializeProfile } from '../services/mappers';
import { syncProfileSkills } from '../services/skills';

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

        const userId = Number(req.auth?.sub);
        const existing = await prisma.profile.findUnique({ where: { userId } });

        const profile = await prisma.profile.update({
            where: { userId },
            data: result.next,
        });

        // Le catalogue s'aligne sur les usages réels des profils.
        const nextOffers = result.next.offers ?? existing?.offers ?? [];
        const nextNeeds = result.next.needs ?? existing?.needs ?? [];
        await syncProfileSkills(
            [...(existing?.offers ?? []), ...(existing?.needs ?? [])],
            [...nextOffers, ...nextNeeds],
        );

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
