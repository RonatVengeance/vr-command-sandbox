import { db } from "./db";

export function techWeek(board: string) {
  const d = db();
  const entries = d.time.filter((t) => t.staff === board);
  const clocked = entries.reduce((n, t) => n + t.hours, 0);
  const onCars = entries.filter((t) => t.jobId).reduce((n, t) => n + t.hours, 0);
  const jobs = d.jobs.filter((j) => j.tech === board && entries.some((e) => e.jobId === j.id));
  const billed = jobs.reduce((n, j) => n + Math.min(j.billedHours ?? 0, entries.filter((e) => e.jobId === j.id).reduce((a, e) => a + e.hours, 0) * 1.2), 0);
  const eff = clocked ? (billed / clocked) * 100 : 0;
  return { entries, clocked: round(clocked), onCars: round(onCars), billed: round(billed), eff: round(eff), jobs, days: new Set(entries.map((e) => e.day)).size };
}
export const round = (n: number, p = 1) => Math.round(n * 10 ** p) / 10 ** p;
