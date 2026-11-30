/** Allow only http(s) absolute URLs for outbound destinations. */
export function isSafeHttpUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function sanitizeHttpUrl(value: string | null | undefined): string | null {
  if (!value || !value.trim()) return null;
  return isSafeHttpUrl(value.trim()) ? value.trim() : null;
}
