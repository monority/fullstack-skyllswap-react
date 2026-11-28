import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { logger, errorMessage } from '../lib/logger';
import { authRequired } from '../middleware/auth';
import { csrfProtection } from '../middleware/csrf';
import { getSocketServer } from '../sockets';

const router = Router();

const conversationInclude = {
    participants: { select: { id: true, name: true } },
    messages: {
        orderBy: { createdAt: 'asc' as const },
        include: { sender: { select: { id: true, name: true } } },
    },
};

router.post('/api/conversations', authRequired, csrfProtection, async (req, res) => {
    try {
        const currentUserId = Number(req.auth?.sub);
        const { recipientId } = req.body || {};

        if (!recipientId || isNaN(Number(recipientId))) {
            return res.status(400).json({ message: 'recipientId is required' });
        }

        const rid = Number(recipientId);
        if (rid === currentUserId) {
            return res.status(400).json({ message: 'Cannot start a conversation with yourself' });
        }

        const recipient = await prisma.user.findUnique({ where: { id: rid } });
        if (!recipient) {
            return res.status(404).json({ message: 'Recipient not found' });
        }

        // Transaction sérialisable : deux requêtes concurrentes pour la même
        // paire d'utilisateurs ne doivent pas créer deux conversations.
        const findOrCreate = () =>
            prisma.$transaction(
                async (tx) => {
                    const existing = await tx.conversation.findFirst({
                        where: {
                            AND: [
                                { participants: { some: { id: currentUserId } } },
                                { participants: { some: { id: rid } } },
                            ],
                        },
                        include: conversationInclude,
                    });

                    if (existing) {
                        return { conversation: existing, created: false };
                    }

                    const conversation = await tx.conversation.create({
                        data: {
                            participants: { connect: [{ id: currentUserId }, { id: rid }] },
                        },
                        include: conversationInclude,
                    });
                    return { conversation, created: true };
                },
                { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
            );

        let result: { conversation: unknown; created: boolean };
        try {
            result = await findOrCreate();
        } catch (error) {
            // Conflit de sérialisation : un seul retry suffit largement.
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
                result = await findOrCreate();
            } else {
                throw error;
            }
        }

        return res.status(result.created ? 201 : 200).json({ conversation: result.conversation });
    } catch (error) {
        logger.error('Create conversation failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.get('/api/conversations', authRequired, csrfProtection, async (req, res) => {
    try {
        const currentUserId = Number(req.auth?.sub);
        const conversations = await prisma.conversation.findMany({
            where: { participants: { some: { id: currentUserId } } },
            include: {
                participants: { select: { id: true, name: true } },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    include: { sender: { select: { id: true, name: true } } },
                },
            },
            orderBy: { updatedAt: 'desc' },
        });
        return res.json({ conversations });
    } catch (error) {
        logger.error('List conversations failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.post('/api/conversations/:id/messages', authRequired, csrfProtection, async (req, res) => {
    try {
        const currentUserId = Number(req.auth?.sub);
        const conversationId = Number(req.params.id);
        const { content } = req.body || {};

        if (!content || typeof content !== 'string' || !content.trim()) {
            return res.status(400).json({ message: 'content is required' });
        }

        if (content.length > 500) {
            return res.status(400).json({ message: 'message too long (max 500 chars)' });
        }

        const conversation = await prisma.conversation.findFirst({
            where: { id: conversationId, participants: { some: { id: currentUserId } } },
        });

        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        const message = await prisma.message.create({
            data: { content: content.trim(), senderId: currentUserId, conversationId },
            include: { sender: { select: { id: true, name: true } } },
        });

        await prisma.conversation.update({
            where: { id: conversationId },
            data: { updatedAt: new Date() },
        });

        const io = getSocketServer();
        if (io) {
            io.to(`conv:${conversationId}`).emit('newMessage', { message, conversationId });
            const participants = await prisma.conversation.findUnique({
                where: { id: conversationId },
                include: { participants: { select: { id: true } } },
            });
            if (participants) {
                participants.participants.forEach((p) => {
                    io.to(`user:${p.id}`).emit('conversationUpdated', { conversationId });
                });
            }
        }

        return res.status(201).json({ message });
    } catch (error) {
        logger.error('Send message failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

router.get('/api/conversations/:id/messages', authRequired, csrfProtection, async (req, res) => {
    try {
        const currentUserId = Number(req.auth?.sub);
        const conversationId = Number(req.params.id);

        const conversation = await prisma.conversation.findFirst({
            where: { id: conversationId, participants: { some: { id: currentUserId } } },
        });

        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        const messages = await prisma.message.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'asc' },
            include: { sender: { select: { id: true, name: true } } },
        });

        return res.json({ messages });
    } catch (error) {
        logger.error('Get messages failed', { error: errorMessage(error) });
        return res.status(500).json({ message: 'internal server error' });
    }
});

export default router;
