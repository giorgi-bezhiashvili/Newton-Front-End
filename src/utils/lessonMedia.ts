import type { LessonBlock } from "../types";

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a 11-char YouTube video ID from watch, share, embed, or shorts URLs.
 * Returns null if the URL is not a valid YouTube video URL.
 */
export function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    let candidate: string | null = null;
    if (host === "youtu.be") {
      candidate = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    } else if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        candidate = parsed.searchParams.get("v");
      } else {
        const segments = parsed.pathname.split("/").filter(Boolean);
        if (
          segments.length >= 2 &&
          (segments[0] === "embed" || segments[0] === "shorts" || segments[0] === "live")
        ) {
          candidate = segments[1];
        }
      }
    }

    return candidate && YOUTUBE_ID_RE.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

/**
 * Checks whether a string is a valid http(s) URL safe to use in img/a attributes.
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Counts image and video blocks in a lesson for summary badges on cards.
 */
export function countLessonMedia(blocks?: LessonBlock[]): {
  images: number;
  videos: number;
} {
  if (!blocks || blocks.length === 0) return { images: 0, videos: 0 };
  let images = 0;
  let videos = 0;
  for (const block of blocks) {
    if (block.type === "image") images++;
    else if (block.type === "video") videos++;
  }
  return { images, videos };
}

/**
 * Validates and normalizes lesson blocks before sending to the API.
 * Returns an error message in Georgian if any block is incomplete or invalid.
 */
export function normalizeAndValidateBlocks(blocks: LessonBlock[]): {
  blocks: LessonBlock[];
  error: string | null;
} {
  const normalized: LessonBlock[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const indexLabel = `#${i + 1}`;

    if (block.type === "text") {
      const content = (block.content ?? "").trim();
      if (!content) {
        return {
          blocks: [],
          error: `ტექსტის ბლოკი ${indexLabel} ცარიელია — შეავსეთ ან წაშალეთ იგი`,
        };
      }
      normalized.push({ type: "text", content });
      continue;
    }

    if (block.type === "image") {
      const url = (block.url ?? "").trim();
      if (!isSafeHttpUrl(url)) {
        return {
          blocks: [],
          error: `ფოტოს ბლოკში ${indexLabel} მიუთითეთ სწორი http/https ბმული`,
        };
      }
      const caption = (block.caption ?? "").trim();
      normalized.push({
        type: "image",
        url,
        ...(caption ? { caption } : {}),
      });
      continue;
    }

    if (block.type === "video") {
      const url = (block.url ?? "").trim();
      if (!extractYouTubeId(url)) {
        return {
          blocks: [],
          error: `ვიდეოს ბლოკში ${indexLabel} მიუთითეთ სწორი YouTube ბმული`,
        };
      }
      const caption = (block.caption ?? "").trim();
      normalized.push({
        type: "video",
        url,
        ...(caption ? { caption } : {}),
      });
    }
  }

  return { blocks: normalized, error: null };
}

