// Local stand-in for the live app's Supabase database.
// Data lives in memory and, when the disk is writable (local dev), in .data/db.json.
// It never talks to the live VR Command backend.
import fs from "node:fs";
import path from "node:path";
import { seed } from "./seed";
import type { DB } from "./types";

const FILE = path.join(process.cwd(), ".data", "db.json");
const g = globalThis as unknown as { __vrdb?: DB };

function load(): DB {
  try {
    if (fs.existsSync(FILE)) return JSON.parse(fs.readFileSync(FILE, "utf8")) as DB;
  } catch { /* fall through to a fresh seed */ }
  return seed();
}

export function db(): DB {
  if (!g.__vrdb) g.__vrdb = load();
  return g.__vrdb;
}

export function save() {
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify(g.__vrdb, null, 1));
  } catch { /* read-only disk (e.g. a hosted preview): keep in memory only */ }
}

export function resetDb() {
  g.__vrdb = seed();
  save();
}

export function newId() {
  return crypto.randomUUID();
}
