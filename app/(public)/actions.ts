"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

// Sandbox sign-in: any password works. The email picks which sample staff member you are
// (e.g. alex@sandbox.test for a technician); anything else signs you in as the owner.
export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const user = db().staff.find((s) => s.email === email) ?? db().staff[0];
  (await cookies()).set("vr_sandbox_user", user.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  const tech = user.role === "technician" || user.role === "tuner";
  redirect(tech ? "/tech" : String(formData.get("next") || "/"));
}

export async function signOut() {
  (await cookies()).delete("vr_sandbox_user");
  redirect("/login");
}

export async function forgot() {
  redirect("/auth/forgot?sent=1");
}
