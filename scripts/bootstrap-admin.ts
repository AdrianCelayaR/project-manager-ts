import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { provisionFirstAdmin } from "../src/_lib/auth/bootstrap";

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error("Run this command interactively in a terminal.");
  }
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required.");

  let hidden = false;
  const output = new Writable({
    write(chunk, encoding, callback) {
      if (!hidden) process.stdout.write(chunk, encoding);
      callback();
    },
  });
  const terminal = createInterface({ input: process.stdin, output, terminal: true });
  const abort = new AbortController();
  terminal.on("SIGINT", () => abort.abort());

  async function ask(label: string, secret = false) {
    if (!secret) return terminal.question(label, { signal: abort.signal });
    process.stdout.write(label);
    hidden = true;
    try {
      return await terminal.question("", { signal: abort.signal });
    } finally {
      hidden = false;
      process.stdout.write("\n");
    }
  }

  try {
    const name = (await ask("Nombre: ")).trim();
    const email = (await ask("Correo: ")).trim().toLowerCase();
    const password = await ask("Contraseña: ", true);
    const confirmation = await ask("Confirmar contraseña: ", true);
    if (password !== confirmation) throw new Error("Las contraseñas no coinciden.");

    const prisma = new PrismaClient();
    try {
      await provisionFirstAdmin(prisma, { name, email, password });
      console.log("Administrador inicial creado.");
    } finally {
      await prisma.$disconnect();
    }
  } finally {
    terminal.close();
  }
}

main().catch((error: unknown) => {
  console.error("No se pudo crear el administrador:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
