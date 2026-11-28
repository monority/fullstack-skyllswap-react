import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { SESSION_COOKIE_NAME, JWT_SECRET } from '../config';
import type { AppJwtPayload } from '../types';

export const authRequired = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    const cookieToken = req.cookies ? req.cookies[SESSION_COOKIE_NAME] : null;
    const accessToken = scheme === 'Bearer' && token ? token : cookieToken;

    if (!accessToken) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const payload = jwt.verify(accessToken, JWT_SECRET);
        // Un refresh token (même signé avec le bon secret) ne doit jamais
        // valoir un access token.
        if (typeof payload === 'string' || payload.type !== 'access') {
            return res.status(401).json({ message: 'Invalid or expired token', code: 'TOKEN_EXPIRED' });
        }
        req.auth = payload as AppJwtPayload;
        return next();
    } catch (_error) {
        return res.status(401).json({ message: 'Invalid or expired token', code: 'TOKEN_EXPIRED' });
    }
};
