import { env } from './config/env.js';
import { createApp } from './app.js';
import { ensureDefaultCategories, prisma } from './lib/prisma.js';

async function main() {
  await ensureDefaultCategories();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`🚀 API running on http://localhost:${env.port}/api`);
  });

  const shutdown = async () => {
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch(async (err) => {
  console.error('Failed to start server:', err);
  await prisma.$disconnect();
  process.exit(1);
});
