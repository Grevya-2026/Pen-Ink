"use server";

import { redirect } from "next/navigation";
import { checkPassword, setSession } from "@/lib/auth";

export async function login(formData: FormData) {
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/tutor");

  if (!checkPassword(password)) {
    redirect(`/tutor/login?error=1&next=${encodeURIComponent(next)}`);
  }

  await setSession();
  redirect(next.startsWith("/tutor") ? next : "/tutor");
}
