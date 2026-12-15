import { UTApi } from "uploadthing/server";
import { isAllowedMediaUrl } from "@/lib/media-url";

let cachedUtApi: UTApi | null = null;

function getUtApi(): UTApi {
  if (!cachedUtApi) {
    cachedUtApi = new UTApi();
  }
  return cachedUtApi;
}

export function extractUploadThingFileKey(
  rawUrl: string | null | undefined,
): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!isAllowedMediaUrl(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    const match = parsed.pathname.match(/^\/f\/([^/?#]+)$/);
    return match?.[1] ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

export async function deleteUploadThingFiles(
  urls: Array<string | null | undefined>,
): Promise<void> {
  const keys = Array.from(
    new Set(
      urls
        .map((url) => extractUploadThingFileKey(url))
        .filter((key): key is string => Boolean(key)),
    ),
  );

  if (keys.length === 0) return;

  try {
    await getUtApi().deleteFiles(keys);
  } catch (err) {
    console.error("[deleteUploadThingFiles] failed:", err);
  }
}
