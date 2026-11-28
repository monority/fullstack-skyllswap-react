import pino from 'pino';

export const errorMessage = (error: unknown) =>
    error instanceof Error ? error.message : String(error);

// Pino en sortie JSON structurée (adapté à Render) ; en dev local, pino-pretty
// rend les logs lisibles. En test, on reste sur la sortie brute (Jest + worker
// threads du transport ne font pas bon ménage).
const isProduction = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

const pinoLogger = pino({
    level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
    base: undefined,
    ...(isProduction || isTest
        ? {}
        : {
              transport: {
                  target: 'pino-pretty',
                  options: { colorize: true, translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
              },
          }),
});

/** API stable du logger applicatif : log(msg, meta). */
export const logger = {
    info: (msg: string, meta: Record<string, unknown> = {}) => pinoLogger.info(meta, msg),
    error: (msg: string, meta: Record<string, unknown> = {}) => pinoLogger.error(meta, msg),
    warn: (msg: string, meta: Record<string, unknown> = {}) => pinoLogger.warn(meta, msg),
    debug: (msg: string, meta: Record<string, unknown> = {}) => pinoLogger.debug(meta, msg),
};
