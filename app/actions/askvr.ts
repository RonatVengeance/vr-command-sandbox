"use server";
import { db } from "@/lib/db";
import { stageLabel, customerOf, carName } from "@/lib/format";

// Stand-in for the live "Ask VR" assistant. The real one calls Anthropic's API with shop records;
// this one does a simple local lookup so the sandbox needs no API key and sends nothing out.
export async function askVR(q: string): Promise<string> {
  const d = db();
  const s = q.toLowerCase();
  const hit = d.jobs.find((j) => s.includes(j.invoice) || s.includes(customerOf(j).name.toLowerCase().split(" ")[0]) && s.includes(customerOf(j).name.toLowerCase().split(" ")[1]));
  if (hit) {
    const c = customerOf(hit);
    return `#${hit.invoice} is ${c.name}'s ${carName(hit, true)} (${hit.scope}). It's at "${stageLabel(hit.stage)}"${hit.tech ? ` with ${hit.tech}` : ""}${hit.buildDate ? `, build date ${hit.buildDate}` : ""}.`;
  }
  if (s.includes("lift")) return `${d.jobs.filter((j) => j.stage === "on_lift").length} cars are on a lift right now.`;
  if (s.includes("lead")) return `${d.leads.filter((l) => l.stage === "new_lead").length} new leads are waiting for first contact.`;
  return "Sandbox Ask VR only answers simple questions from the sample data, like an invoice number, a customer's full name, “how many on a lift”, or “new leads”.";
}
