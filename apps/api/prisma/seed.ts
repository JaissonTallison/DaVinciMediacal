import { resolve } from 'node:path';
import { config } from 'dotenv';
import bcrypt from 'bcrypt';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

config({ path: resolve(import.meta.dirname, '../../../.env') });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const email = 'admin@gmail.com';
  const password = process.env.ADMIN_PASSWORD || 'admin@123';
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, active: true },
    create: {
      email,
      passwordHash,
      name: 'Administrador',
      role: 'ADMIN',
      active: true,
    },
  });

  console.log(`Usuário admin pronto: ${user.email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
