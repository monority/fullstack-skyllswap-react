import { Router } from 'express';
import { skills } from '../config';

const router = Router();

router.get('/api/skills', (req, res) => {
    const q = (req.query.q || '').toString().trim().toLowerCase();
    const filtered = q
        ? skills.filter((skill) => skill.title.toLowerCase().includes(q))
        : skills;

    res.json({ count: filtered.length, items: filtered });
});

export default router;
