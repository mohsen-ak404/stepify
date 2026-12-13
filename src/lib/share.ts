import type { RoadmapCategory } from '@/types/stepify';

interface SharePayload {
  v: 1;
  name: string;
  color: string;
  tasks: Array<{
    t: string;
    p?: string;
    d?: 'easy' | 'medium' | 'hard';
    m?: number;
    n?: string;
    u?: string;
    c?: boolean;
  }>;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64: string): Uint8Array {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes a roadmap into a compressed URL hash (`#import=...`).
 * Uses native CompressionStream('deflate-raw') with clean UTF-8 base64url fallback.
 */
export async function encodeRoadmapToShareHash(category: RoadmapCategory): Promise<string> {
  const payload: SharePayload = {
    v: 1,
    name: category.name,
    color: category.color,
    tasks: category.tasks.map((task) => ({
      t: task.title,
      ...(task.phase ? { p: task.phase } : {}),
      ...(task.difficulty !== 'medium' ? { d: task.difficulty } : {}),
      ...(task.estimatedMinutes !== 30 ? { m: task.estimatedMinutes } : {}),
      ...(task.note ? { n: task.note } : {}),
      ...(task.url ? { u: task.url } : {}),
      ...(task.completed ? { c: true } : {}),
    })),
  };

  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));

  if (typeof CompressionStream !== 'undefined') {
    const cs = new CompressionStream('deflate-raw');
    const writer = cs.writable.getWriter();
    writer.write(jsonBytes);
    writer.close();
    const compressedBuffer = await new Response(cs.readable).arrayBuffer();
    return `#import=z.${bytesToBase64Url(new Uint8Array(compressedBuffer))}`;
  }

  return `#import=r.${bytesToBase64Url(jsonBytes)}`;
}

/**
 * Decodes a `#import=...` URL hash back into a validated SharePayload.
 */
export async function decodeRoadmapFromShareHash(hash: string): Promise<SharePayload | null> {
  if (!hash || !hash.startsWith('#import=')) return null;
  const rawToken = hash.slice('#import='.length).trim();
  if (!rawToken) return null;

  try {
    let jsonText = '';
    if (rawToken.startsWith('z.') && typeof DecompressionStream !== 'undefined') {
      const bytes = base64UrlToBytes(rawToken.slice(2));
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes.buffer as ArrayBuffer);
      writer.close();
      const decompressedBuffer = await new Response(ds.readable).arrayBuffer();
      jsonText = new TextDecoder().decode(decompressedBuffer);
    } else if (rawToken.startsWith('r.')) {
      const bytes = base64UrlToBytes(rawToken.slice(2));
      jsonText = new TextDecoder().decode(bytes);
    } else {
      return null;
    }

    const parsed = JSON.parse(jsonText) as SharePayload;
    if (!parsed || typeof parsed.name !== 'string' || !Array.isArray(parsed.tasks)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Generates clean Markdown checklist grouped by phase.
 */
export function exportRoadmapToMarkdown(category: RoadmapCategory): string {
  const lines: string[] = [`# ${category.name}`, ''];
  const hasPhases = category.tasks.some((t) => Boolean(t.phase?.trim()));

  if (!hasPhases) {
    for (const task of category.tasks) {
      lines.push(`- [${task.completed ? 'x' : ' '}] ${task.title}`);
    }
    return lines.join('\n');
  }

  const phaseMap = new Map<string, typeof category.tasks>();
  for (const task of category.tasks) {
    const key = task.phase?.trim() || 'General';
    if (!phaseMap.has(key)) phaseMap.set(key, []);
    phaseMap.get(key)!.push(task);
  }

  for (const [phase, tasks] of phaseMap.entries()) {
    lines.push(`## ${phase}`);
    for (const task of tasks) {
      lines.push(`- [${task.completed ? 'x' : ' '}] ${task.title}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}
