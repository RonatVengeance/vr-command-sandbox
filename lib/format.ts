import type { Stage, LeadStage, Job, Role } from "./types";
import { db } from "./db";

export const STAGES: { key: Stage; label: string }[] = [
  { key: "scheduled", label: "To be scheduled" },
  { key: "booked", label: "Scheduled" },
  { key: "checked_in", label: "Checked in / baseline" },
  { key: "awaiting_lift", label: "Awaiting lift / not in progress" },
  { key: "on_lift", label: "On lift" },
  { key: "ready_for_tuning", label: "Ready for tuning" },
  { key: "ready_for_delivery", label: "Ready for delivery" },
  { key: "storage", label: "Storage" },
  { key: "delivered", label: "Delivered" },
];
export const stageLabel = (s: Stage) => (s === "cancelled" ? "Cancelled" : STAGES.find((x) => x.key === s)!.label);
export const IN_SHOP: Stage[] = ["checked_in", "awaiting_lift", "on_lift", "ready_for_tuning", "ready_for_delivery"];

export const LEAD_STAGES: { key: LeadStage; label: string }[] = [
  { key: "new_lead", label: "New leads" },
  { key: "initial_contact", label: "Sent initial contact" },
  { key: "in_process", label: "In process" },
  { key: "quote_sent", label: "Quote sent" },
  { key: "deposit", label: "Deposit / ready to schedule" },
  { key: "won", label: "Won" },
];

export const ROLES: { key: Role; label: string }[] = [
  { key: "owner", label: "Owner / Admin" },
  { key: "management", label: "Management" },
  { key: "sales", label: "Sales" },
  { key: "service_advisor", label: "Service advisor" },
  { key: "technician", label: "Technician" },
  { key: "tuner", label: "Tuner" },
  { key: "parts", label: "Parts / purchasing" },
  { key: "media", label: "Media" },
  { key: "utility", label: "Utility" },
  { key: "bookkeeper", label: "Bookkeeper" },
  { key: "fabrication", label: "Fabrication" },
  { key: "race", label: "Race shop" },
  { key: "customer", label: "Customer" },
];
export const roleLabel = (r: Role) => ROLES.find((x) => x.key === r)?.label ?? r;

export function customerOf(job: Job) {
  return db().customers.find((c) => c.id === job.customerId)!;
}
export function carName(job: Job, withYear = false) {
  return [job.color, withYear ? job.year : undefined, job.car].filter(Boolean).join(" ");
}

export function fmtDate(d: string | Date, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
  const x = typeof d === "string" ? new Date(d.length === 10 ? d + "T12:00:00" : d) : d;
  return x.toLocaleDateString("en-US", opts);
}
export function money(n: number, digits = 2) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: digits, maximumFractionDigits: digits });
}
export function minutesAgo(m: number | null) {
  if (m === null) return "never";
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 120) return "about 1 hour ago";
  if (m < 60 * 24) return `about ${Math.round(m / 60)} hours ago`;
  const d = Math.round(m / 60 / 24);
  return d === 1 ? "1 day ago" : `${d} days ago`;
}
export function daysBetween(a: string, b: Date = new Date()) {
  return Math.round((b.getTime() - new Date(a + "T12:00:00").getTime()) / 86400000);
}
export function mondayOf(d: Date) {
  const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x;
}
