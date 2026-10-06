"use server";

/**
 * ─────────────────────────────────────────────────────────────
 *  ADMIN ACTIONS — every mutation from the Studio Admin.
 *  All of them (except login) require a signed-in session, and
 *  every one is safe to call from plain HTML forms.
 * ─────────────────────────────────────────────────────────────
 */
import { redirect } from "next/navigation";
import { put } from "@vercel/blob";
import {
  deleteProduct,
  dbEnabled,
  saveProduct,
  saveSettings,
  seedFromCode,
  settingFields,
  type ProductInput,
} from "@/lib/db";
import { endSession, passwordMatches, requireAdmin, startSession, adminConfigured } from "@/lib/auth";
import type { Category, ProductStatus } from "@/lib/products";

export type ActionState = { ok: boolean; message: string } | null;

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/* ── Auth ─────────────────────────────────────────────────── */

export async function loginAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!adminConfigured()) {
    return { ok: false, message: "ADMIN_PASSWORD isn't set yet — add it in the Vercel dashboard first (see the setup guide)." };
  }
  const password = String(fd.get("password") ?? "");
  if (!passwordMatches(password)) {
    return { ok: false, message: "Wrong password." };
  }
  await startSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/admin");
}

/* ── Photo upload ─────────────────────────────────────────── */

async function uploadPhoto(file: File, slug: string): Promise<string> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      "Photo uploads need Vercel Blob connected (setup guide, step 2). For now you can paste a photo URL instead.",
    );
  }
  if (!file.type.startsWith("image/")) throw new Error("That file isn't an image.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Image is larger than 10 MB — please resize it first.");
  const safe = slug.replace(/[^a-z0-9-]/g, "") || "photo";
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase().slice(0, 5);
  const blob = await put(`products/${safe}-${Date.now()}.${ext}`, file, {
    access: "public",
    addRandomSuffix: false,
  });
  return blob.url;
}

/* ── Site settings ────────────────────────────────────────── */

export async function saveSettingsAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    if (!dbEnabled()) {
      return { ok: false, message: "Database not connected yet — see the setup guide in the README." };
    }
    const values: Record<string, string> = {};
    for (const key of settingFields) {
      values[key] = String(fd.get(key) ?? "").trim();
    }
    if (!values.name) return { ok: false, message: "The brand name can't be empty." };
    if (!values.instagramHandle) return { ok: false, message: "The Instagram handle can't be empty." };
    await saveSettings(values);
    return { ok: true, message: "Saved — live on the site now." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Something went wrong." };
  }
}

/* ── Products ─────────────────────────────────────────────── */

function parseProduct(fd: FormData): ProductInput & { originalSlug?: string; currentImage: string } {
  const name = String(fd.get("name") ?? "").trim();
  const slug = String(fd.get("slug") ?? "").trim().toLowerCase();
  const originalSlug = String(fd.get("originalSlug") ?? "").trim() || undefined;
  const currentImage = String(fd.get("currentImage") ?? "").trim();
  const price = Number(fd.get("price"));
  const sortOrder = Number(fd.get("sortOrder") ?? 0);
  const category = String(fd.get("category") ?? "keychains") as Category;
  const status = String(fd.get("status") ?? "made-to-order") as ProductStatus;
  const details = String(fd.get("details") ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (!name) throw new Error("Give the piece a name.");
  if (!slugPattern.test(slug)) {
    throw new Error("The link name can only use lowercase letters, numbers and dashes (e.g. bunny-buddy-keychain).");
  }
  if (!Number.isFinite(price) || price < 0) throw new Error("Price must be a number.");
  if (category !== "keychains" && category !== "plushies") throw new Error("Pick a category.");
  if (!["available", "made-to-order", "sold"].includes(status)) throw new Error("Pick a status.");

  return {
    slug,
    originalSlug,
    name,
    category,
    price,
    sortOrder: Number.isFinite(sortOrder) ? Math.round(sortOrder) : 0,
    status,
    blurb: String(fd.get("blurb") ?? "").trim(),
    description: String(fd.get("description") ?? "").trim(),
    details,
    leadTime: String(fd.get("leadTime") ?? "").trim(),
    image: currentImage, // replaced below when a photo/URL is provided
    imageAlt: String(fd.get("imageAlt") ?? "").trim() || name,
    currentImage,
  };
}

export async function saveProductAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    if (!dbEnabled()) {
      return { ok: false, message: "Database not connected yet — see the setup guide in the README." };
    }
    const input = parseProduct(fd);
    const photo = fd.get("photo");
    const photoFile = photo instanceof File && photo.size > 0 ? photo : null;
    const imageUrl = String(fd.get("imageUrl") ?? "").trim();

    if (photoFile) {
      input.image = await uploadPhoto(photoFile, input.slug);
    } else if (imageUrl) {
      input.image = imageUrl;
    }
    if (!input.image) {
      throw new Error("Add a photo — upload one or paste an image URL.");
    }

    await saveProduct(input);
    return { ok: true, message: `Saved — “${input.name}” is live now.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Something went wrong." };
  }
}

export async function deleteProductAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    if (!dbEnabled()) {
      return { ok: false, message: "Database not connected yet — see the setup guide in the README." };
    }
    const slug = String(fd.get("slug") ?? "").trim();
    if (!slug) return { ok: false, message: "Missing product." };
    await deleteProduct(slug);
    return { ok: true, message: "Piece removed from the site." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Something went wrong." };
  }
}

export async function seedAction(_prev: ActionState, _fd: FormData): Promise<ActionState> {
  try {
    await requireAdmin();
    const count = await seedFromCode();
    return { ok: true, message: `Loaded ${count} pieces into the database.` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Something went wrong." };
  }
}
