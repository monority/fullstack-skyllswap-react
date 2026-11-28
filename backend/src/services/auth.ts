import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import {
    ACCESS_TOKEN_TTL,
    COOKIE_SAME_SITE,
    COOKIE_SECURE,
    JWT_SECRET,
    REFRESH_TOKEN_COOKIE_NAME,
    REFRESH_TOKEN_TTL_MS,
    SESSION_COOKIE_NAME,
    SESSION_TTL_MS,
} from '../config';
import { prisma } from '../lib/prisma';
import type { AppJwtPayload } from '../types';
import type { UserWithProfile } from './mappers';

export const signAccessToken = (user: UserWithProfile) =>
    jwt.sign(
        {
            sub: user.id,
            email: user.email,
            name: user.name,
            type: 'access',
        },
        JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_TTL },
    );

export const signRefreshToken = (user: UserWithProfile) =>
    jwt.sign(
        {
            sub: user.id,
            type: 'refresh',
        },
        JWT_SECRET,
        { expiresIn: '7d' },
    );

// Les refresh tokens ne sont jamais stockés en clair : seule leur empreinte
// SHA-256 est persistée (une fuite de la base ne permet pas de rejouer les tokens).
export const hashRefreshToken = (token: string) =>
    crypto.createHash('sha256').update(token).digest('hex');

const sessionCookieOptions = {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: COOKIE_SAME_SITE,
    maxAge: SESSION_TTL_MS,
    path: '/',
};

const refreshCookieOptions = {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: COOKIE_SAME_SITE,
    maxAge: REFRESH_TOKEN_TTL_MS,
    path: '/',
};

export const setSessionCookies = async (res: Response, user: UserWithProfile) => {
    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);

    // Rotation atomique : la suppression de l'ancien token et la création du
    // nouveau doivent être vues ensemble, sinon deux refresh parallèles
    // peuvent se terminer dans un état incohérent.
    await prisma.$transaction([
        prisma.refreshToken.deleteMany({
            where: { userId: user.id },
        }),
        prisma.refreshToken.create({
            data: {
                token: hashRefreshToken(refreshToken),
                userId: user.id,
                expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
            },
        }),
    ]);

    res.cookie(SESSION_COOKIE_NAME, accessToken, sessionCookieOptions);
    res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, refreshCookieOptions);
};

export const clearAllCookies = (res: Response) => {
    res.clearCookie(SESSION_COOKIE_NAME, {
        httpOnly: true,
        secure: COOKIE_SECURE,
        sameSite: COOKIE_SAME_SITE,
        path: '/',
    });
    res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, {
        httpOnly: true,
        secure: COOKIE_SECURE,
        sameSite: COOKIE_SAME_SITE,
        path: '/',
    });
};

export const verifyRefreshToken = async (token: string): Promise<AppJwtPayload | null> => {
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        if (typeof payload === 'string' || payload.type !== 'refresh') {
            return null;
        }

        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: hashRefreshToken(token) },
        });

        if (!storedToken || storedToken.expiresAt < new Date()) {
            return null;
        }

        return payload as AppJwtPayload;
    } catch {
        return null;
    }
};
