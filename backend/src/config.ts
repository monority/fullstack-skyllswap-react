import dotenv from 'dotenv';

dotenv.config();

export const PORT = process.env.PORT || 4000;
export const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
    throw new Error('JWT_SECRET is required. Set it in your .env file.');
}
export const JWT_SECRET: string = jwtSecret;

export const ALLOWED_ORIGINS = FRONTEND_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

export const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'skyllswap_session';
export const REFRESH_TOKEN_COOKIE_NAME = process.env.REFRESH_TOKEN_COOKIE_NAME || 'skyllswap_refresh';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const ACCESS_TOKEN_TTL = '15m';

const hasLocalOrigin = ALLOWED_ORIGINS.some(
    (origin) => origin.includes('localhost') || origin.includes('127.0.0.1'),
);

export const COOKIE_SECURE =
    process.env.COOKIE_SECURE === 'true'
        ? true
        : process.env.COOKIE_SECURE === 'false'
            ? false
            : !hasLocalOrigin;

export const COOKIE_SAME_SITE: 'none' | 'lax' = COOKIE_SECURE ? 'none' : 'lax';

export const AVAILABILITY_OPTIONS = new Set([
    'matin',
    'apres-midi',
    'soir',
    'week-end',
    'flexible',
]);

