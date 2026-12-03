import { PrismaClient } from "@prisma/client";
import { withPrismaPool } from "@/lib/db-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    datasourceUrl: withPrismaPool(process.env.DATABASE_URL || "postgresql://127.0.0.1:5432/tavaru"),
  });

globalForPrisma.prisma = prisma;
