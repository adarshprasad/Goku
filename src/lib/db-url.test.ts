import { describe, expect, it } from "vitest";
import { withPrismaPool } from "./db-url";

describe("withPrismaPool", () => {
  it("caps the Prisma pool so catalog saves do not exhaust Postgres", () => {
    expect(withPrismaPool("postgresql://tavaru:tavaru@127.0.0.1:5432/tavaru")).toContain("connection_limit=25");
  });

  it("leaves an existing limit alone", () => {
    expect(withPrismaPool("postgresql://localhost/db?connection_limit=3")).toContain("connection_limit=3");
  });
});
