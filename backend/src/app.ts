import express, { NextFunction, Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import compression from 'compression';
import helmet from 'helmet';
import { ALLOWED_ORIGINS } from './config';
import { globalLimiter } from './middleware/limiters';
import { logger, errorMessage } from './lib/logger';
import authRouter from './routes/auth.routes';
import profileRouter from './routes/profile.routes';
import skillsRouter from './routes/skills.routes';
import matchesRouter from './routes/matches.routes';
import conversationsRouter from './routes/conversations.routes';
import statsRouter from './routes/stats.routes';

const app = express();

app.set('trust proxy', 1);

app.use(compression());
app.use(
    helmet({
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true,
        },
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                fontSrc: ["'self'", "https://fonts.gstatic.com"],
                imgSrc: ["'self'", "data:"],
                connectSrc: ["'self'", "http://localhost:4000", "ws://localhost:5173"],
                frameAncestors: ["'none'"],
                baseUri: ["'self'"],
                formAction: ["'self'"],
            },
        },
        crossOriginEmbedderPolicy: false,
    }),
);
app.use(
    cors({
        origin: (origin, callback) => {
            // Origine non autorisée : pas d'erreur (qui produirait un 500 HTML),
            // simplement aucune en-tête CORS -> le navigateur bloquera la réponse.
            if (!origin || ALLOWED_ORIGINS.includes(origin)) {
                return callback(null, true);
            }

            return callback(null, false);
        },
        credentials: true,
    }),
);
app.use(cookieParser());
app.use(express.json({ limit: '100kb' }));
app.use(globalLimiter);

app.get('/', (_req, res) => {
    res.json({ status: 'ok', service: 'skyllswap-api' });
});

app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'skyllswap-api' });
});

app.use(authRouter);
app.use(profileRouter);
app.use(skillsRouter);
app.use(matchesRouter);
app.use(conversationsRouter);
app.use(statsRouter);

// 404 JSON au lieu de la page HTML par défaut d'Express.
app.use((_req: Request, res: Response) => {
    res.status(404).json({ message: 'Not found' });
});

// Error handler global : plus de stack trace ni de page HTML.
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status =
        (error as { status?: number })?.status ??
        (error as { statusCode?: number })?.statusCode ??
        500;

    if (status >= 500) {
        logger.error('Unhandled error', { error: errorMessage(error) });
    }

    const message =
        status < 500 && (error as { message?: string })?.message
            ? (error as { message: string }).message
            : 'internal server error';

    res.status(status).json({ message });
});

export default app;
