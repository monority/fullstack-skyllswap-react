import { AVAILABILITY_OPTIONS } from '../config';

const normalizeText = (value: string) => value.trim();

const normalizeSkillList = (value: unknown): string[] | null => {
    if (!Array.isArray(value)) {
        return null;
    }

    const cleaned = value
        .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
        .filter(Boolean)
        .map((entry) => entry.slice(0, 40));

    return [...new Set(cleaned)];
};

export interface ProfileUpdateData {
    city?: string;
    availability?: string;
    offers?: string[];
    needs?: string[];
}

export type ProfileUpdateResult =
    | { error: string; next?: undefined }
    | { next: ProfileUpdateData; error?: undefined };

export const validateProfileUpdate = (input: unknown): ProfileUpdateResult => {
    const source = (input || {}) as Record<string, unknown>;
    const next: ProfileUpdateData = {};

    if (Object.prototype.hasOwnProperty.call(source, 'city')) {
        if (typeof source.city !== 'string') {
            return { error: 'city must be a string' };
        }

        const city = normalizeText(source.city);
        if (city.length < 2 || city.length > 60) {
            return { error: 'city must have between 2 and 60 chars' };
        }

        next.city = city;
    }

    if (Object.prototype.hasOwnProperty.call(source, 'availability')) {
        if (typeof source.availability !== 'string') {
            return { error: 'availability must be a string' };
        }

        const availability = normalizeText(source.availability).toLowerCase();
        if (!AVAILABILITY_OPTIONS.has(availability)) {
            return {
                error:
                    'availability must be one of: matin, apres-midi, soir, week-end, flexible',
            };
        }

        next.availability = availability;
    }

    if (Object.prototype.hasOwnProperty.call(source, 'offers')) {
        const offers = normalizeSkillList(source.offers);
        if (!offers) {
            return { error: 'offers must be an array of strings' };
        }

        if (offers.length > 20 || offers.some((item) => item.length < 2 || item.length > 40)) {
            return { error: 'offers accepts up to 20 items (2-40 chars each)' };
        }

        next.offers = offers;
    }

    if (Object.prototype.hasOwnProperty.call(source, 'needs')) {
        const needs = normalizeSkillList(source.needs);
        if (!needs) {
            return { error: 'needs must be an array of strings' };
        }

        if (needs.length > 20 || needs.some((item) => item.length < 2 || item.length > 40)) {
            return { error: 'needs accepts up to 20 items (2-40 chars each)' };
        }

        next.needs = needs;
    }

    return { next };
};

export const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};
