"use server";


import { guard } from "@/lib/safe-action";
import { recorded, lookChanged, settingsChanged, passwordChanged } from "@/lib/activity";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentInstituteId, prisma } from "@/lib/prisma";
import { requireOffice, requireUser } from "@/lib/guard";

export type PasswordState = { error?: string; success?: string };

async function changePassword__impl(
  _prev: PasswordState,
  formData: FormData,
): Promise<PasswordState> {
  // Everybody of the office changes the own password here, also a staff login.
  const session = await requireOffice();

  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (!current || !next || !confirm) {
    return { error: "Please fill in all password fields." };
  }
  if (next.length < 8) {
    return { error: "New password must be at least 8 characters." };
  }
  if (next !== confirm) {
    return { error: "New passwords do not match." };
  }
  if (next === current) {
    return { error: "New password must be different from the current password." };
  }

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) {
    return { error: "Account not found. Please sign in again." };
  }

  const valid = await bcrypt.compare(current, user.password);
  if (!valid) {
    return { error: "Current password is incorrect." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(next, 10) },
  });

  revalidatePath("/admin/settings");
  return {
    success:
      "Password updated. Use the new password the next time you sign in.",
  };
}

async function updateSettings__impl(formData: FormData) {
  await requireUser("ADMIN");
  const data = {
    instituteName: String(formData.get("instituteName") ?? "Academy Dost").trim().slice(0, 120),
    tagline: String(formData.get("tagline") ?? "").trim().slice(0, 200),
    email: String(formData.get("email") ?? "").trim().slice(0, 120),
    phone: String(formData.get("phone") ?? "").trim().slice(0, 20),
    address: String(formData.get("address") ?? "").trim().slice(0, 200),
    currency: String(formData.get("currency") ?? "PKR").trim().slice(0, 10),
    bankName: String(formData.get("bankName") ?? "").trim().slice(0, 100) || null,
    bankBranch: String(formData.get("bankBranch") ?? "").trim().slice(0, 100) || null,
    bankAccountTitle: String(formData.get("bankAccountTitle") ?? "").trim().slice(0, 100) || null,
    bankAccountNumber: String(formData.get("bankAccountNumber") ?? "").trim().slice(0, 40) || null,
    bankIban: String(formData.get("bankIban") ?? "").trim().slice(0, 40) || null,
    paymentInstructions:
      String(formData.get("paymentInstructions") ?? "").trim().slice(0, 1000) || null,
  };

  const instituteId = await currentInstituteId();
  await prisma.setting.upsert({
    where: { instituteId },
    create: { instituteId, ...data },
    update: data,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  revalidatePath("/admin/challans");
}

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

async function saveLook__impl(form: FormData) {
  await requireUser("ADMIN");
  const instituteId = await currentInstituteId();
  const color = String(form.get("siteColor") ?? "").toLowerCase();
  const data: { siteAbout: string | null; siteColor: string | null; logoUrl?: string | null } = {
    siteAbout: String(form.get("siteAbout") ?? "").trim().slice(0, 1200) || null,
    siteColor: /^#[0-9a-f]{6}$/.test(color) && color !== "#0a5fe0" ? color : null,
  };
  const file = form.get("logo");
  if (file instanceof File && file.size > 0) {
    // The page turns every picture into a small PNG before it is sent. Anything else is refused.
    const bytes = new Uint8Array(await file.arrayBuffer());
    const size = bytes.length > 24 ? new DataView(bytes.buffer) : null;
    if (bytes.length > 1_000_000 || !size || PNG.some((b, i) => bytes[i] !== b) || size.getUint32(16) > 2000 || size.getUint32(20) > 2000) redirect("/admin/settings?error=logo#look");
    await prisma.logo.upsert({ where: { instituteId }, create: { instituteId, data: bytes }, update: { data: bytes } });
    data.logoUrl = Date.now().toString(36);
  } else if (form.get("removeLogo") === "yes") {
    await prisma.logo.deleteMany({});
    data.logoUrl = null;
  }
  await prisma.setting.upsert({ where: { instituteId }, create: { instituteId, ...data }, update: data });
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=look#look");
}

// Friendly errors instead of the crash page (see lib/safe-action.ts).
export async function changePassword(...args: Parameters<typeof changePassword__impl>) {
  return guard(() => recorded(passwordChanged, args[1], () => changePassword__impl(...args)));
}

export async function updateSettings(...args: Parameters<typeof updateSettings__impl>) {
  return guard(() => recorded(settingsChanged, args[0], () => updateSettings__impl(...args)));
}

export async function saveLook(form: FormData) {
  return guard(() => recorded(lookChanged, form, () => saveLook__impl(form)));
}
