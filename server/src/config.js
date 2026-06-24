import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 4000,
  appSecret: process.env.APP_SECRET || 'whiskey-row-demo-secret-change-me',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicBaseUrl: process.env.ANTHROPIC_BASE_URL || undefined,
  chatModel: process.env.CHAT_MODEL || 'claude-opus-4-8',
  // Keeps the happy-hour banner lit for the demo regardless of wall-clock time.
  // Set to "false" to use the real per-location happy-hour windows.
  forceHappyHour: (process.env.DEMO_FORCE_HAPPY_HOUR ?? 'true') !== 'false',
};
