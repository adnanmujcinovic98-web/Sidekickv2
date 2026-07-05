import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, '..', 'public');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const USE_MOCK_DATA = String(process.env.USE_MOCK_DATA || 'true') === 'true';

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

const gallery = [
  { id: 1, player: 'Florian Wirtz', club: 'Leverkusen', role: 'MID', rarity: 'Set', setMode: 'Arcade', startProb: 92, winProb: 61, cleanSheetProb: 28, projected: 79.4 },
  { id: 2, player: 'Álex Remiro', club: 'Real Sociedad', role: 'GK', rarity: 'Set', setMode: 'Arcade', startProb: 94, winProb: 54, cleanSheetProb: 41, projected: 71.8 },
  { id: 3, player: 'Jeremie Frimpong', club: 'Leverkusen', role: 'DEF', rarity: 'Set', setMode: 'Arcade', startProb: 87, winProb: 61, cleanSheetProb: 29, projected: 76.1 },
  { id: 4, player: 'Cole Palmer', club: 'Chelsea', role: 'FWD', rarity: 'Set', setMode: 'Arcade', startProb: 90, winProb: 55, cleanSheetProb: 12, projected: 82.6 },
  { id: 5, player: 'Xavi Simons', club: 'Leipzig', role: 'MID', rarity: 'Set', setMode: 'Arcade', startProb: 88, winProb: 52, cleanSheetProb: 19, projected: 75.2 },
  { id: 6, player: 'Virgil van Dijk', club: 'Liverpool', role: 'DEF', rarity: 'Set', setMode: 'Arcade', startProb: 95, winProb: 64, cleanSheetProb: 39, projected: 78.5 },
  { id: 7, player: 'Mike Maignan', club: 'Milan', role: 'GK', rarity: 'Set', setMode: 'Arcade', startProb: 91, winProb: 57, cleanSheetProb: 37, projected: 73.4 },
  { id: 8, player: 'Bukayo Saka', club: 'Arsenal', role: 'FWD', rarity: 'Set', setMode: 'Arcade', startProb: 89, winProb: 63, cleanSheetProb: 15, projected: 84.2 }
];

function buildSuggestedLineup(cards) {
  const slots = ['GK', 'DEF', 'MID', 'FWD'];
  return slots.map((slot) => {
    const candidates = cards.filter((c) => c.role === slot).sort((a, b) => b.projected - a.projected);
    return candidates[0] || null;
  }).filter(Boolean);
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: USE_MOCK_DATA ? 'mock' : 'live', baseUrl: BASE_URL });
});

app.get('/api/gallery', (_req, res) => {
  res.json({ items: gallery, total: gallery.length });
});

app.get('/api/lineup/suggested', (_req, res) => {
  const lineup = buildSuggestedLineup(gallery);
  const total = lineup.reduce((sum, card) => sum + card.projected, 0);
  res.json({ lineup, total: Number(total.toFixed(1)), label: 'Best projected Set/Arcade lineup' });
});

app.get('/auth/login', (_req, res) => {
  if (USE_MOCK_DATA) {
    return res.redirect('/app.html?connected=mock');
  }

  const params = new URLSearchParams({
    client_id: process.env.SORARE_CLIENT_ID || '',
    redirect_uri: process.env.SORARE_REDIRECT_URI || `${BASE_URL}/auth/callback`,
    response_type: 'code',
    scope: 'public'
  });

  res.redirect(`https://sorare.com/oauth/authorize?${params.toString()}`);
});

app.get('/auth/callback', (req, res) => {
  const code = req.query.code;
  if (!code) {
    return res.redirect('/app.html?error=missing_code');
  }
  return res.redirect('/app.html?connected=live');
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Sorare Sidekick läuft auf ${BASE_URL}`);
});
