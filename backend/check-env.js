// Fichier requis par la Start Command Render ('node check-env.js && npm start').
// No-op volontaire : les variables d'environnement critiques (JWT_SECRET,
// DATABASE_URL...) sont validées au boot dans src/index.ts et src/config.ts.
console.log('✅ check-env.js - OK, les variables seront validées au boot (src/config.ts)');
process.exit(0);
