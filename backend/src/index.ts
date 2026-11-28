import http from 'http';
import app from './app';
import { PORT } from './config';
import { prisma } from './lib/prisma';
import { initSocketIO } from './sockets';

if (require.main === module) {
    const server = http.createServer(app);
    const io = initSocketIO(server);
    server.listen(PORT, () => {
        console.log(`SkyllSwap API running on port ${PORT}`);
    });

    const shutdown = async () => {
        // Ferme proprement les sockets et les requêtes en vol avant de couper.
        io?.close();
        server.close(() => process.exit(0));
        await prisma.$disconnect();
        process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
}

// Exports utilisés par la suite de tests.
export { default as app } from './app';
export { validateProfileUpdate } from './services/validation';
export { countOverlap } from './services/matching';
export { initSocketIO } from './sockets';
