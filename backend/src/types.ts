import type { JwtPayload } from 'jsonwebtoken';

/** Payload porté par les JWT émis par l'API (access et refresh). */
export interface AppJwtPayload extends JwtPayload {
    sub: string;
    email?: string;
    name?: string;
    type?: 'access' | 'refresh';
}

declare global {
    namespace Express {
        interface Request {
            /** Injecté par le middleware authRequired après vérification du JWT. */
            auth?: AppJwtPayload;
        }
    }
}

declare module 'socket.io' {
    interface SocketData {
        /** Identifiant de l'utilisateur authentifié, renseigné au handshake. */
        userId: number;
    }
}
