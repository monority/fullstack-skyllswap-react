import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { AVAILABILITY_OPTIONS } from '../config';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';
import { authRequired } from '../middleware/auth';
import { csrfProtection } from '../middleware/csrf';
import { countOverlap } from '../services/matching';
import { slugifySkill } from '../services/skills';

const router = Router();

router.get('/api/matches/preview', (_req, res) => {
    const score = Math.floor(Math.random() * 31) + 65;

    res.json({
        user: 'Ronan',
        city: 'Paris',
        bestMatch: {
            pseudo: 'Camille',
            gives: 'React',
            wants: 'Design UI',
            compatibility: score,
        },
    });
});

router.get('/api/matches/me', authRequired, csrfProtection, async (req, res) => {
    try {
        const currentUserId = Number(req.auth?.sub);
        const cityFilter = (req.query.city || '').toString().trim().toLowerCase();
        const availFilter = (req.query.availability || '').toString().trim().toLowerCase();

        const currentUser = await prisma.user.findUnique({
            where: { id: currentUserId },
            include: {
                profile: true,
            },
        });

        if (!currentUser || !currentUser.profile) {
            return res.status(404).json({ message: 'profile not found for current user' });
        }

        const profileWhere: Prisma.ProfileWhereInput = {};
        if (cityFilter) profileWhere.city = { contains: cityFilter, mode: 'insensitive' };
        if (availFilter && AVAILABILITY_OPTIONS.has(availFilter)) profileWhere.availability = availFilter;

        const candidates = await prisma.user.findMany({
            where: {
                id: { not: currentUserId },
                profile: Object.keys(profileWhere).length > 0
                    ? { is: profileWhere }
                    : { isNot: null },
            },
            include: {
                profile: true,
            },
        });

        if (!candidates.length) {
            return res.json({
                user: currentUser.name,
                city: currentUser.profile.city,
                bestMatch: null,
                topMatches: [],
                message: 'Aucun autre profil disponible pour le moment.',
            });
        }

        const totalDesired = Math.max(
            1,
            (currentUser.profile.offers || []).length + (currentUser.profile.needs || []).length,
        );

        const ranked = candidates.map((candidate) => {
            const givesCount = countOverlap(currentUser.profile?.offers, candidate.profile?.needs);
            const receivesCount = countOverlap(currentUser.profile?.needs, candidate.profile?.offers);
            const base = ((givesCount + receivesCount) / totalDesired) * 80;
            const reciprocalBonus = givesCount > 0 && receivesCount > 0 ? 20 : 0;
            const compatibility = Math.min(100, Math.round(base + reciprocalBonus));

            // Les compétences réellement en jeu, pas un texte générique :
            // ce que je donne à CE candidat, et ce que lui me donne.
            const candidateSlug = (items: readonly string[]) =>
                new Set((items ?? []).map((item) => slugifySkill(item)).filter(Boolean));
            const candidateNeeds = candidateSlug(candidate.profile?.needs ?? []);
            const candidateOffers = candidateSlug(candidate.profile?.offers ?? []);

            const givesSkills = (currentUser.profile?.offers ?? []).filter(
                (offer) => candidateNeeds.has(slugifySkill(offer)),
            );
            const wantsSkills = (currentUser.profile?.needs ?? []).filter(
                (need) => candidateOffers.has(slugifySkill(need)),
            );

            return {
                candidate,
                givesCount,
                receivesCount,
                compatibility,
                givesSkills,
                wantsSkills,
            };
        });

        ranked.sort((a, b) => b.compatibility - a.compatibility);
        const best = ranked[0];
        if (!best) {
            return res.json({
                user: currentUser.name,
                city: currentUser.profile.city,
                bestMatch: null,
                topMatches: [],
                message: 'Aucun autre profil disponible pour le moment.',
            });
        }

        const toMatchItem = ({
            candidate,
            givesSkills,
            wantsSkills,
            compatibility,
        }: (typeof ranked)[number]) => ({
            matchId: candidate.id,
            pseudo: candidate.name,
            givesSkills,
            wantsSkills,
            city: candidate.profile?.city,
            availability: candidate.profile?.availability,
            compatibility,
        });

        const bestMatch = toMatchItem(best);
        const topMatches = ranked.slice(0, 5).map(toMatchItem);

        return res.json({
            user: currentUser.name,
            city: currentUser.profile.city,
            bestMatch,
            topMatches,
            comparedProfiles: candidates.length,
        });
    } catch (error) {
        logger.error('Fetch real match failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

export default router;
