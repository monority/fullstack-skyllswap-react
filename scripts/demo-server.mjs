// Serveur de démo SkyllSwap : frontend buildé + API simulée en mémoire.
// Aucune dépendance, aucune base de données. Port 5199.
// Usage : pnpm build:frontend puis node scripts/demo-server.mjs
// Compte démo : demo@skyllswap.app / Demo1234!
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, '..', 'frontend', 'dist');
const PORT = 5199;
const DEMO_EMAIL = 'demo@skyllswap.app';
const DEMO_PASSWORD = 'Demo1234!';

const demoUser = {
  id: 1,
  name: 'Démo SkyllSwap',
  email: DEMO_EMAIL,
  profile: {
    city: 'Paris',
    availability: 'flexible',
    offers: ['React', 'Node.js', 'TypeScript'],
    needs: ['Design UI', 'Photographie'],
  },
};

const skills = [
  { id: 1, slug: 'react', label: 'React', usageCount: 7 },
  { id: 2, slug: 'design-ui', label: 'Design UI', usageCount: 5 },
  { id: 3, slug: 'javascript', label: 'JavaScript', usageCount: 4 },
  { id: 4, slug: 'node-js', label: 'Node.js', usageCount: 3 },
  { id: 5, slug: 'photographie', label: 'Photographie', usageCount: 2 },
  { id: 6, slug: 'anglais-conversation', label: 'Anglais conversation', usageCount: 2 },
  { id: 7, slug: 'cuisine-italienne', label: 'Cuisine italienne', usageCount: 1 },
  { id: 8, slug: 'typescript', label: 'TypeScript', usageCount: 1 },
];

const conversations = [
  {
    id: 10,
    participants: [
      { id: 1, name: demoUser.name },
      { id: 2, name: 'Camille' },
    ],
    messages: [],
    updatedAt: '2026-11-29T10:05:00Z',
  },
  {
    id: 11,
    participants: [
      { id: 1, name: demoUser.name },
      { id: 3, name: 'Hugo' },
    ],
    messages: [],
    updatedAt: '2026-11-29T09:00:00Z',
  },
];

const messagesByConv = {
  10: [
    { id: 1, content: 'Salut ! Ton profil React m\'intéresse, tu cherches quoi en échange ?', sender: { id: 2, name: 'Camille' }, createdAt: '2026-11-29T10:00:00Z' },
    { id: 2, content: 'Hello Camille ! Je cherche justement du Design UI 🙂', sender: { id: 1, name: demoUser.name }, createdAt: '2026-11-29T10:02:00Z' },
    { id: 3, content: 'Parfait, on se cale un appel cette semaine ?', sender: { id: 2, name: 'Camille' }, createdAt: '2026-11-29T10:05:00Z' },
  ],
  11: [
    { id: 4, content: 'Yo, échange cours de photo contre du Node.js ?', sender: { id: 3, name: 'Hugo' }, createdAt: '2026-11-29T09:00:00Z' },
  ],
};

let nextMessageId = 5;
const sessions = new Set();

const matchesResponse = () => ({
  user: demoUser.name,
  city: demoUser.profile.city,
  bestMatch: {
    matchId: 2,
    pseudo: 'Camille',
    givesSkills: ['React', 'Node.js'],
    wantsSkills: ['Design UI'],
    city: 'Paris',
    availability: 'soir',
    compatibility: 100,
  },
  topMatches: [
    {
      matchId: 2,
      pseudo: 'Camille',
      givesSkills: ['React', 'Node.js'],
      wantsSkills: ['Design UI'],
      city: 'Paris',
      availability: 'soir',
      compatibility: 100,
    },
    {
      matchId: 3,
      pseudo: 'Hugo',
      givesSkills: ['TypeScript'],
      wantsSkills: ['Photographie'],
      city: 'Lyon',
      availability: 'week-end',
      compatibility: 55,
    },
    {
      matchId: 4,
      pseudo: 'Léa',
      givesSkills: [],
      wantsSkills: [],
      city: 'Bordeaux',
      availability: 'matin',
      compatibility: 20,
    },
  ],
  comparedProfiles: 3,
});

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
};

const json = (res, data, status = 200, headers = {}) => {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
};

const readBody = (req) =>
  new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });

const getSession = (req) => {
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/demo_session=([a-f0-9]+)/);
  return match && sessions.has(match[1]) ? match[1] : null;
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const p = url.pathname;

  if (p.startsWith('/api/')) {
    if (p === '/api/health') return json(res, { status: 'ok', service: 'skyllswap-api' });

    if (p === '/api/stats') {
      return json(res, {
        members: 12,
        skills: skills.length,
        exchanges: conversations.length,
      });
    }

    if (p === '/api/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      if (body.email?.trim().toLowerCase() === DEMO_EMAIL && body.password === DEMO_PASSWORD) {
        const session = crypto.randomBytes(16).toString('hex');
        sessions.add(session);
        return json(res, { user: demoUser, csrfToken: 'demo-csrf' }, 200, {
          'Set-Cookie': `demo_session=${session}; Path=/; HttpOnly; SameSite=Lax`,
        });
      }
      return json(res, { message: `Compte démo : ${DEMO_EMAIL} / ${DEMO_PASSWORD}` }, 401);
    }

    if (p === '/api/auth/register' && req.method === 'POST') {
      return json(res, { message: `Inscription désactivée sur la démo — connecte-toi avec ${DEMO_EMAIL} / ${DEMO_PASSWORD}` }, 403);
    }

    if (p === '/api/auth/me') {
      if (!getSession(req)) return json(res, { message: 'Unauthorized' }, 401);
      return json(res, { user: demoUser });
    }

    if (p === '/api/auth/refresh' && req.method === 'POST') {
      if (!getSession(req)) return json(res, { message: 'Invalid or expired refresh token' }, 401);
      return json(res, { user: demoUser, csrfToken: 'demo-csrf' });
    }

    if (p === '/api/auth/logout' && req.method === 'POST') {
      const session = getSession(req);
      if (session) sessions.delete(session);
      return json(res, { message: 'logout ok' }, 200, {
        'Set-Cookie': 'demo_session=; Path=/; Max-Age=0',
      });
    }

    if (p === '/api/skills') return json(res, { count: skills.length, items: skills });

    if (p === '/api/matches/me') {
      if (!getSession(req)) return json(res, { message: 'Unauthorized' }, 401);
      const city = (url.searchParams.get('city') || '').trim().toLowerCase();
      const availability = (url.searchParams.get('availability') || '').trim().toLowerCase();
      const data = matchesResponse();
      if (city) {
        data.topMatches = data.topMatches.filter((m) => (m.city || '').toLowerCase().includes(city));
        data.bestMatch = data.topMatches[0] ?? null;
        data.comparedProfiles = data.topMatches.length;
      }
      if (availability) {
        data.topMatches = data.topMatches.filter((m) => (m.availability || '') === availability);
        data.bestMatch = data.topMatches[0] ?? null;
      }
      return json(res, data);
    }

    if (p === '/api/profile/me' && req.method === 'GET') {
      if (!getSession(req)) return json(res, { message: 'Unauthorized' }, 401);
      return json(res, { profile: demoUser.profile });
    }

    if (p === '/api/profile/me' && req.method === 'PUT') {
      if (!getSession(req)) return json(res, { message: 'Unauthorized' }, 401);
      const body = await readBody(req);
      if (body.city) demoUser.profile.city = body.city;
      if (body.availability) demoUser.profile.availability = body.availability;
      if (Array.isArray(body.offers)) demoUser.profile.offers = body.offers;
      if (Array.isArray(body.needs)) demoUser.profile.needs = body.needs;
      return json(res, { profile: demoUser.profile, message: 'profile updated' });
    }

    if (p === '/api/conversations' && req.method === 'GET') {
      if (!getSession(req)) return json(res, { message: 'Unauthorized' }, 401);
      const list = conversations.map((c) => ({
        ...c,
        messages: messagesByConv[c.id].slice(-1),
      }));
      return json(res, { conversations: list });
    }

    if (p === '/api/conversations' && req.method === 'POST') {
      if (!getSession(req)) return json(res, { message: 'Unauthorized' }, 401);
      const body = await readBody(req);
      const rid = Number(body.recipientId);
      if (!rid || Number.isNaN(rid)) return json(res, { message: 'recipientId is required' }, 400);
      let conv = conversations.find((c) =>
        c.participants.some((p) => p.id === rid)
      );
      if (!conv) {
        conv = {
          id: 12 + conversations.length,
          participants: [
            { id: 1, name: demoUser.name },
            { id: rid, name: `Membre ${rid}` },
          ],
          messages: [],
          updatedAt: new Date().toISOString(),
        };
        conversations.push(conv);
        messagesByConv[conv.id] = [];
      }
      return json(res, { conversation: { ...conv, messages: messagesByConv[conv.id] } }, 201);
    }

    const convMatch = p.match(/^\/api\/conversations\/(\d+)\/messages$/);
    if (convMatch) {
      if (!getSession(req)) return json(res, { message: 'Unauthorized' }, 401);
      const convId = Number(convMatch[1]);
      if (req.method === 'POST') {
        const body = await readBody(req);
        const content = String(body.content || '').trim().slice(0, 500);
        if (!content) return json(res, { message: 'content is required' }, 400);
        const message = {
          id: nextMessageId++,
          content,
          sender: { id: 1, name: demoUser.name },
          createdAt: new Date().toISOString(),
        };
        messagesByConv[convId].push(message);
        return json(res, { message }, 201);
      }
      return json(res, { messages: messagesByConv[convId] || [] });
    }

    return json(res, { message: 'Not found' }, 404);
  }

  // Fichiers statiques du frontend buildé (fallback SPA vers index.html)
  let filePath = path.join(DIST, p === '/' ? 'index.html' : p);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html');
  }
  const ext = path.extname(filePath);
  const isHashedAsset = filePath.replace(/\\/g, '/').includes('/assets/');
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    // index.html : jamais caché (un rebuild change les hashes des chunks) ;
    // assets hashés : cachables un an.
    'Cache-Control': isHashedAsset
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, () => {
  console.log(`Démo SkyllSwap : http://localhost:${PORT}`);
  console.log(`Compte démo : ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
});
