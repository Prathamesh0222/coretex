import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "@/lib/env";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

const createClient = () =>
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
  });

export const prisma = globalForPrisma.prisma || createClient();

if (env.NODE_ENV !=="production") globalForPrisma.prisma = prisma;
