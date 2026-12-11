import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

const mediaExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp']);

// Copia las imágenes propias de cada artículo incluido y devuelve sus rutas públicas.
// La carpeta se vacía en cada corrida: lo que no pertenece a un artículo incluido desaparece.
export async function createPostMediaPublisher(rootDir) {
  const outputDir = path.join(rootDir, 'public', 'blog-media');
  await fs.rm(outputDir, { recursive: true, force: true });
  const sizes = new Map();

  async function publish(slug, postFolder, reference, label) {
    const source = path.resolve(postFolder, reference);
    const extension = path.extname(source).toLowerCase();
    if (path.dirname(source) !== postFolder || !mediaExtensions.has(extension)) {
      throw new Error(`Invalid post image "${reference}" in ${label}`);
    }
    const bytes = await fs.readFile(source).catch((error) => {
      if (error.code === 'ENOENT') throw new Error(`Missing post image "${reference}" in ${label}`);
      throw error;
    });
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    const filename = `${path.basename(source, extension)}.${hash}${extension}`;
    await fs.mkdir(path.join(outputDir, slug), { recursive: true });
    await fs.writeFile(path.join(outputDir, slug, filename), bytes);
    const publicPath = `/blog-media/${slug}/${filename}`;
    const size = readImageSize(bytes);
    if (size) sizes.set(publicPath, size);
    return publicPath;
  }

  return {
    sizes,
    isLocalReference: (value) => typeof value === 'string' && /^\.\//.test(value.trim()),
    async rewriteHtml(slug, postFolder, html, label) {
      const replacements = new Map();
      for (const match of html.matchAll(/\s(?:src|href)="(\.\/[^"]+)"/g)) {
        if (!replacements.has(match[1])) {
          replacements.set(match[1], await publish(slug, postFolder, match[1], label));
        }
      }
      return html.replace(
        /(\s(?:src|href)=")(\.\/[^"]+)"/g,
        (_, prefix, reference) => `${prefix}${replacements.get(reference)}"`,
      );
    },
    publish,
  };
}

// Lee ancho y alto de la cabecera de PNG, JPEG o WebP sin dependencias.
export function readImageSize(bytes) {
  if (bytes.length >= 24 && bytes.toString('latin1', 12, 16) === 'IHDR') {
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (
    bytes.length >= 30 &&
    bytes.toString('latin1', 0, 4) === 'RIFF' &&
    bytes.toString('latin1', 8, 12) === 'WEBP'
  ) {
    const chunk = bytes.toString('latin1', 12, 16);
    if (chunk === 'VP8X') {
      return { width: 1 + bytes.readUIntLE(24, 3), height: 1 + bytes.readUIntLE(27, 3) };
    }
    if (chunk === 'VP8L') {
      const bits = bytes.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
    }
    if (chunk === 'VP8 ') {
      return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff };
    }
  }
  if (bytes.length >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < bytes.length) {
      if (bytes[offset] !== 0xff) return null;
      const marker = bytes[offset + 1];
      const length = bytes.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: bytes.readUInt16BE(offset + 7), height: bytes.readUInt16BE(offset + 5) };
      }
      offset += 2 + length;
    }
  }
  return null;
}
