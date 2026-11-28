import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';

/** Normalise un libellé de compétence en identifiant stable de matching. */
export const slugifySkill = (value: string) =>
    value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

/**
 * Aligne le catalogue avec un changement de profil : incrémente les
 * compétences nouvellement utilisées, décrémente celles abandonnées, et
 * crée à la volée les libellés inconnus (le catalogue grandit avec les usages).
 */
export const syncProfileSkills = async (
    previousLabels: readonly string[],
    nextLabels: readonly string[],
) => {
    const deltas = new Map<string, { delta: number; label: string }>();

    const track = (labels: readonly string[], direction: number) => {
        for (const label of labels) {
            const slug = slugifySkill(label);
            if (!slug) continue;
            const entry = deltas.get(slug) ?? { delta: 0, label: label.trim() };
            entry.delta += direction;
            deltas.set(slug, entry);
        }
    };

    track(previousLabels, -1);
    track(nextLabels, 1);

    for (const [slug, { delta, label }] of deltas) {
        if (delta === 0) continue;

        if (delta > 0) {
            const existing = await prisma.skill.findUnique({ where: { slug } });
            if (existing) {
                await prisma.skill.update({
                    where: { slug },
                    data: { usageCount: { increment: delta } },
                });
                continue;
            }

            await prisma.skill
                .create({
                    data: { slug, label: label || slug, usageCount: delta },
                })
                .catch(async (error) => {
                    // Libellé déjà pris par un autre slug : on incrémente celui-là.
                    if (
                        error instanceof Prisma.PrismaClientKnownRequestError &&
                        error.code === 'P2002'
                    ) {
                        const byLabel = await prisma.skill.findUnique({
                            where: { label: label || slug },
                        });
                        if (byLabel) {
                            return prisma.skill.update({
                                where: { id: byLabel.id },
                                data: { usageCount: { increment: delta } },
                            });
                        }
                    }
                    throw error;
                });
            continue;
        }

        const existing = await prisma.skill.findUnique({ where: { slug } });
        if (existing) {
            await prisma.skill.update({
                where: { slug },
                data: { usageCount: Math.max(0, existing.usageCount + delta) },
            });
        }
    }
};
