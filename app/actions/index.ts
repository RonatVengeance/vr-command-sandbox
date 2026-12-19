"use server";
// Every write in the sandbox lands in the local sample database only.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, save, newId, resetDb } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import type { Stage, LeadStage, Role } from "@/lib/types";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
function done(path = "/") { save(); revalidatePath(path, "layout"); }

// Calendar
export async function saveEvent(id: string | null, f: FormData) {
  const d = db();
  const data = { title: str(f, "title"), month: str(f, "month") || (str(f, "starts_on") ? new Date(str(f, "starts_on") + "T12:00").toLocaleString("en-US", { month: "long" }) : "January"), whenText: str(f, "when_text"), location: str(f, "location"), startsOn: str(f, "starts_on") || undefined, endsOn: str(f, "ends_on") || undefined, closed: f.get("closed") === "on" };
  if (!data.title) return;
  if (id) Object.assign(d.events.find((e) => e.id === id)!, data);
  else d.events.push({ id: newId(), ...data });
  done("/calendar");
}
export async function deleteEvent(id: string) { const d = db(); d.events = d.events.filter((e) => e.id !== id); done("/calendar"); }

// Jobs
export async function moveJob(id: string, stage: Stage, buildDate?: string) {
  const j = db().jobs.find((x) => x.id === id); if (!j) return;
  j.stage = stage;
  if (buildDate) j.buildDate = buildDate;
  if (stage === "delivered" && !j.deliveredOn) j.deliveredOn = new Date().toISOString().slice(0, 10);
  done();
}
export async function deleteJob(id: string) { const d = db(); d.jobs = d.jobs.filter((j) => j.id !== id); done(); }
export async function saveJob(id: string, f: FormData) {
  const j = db().jobs.find((x) => x.id === id)!;
  j.stage = str(f, "stage") as Stage; j.scope = str(f, "scope"); j.statusNote = str(f, "status_note"); j.location = str(f, "location");
  j.needsInfo = f.get("needs_info") === "on"; j.tech = str(f, "tech") || undefined; j.buildDate = str(f, "build_date") || undefined;
  const h = str(f, "billed_hours"); j.billedHours = h ? Number(h) : null;
  done();
}
export async function addJobNote(id: string, f: FormData) {
  const body = str(f, "body"); if (!body) return;
  const u = await currentUser();
  db().jobs.find((x) => x.id === id)!.notes.unshift({ id: newId(), author: u.name, body, at: new Date().toISOString() });
  done();
}
export async function addCustomerNote(id: string, f: FormData) {
  const body = str(f, "body"); if (!body) return;
  const u = await currentUser();
  db().customers.find((x) => x.id === id)!.notes.unshift({ id: newId(), author: u.name, body, at: new Date().toISOString() });
  done();
}
export async function removeCustomer(id: string) { db().customers.find((c) => c.id === id)!.removed = true; done(); redirect("/customers"); }
export async function addPhotos(jobId: string, kind: "progress" | "pro", n: number) {
  const j = db().jobs.find((x) => x.id === jobId)!; if (kind === "progress") j.progressPhotos += n; else j.proPhotos += n; done();
}
export async function didntShoot(jobId: string) { db().jobs.find((x) => x.id === jobId)!.didntShoot = true; done(); }
export async function markPosted(jobId: string, posted: boolean) {
  const j = db().jobs.find((x) => x.id === jobId)!; const u = await currentUser();
  j.postedOn = posted ? new Date().toISOString().slice(0, 10) : undefined; j.postedBy = posted ? u.name.split(" ")[0] : undefined; done();
}

// Sales
export async function moveLead(id: string, stage: LeadStage) { db().leads.find((l) => l.id === id)!.stage = stage; done(); }
export async function addLeadToQB(id: string) { db().leads.find((l) => l.id === id)!.inQuickBooks = true; done(); }
export async function newLead(f: FormData) {
  const u = await currentUser();
  db().leads.unshift({ id: newId(), name: str(f, "name"), car: str(f, "car"), source: str(f, "source") || "Phone", owner: u.name.split(" ")[0], ageDays: 0, stage: "new_lead", phone: str(f, "phone"), email: str(f, "email"), tags: [], inQuickBooks: false });
  done(); redirect("/sales");
}

// Tasks
export async function toggleTask(id: string, value: boolean) { const t = db().tasks.find((x) => x.id === id)!; const u = await currentUser(); t.done = value; t.doneBy = value ? u.name.split(" ")[0] : undefined; done("/tasks"); }
export async function deleteTask(id: string) { const d = db(); d.tasks = d.tasks.filter((t) => t.id !== id); done("/tasks"); }
export async function addTask(f: FormData) {
  const title = str(f, "t"); if (!title) return; const u = await currentUser();
  db().tasks.unshift({ id: newId(), title, owners: f.getAll("o").map(String), due: str(f, "due") || undefined, from: u.name.split(" ")[0], done: false });
  done("/tasks");
}

// Admin meeting notes
export async function sendNote(f: FormData) {
  const u = await currentUser();
  db().meetingNotes.push({ id: newId(), kind: str(f, "kind") || "Other", area: str(f, "area"), urgency: str(f, "urgency"), body: str(f, "body"), from: f.get("anon") === "on" ? "Anonymous" : u.name.split(" ")[0], at: new Date().toISOString() });
  done(); redirect("/meeting/note?sent=1");
}

// Purchasing
export async function savePartsRequest(id: string, f: FormData) {
  const p = db().partsRequests.find((x) => x.id === id)!;
  p.status = str(f, "status") as typeof p.status; p.vendor = str(f, "vendor"); p.purchasingNote = str(f, "purchasing_note"); done();
}
export async function requestPart(f: FormData) {
  const u = await currentUser();
  db().partsRequests.unshift({ id: newId(), jobId: str(f, "job"), part: str(f, "part"), partNumber: str(f, "pn"), status: "requested", requestedBy: u.name.split(" ")[0], requestedOn: new Date().toISOString().slice(0, 10), reason: str(f, "reason"), vendor: "", purchasingNote: "" });
  done();
}
export async function setPartVendor(id: string, f: FormData) { db().boxParts.find((x) => x.id === id)!.vendor = str(f, "vendor"); done(); }
export async function setPartStatus(id: string, status: "order" | "on_order" | "arrived" | "shelf" | "not_needed") { db().boxParts.find((x) => x.id === id)!.status = status; done(); }
export async function orderParts(vendor: string, f: FormData) {
  const ids = f.getAll("p").map(String);
  db().boxParts.filter((p) => ids.includes(p.id)).forEach((p) => { p.status = "on_order"; p.qty = Number(f.get(`qty_${p.id}`) ?? p.qty); });
  void vendor; done();
}

// Community
export async function addPost(f: FormData) {
  const body = str(f, "body"); if (!body) return; const u = await currentUser();
  db().posts.unshift({ id: newId(), author: u.name.split(" ")[0], shop: true, body, at: new Date().toISOString(), likes: 0, liked: false, comments: [] });
  done("/community");
}
export async function likePost(id: string) { const p = db().posts.find((x) => x.id === id)!; p.liked = !p.liked; p.likes += p.liked ? 1 : -1; done("/community"); }
export async function deletePost(id: string) { const d = db(); d.posts = d.posts.filter((p) => p.id !== id); done("/community"); }

// Messages / texts
export async function reply(threadId: string, f: FormData) {
  const body = str(f, "body"); if (!body) return; const u = await currentUser();
  const t = db().threads.find((x) => x.id === threadId)!; t.unread = 0;
  t.messages.push({ id: newId(), fromShop: true, author: u.name.split(" ")[0], body, at: new Date().toISOString() });
  done();
}
export async function markRead(threadId: string) { db().threads.find((x) => x.id === threadId)!.unread = 0; done(); }

// Staff
export async function addStaff(f: FormData) {
  db().staff.push({ id: newId(), name: str(f, "full_name"), email: str(f, "email").toLowerCase(), role: (str(f, "role") || "technician") as Role, board: str(f, "board") || undefined, active: true, askVrQuestions: 0, askVrSearches: 0, payRate: 30 });
  done("/settings/staff");
}
export async function saveStaff(id: string, f: FormData) {
  const s = db().staff.find((x) => x.id === id)!; s.email = str(f, "email"); s.role = str(f, "role") as Role; s.active = f.get("active") === "on"; done("/settings/staff");
}

// QuickBooks (fake)
export async function syncQuickBooks() { db().quickbooks.lastSync = new Date().toISOString(); done(); }

// Sandbox tools
export async function resetSandbox() { resetDb(); revalidatePath("/", "layout"); redirect("/"); }
