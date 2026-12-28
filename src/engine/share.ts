import type { CustomEquipmentDef, SceneSnapshot, SharedPayload } from '../types/scene';

const SHARE_HASH_PREFIX = '#share=';

export function bytesToBase64Url(bytes: Uint8Array): string {
  const chunkSize = 0x2000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    let chunk = '';
    for (let j = 0; j < slice.length; j++) {
      chunk += String.fromCharCode(slice[j]);
    }
    binary += chunk;
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const padded = normalized + pad;
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

async function gzipCompress(data: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream('gzip');
  const writer = cs.writable.getWriter();
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  await writer.write(copy);
  await writer.close();
  const buf = await new Response(cs.readable).arrayBuffer();
  return new Uint8Array(buf);
}

async function gzipDecompress(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream('gzip');
  const writer = ds.writable.getWriter();
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  await writer.write(copy);
  await writer.close();
  const buf = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Returns only the custom equipment definitions actually referenced by nodes in the scene
 * so shared URLs stay as compact as possible.
 */
export function collectUsedCustomEquipment(
  scene: SceneSnapshot,
  allCustom: CustomEquipmentDef[],
): CustomEquipmentDef[] {
  const usedIds = new Set<string>();
  for (const node of scene.nodes) {
    if (node.type.startsWith('custom:')) {
      usedIds.add(node.type.slice('custom:'.length));
    }
  }
  if (usedIds.size === 0) return [];
  return allCustom.filter((c) => usedIds.has(c.id));
}

export interface EncodedShareResult {
  token: string;
  compressed: boolean;
  rawByteLength: number;
  encodedLength: number;
}

/**
 * Compresses a LabSiHub setup using native CompressionStream('gzip') + base64url
 * so it can be shared directly via URL hash (`#share=...`) without a backend.
 */
export async function encodeSharePayload(
  payload: SharedPayload,
): Promise<EncodedShareResult> {
  const cleanPayload: SharedPayload = {
    v: 1,
    name: payload.name.trim() || 'LabSiHub',
    scene: {
      nodes: payload.scene.nodes,
      connections: payload.scene.connections,
      annotations: payload.scene.annotations,
    },
    ...(payload.customEquipment && payload.customEquipment.length > 0
      ? { customEquipment: payload.customEquipment }
      : {}),
  };

  const rawBytes = new TextEncoder().encode(JSON.stringify(cleanPayload));

  if (typeof CompressionStream !== 'undefined') {
    const gzBytes = await gzipCompress(rawBytes);
    const token = `gz.${bytesToBase64Url(gzBytes)}`;
    return {
      token,
      compressed: true,
      rawByteLength: rawBytes.byteLength,
      encodedLength: token.length,
    };
  }

  const token = `raw.${bytesToBase64Url(rawBytes)}`;
  return {
    token,
    compressed: false,
    rawByteLength: rawBytes.byteLength,
    encodedLength: token.length,
  };
}

/**
 * Decodes a `#share=...` token (with `gz.` or `raw.` prefix) back into a validated SharedPayload.
 */
export async function decodeSharePayload(token: string): Promise<SharedPayload> {
  const trimmed = token.trim();
  if (!trimmed) {
    throw new Error('El enlace compartido está vacío.');
  }

  let jsonBytes: Uint8Array;
  if (trimmed.startsWith('gz.')) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Este navegador no soporta DecompressionStream para abrir enlaces comprimidos.');
    }
    const gzBytes = base64UrlToBytes(trimmed.slice(3));
    jsonBytes = await gzipDecompress(gzBytes);
  } else if (trimmed.startsWith('raw.')) {
    jsonBytes = base64UrlToBytes(trimmed.slice(4));
  } else {
    // Backward-tolerant fallback assuming raw base64url
    jsonBytes = base64UrlToBytes(trimmed);
  }

  const text = new TextDecoder().decode(jsonBytes);
  const parsed = JSON.parse(text) as Partial<SharedPayload>;
  if (parsed.v !== 1 || !parsed.scene || !Array.isArray(parsed.scene.nodes)) {
    throw new Error('El enlace compartido no contiene un montaje válido de LabSiHub.');
  }

  return {
    v: 1,
    name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : 'Montaje compartido',
    scene: {
      nodes: Array.isArray(parsed.scene.nodes) ? parsed.scene.nodes : [],
      connections: Array.isArray(parsed.scene.connections) ? parsed.scene.connections : [],
      annotations: Array.isArray(parsed.scene.annotations) ? parsed.scene.annotations : [],
    },
    customEquipment: Array.isArray(parsed.customEquipment) ? parsed.customEquipment : [],
  };
}

export function buildShareUrl(baseHref: string, token: string): string {
  const hashIdx = baseHref.indexOf('#');
  const cleanBase = hashIdx >= 0 ? baseHref.slice(0, hashIdx) : baseHref;
  return `${cleanBase}${SHARE_HASH_PREFIX}${token}`;
}

export function extractShareTokenFromHash(hash: string): string | null {
  if (!hash || !hash.startsWith(SHARE_HASH_PREFIX)) return null;
  const token = hash.slice(SHARE_HASH_PREFIX.length).trim();
  return token.length > 0 ? token : null;
}
