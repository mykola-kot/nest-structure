import 'dotenv/config';
import path from 'path';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  views: { path: path.join('prisma', 'views') },
  typedSql: { path: path.join('prisma', 'queries') },
  schema: path.join('prisma', 'schema'),
  migrations: {
    path: path.join('prisma', 'migrations'),
    seed: 'ts-node --transpile-only prisma/seed/seed.ts',
  },
});
