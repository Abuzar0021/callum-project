import { z } from "zod";

/** Block scripts, protocol-relative links, private network hosts and traversal. */
export function isAllowedMediaReference(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/") && !value.startsWith("//")) {
    const segments = value.split(/[?#]/, 1)[0].split("/");
    return !value.includes(String.fromCharCode(92))
      && !segments.includes("..") && !segments.includes(".")
      && !/[\r\n]/.test(value);
  }
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
    if (/^(?:127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return false;
    if (host === "[::1]" || host === "::1") return false;
    return true;
  } catch {
    return false;
  }
}
const mediaField = z.string().trim().max(1100).refine(isAllowedMediaReference, {
  message: "Use an approved HTTPS URL or a safe same-origin media path.",
});
export const videoContentEditSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().max(5000),
  seoTitle: z.string().trim().max(70),
  seoDescription: z.string().trim().max(170),
  thumbnailUrl: mediaField,
  posterUrl: mediaField,
  streamUrl: mediaField,
  categoryId: z.string().trim().max(80),
});
export type VideoContentEdit = z.infer<typeof videoContentEditSchema>;
