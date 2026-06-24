import express from 'express';
import cors from 'cors';
import http from 'http';
import { config } from './config.js';
import { seedReferenceData } from './seed.js';
import { buildRouter } from './routes.js';
import { initRealtime } from './realtime.js';

// Seed reference data + demo user on boot (idempotent).
seedReferenceData();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', buildRouter());

app.get('/', (_req, res) => {
  res.json({
    name: 'Whiskey Row demo API',
    health: '/api/health',
    ws: '/ws',
    chat: config.anthropicApiKey ? `Claude (${config.chatModel})` : 'deterministic fallback (set ANTHROPIC_API_KEY for Claude)',
  });
});

const server = http.createServer(app);
initRealtime(server);

server.listen(config.port, () => {
  console.log(`Whiskey Row API listening on http://localhost:${config.port}`);
  console.log(`  WebSocket:  ws://localhost:${config.port}/ws`);
  console.log(`  AI chat:    ${config.anthropicApiKey ? `Claude (${config.chatModel})` : 'deterministic fallback'}`);
});
