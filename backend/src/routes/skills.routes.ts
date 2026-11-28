import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';

const router = Router();

// Catalogue vivant : alimenté par les profils (syncProfileSkills), trié par
// popularité puis par libellé.
router.get('/api/skills', async (req, res) => {
    try {
        const q = (req.query.q || '').toString().trim();
        const skills = await prisma.skill.findMany({
            where: q
                ? {
                      OR: [
                          { label: { contains: q, mode: 'insensitive' } },
                          { slug: { contains: q.toLowerCase() } },
                      ],
                  }
                : undefined,
            orderBy: [{ usageCount: 'desc' }, { label: 'asc' }],
        });

        return res.json({ count: skills.length, items: skills });
    } catch (error) {
        logger.error('List skills failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

export default router;
