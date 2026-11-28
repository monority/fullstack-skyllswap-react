import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';

const router = Router();

// Stats publiques de la plateforme, pour la landing. Compteurs bruts et
// volontairement simples : pas de données personnelles exposées.
router.get('/api/stats', async (_req, res) => {
    try {
        const [members, skills, exchanges] = await Promise.all([
            prisma.user.count(),
            prisma.skill.count(),
            prisma.conversation.count(),
        ]);

        return res.json({ members, skills, exchanges });
    } catch (error) {
        logger.error('Fetch stats failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

export default router;
