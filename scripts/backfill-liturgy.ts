/**
 * Preenche a tabela daily_liturgy para um intervalo de datas.
 * Uso: npx tsx scripts/backfill-liturgy.ts 2026-12-24 2026-12-28 [--dry-run]
 */
import dotenv from "dotenv";
dotenv.config();

import { fetchLiturgyForDate } from "../server/liturgia";
import { upsertDailyLiturgy } from "../server/db";

async function run() {
  const [from, to] = process.argv.slice(2).filter(a => !a.startsWith("--"));
  const dryRun = process.argv.includes("--dry-run");
  if (!from || !to) {
    console.error("Uso: tsx scripts/backfill-liturgy.ts YYYY-MM-DD YYYY-MM-DD [--dry-run]");
    process.exit(1);
  }

  let failures = 0;
  const cursor = new Date(`${from}T12:00:00Z`);
  const end = new Date(`${to}T12:00:00Z`);
  while (cursor <= end) {
    const date = cursor.toISOString().slice(0, 10);
    try {
      const entry = await fetchLiturgyForDate(date);
      if (!dryRun) await upsertDailyLiturgy(entry);
      console.log(
        `${dryRun ? "[dry-run] " : ""}${date} ok — ${entry.celebration} | ` +
          [entry.firstReading, entry.psalm, entry.secondReading, entry.gospel]
            .map(r => r?.referencia ?? "—")
            .join(" | "),
      );
    } catch (error) {
      failures++;
      console.error(`${date} FALHOU:`, error instanceof Error ? error.message : error);
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  process.exit(failures ? 1 : 0);
}

run();
