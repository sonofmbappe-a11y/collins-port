/**
 * Validates external/internal URLs before rendering them in href or src attributes.
 * Blocks javascript:, vbscript:, data:, and protocol-relative (//) URLs.
 */
export function sanitizeHref(raw: string | undefined | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // Allow single-slash relative internal paths (reject protocol-relative //)
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeImageSrc(raw: string | undefined | null, fallback = ''): string {
  const safe = sanitizeHref(raw);
  return safe || fallback;
}

export function sanitizeMailto(email: string | undefined | null): string {
  if (!email) return '';
  const clean = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || clean.length > 160) {
    return '';
  }
  return `mailto:${clean}`;
}
