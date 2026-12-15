const UFS_SUBDOMAIN_PATTERN = /^[a-z0-9-]+\.ufs\.sh$/i;

export function isAllowedMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return false;

    const host = parsed.hostname.toLowerCase();
    return host === "utfs.io" || UFS_SUBDOMAIN_PATTERN.test(host);
  } catch {
    return false;
  }
}
