import type { Profile, User } from '@prisma/client';

export type UserWithProfile = User & { profile: Profile | null };

export const serializeProfile = (profile: Profile) => ({
    city: profile.city,
    availability: profile.availability,
    offers: profile.offers,
    needs: profile.needs,
});

export const toPublicUser = (user: UserWithProfile) => ({
    id: user.id,
    name: user.name,
    profile: user.profile ? serializeProfile(user.profile) : null,
});
