export function slugify(input: string) {
  const s = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return s || "item";
}

export function rupeesToPaise(raw: FormDataEntryValue | null) {
  return Math.round(Number(raw || 0) * 100);
}

export const MAX_PHOTOS_PER_FIELD = 8;

export function filesFromForm(formData: FormData, name: string, max = MAX_PHOTOS_PER_FIELD) {
  return formData
    .getAll(name)
    .filter((v): v is File => v instanceof File && v.size > 0)
    .slice(0, max);
}

export function normalizeSiteUrl(raw?: string | null, fallback = "https://tavaruseere.com") {
  const trimmed = String(raw ?? "")
    .trim()
    .replace(/^['"]+|['"]+$/g, "")
    .replace(/\/+$/, "");
  const candidate = !trimmed ? fallback : /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(candidate);
    if (u.hostname !== "localhost" && !u.hostname.includes(".")) throw new Error("no host");
    return `${u.protocol}//${u.host}`;
  } catch {
    return fallback;
  }
}
