import DOMPurify from "dompurify";

/**
 * Sanitizes an HTML string to prevent XSS attacks.
 * Uses DOMPurify to strip dangerous tags/attributes while preserving safe markup.
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html);
}
