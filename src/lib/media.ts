/** Prefer unoptimized rendering for SVG demos and remote import URLs. */
export function shouldUnoptimizeImage(src?: string | null) {
  if (!src) return true;
  if (src.endsWith(".svg") || src.startsWith("data:")) return true;
  return /^https?:\/\//i.test(src);
}
