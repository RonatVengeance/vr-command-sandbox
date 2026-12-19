import { cookies } from "next/headers";
import { db } from "./db";

export async function currentUser() {
  const id = (await cookies()).get("vr_sandbox_user")?.value;
  const d = db();
  return d.staff.find((s) => s.id === id) ?? d.staff[0];
}
