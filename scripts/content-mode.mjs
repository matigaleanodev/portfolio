import fs from 'node:fs/promises';
import path from 'node:path';

// La vista previa local es la única forma de generar borradores y programados.
// Cada corrida de build-content deja escrito en qué modo generó los artifacts.
export const PRODUCTION_MODE = 'production';
export const PREVIEW_MODE = 'preview';

export function resolveContentMode(argv) {
  const flags = argv.filter((value) => value.startsWith('--'));
  const unknown = flags.filter((value) => value !== '--preview');
  if (unknown.length > 0) {
    throw new Error(`Unknown build-content option: ${unknown.join(', ')}`);
  }
  return flags.includes('--preview') ? PREVIEW_MODE : PRODUCTION_MODE;
}

export function contentModePath(rootDir) {
  return path.join(rootDir, '.generated', 'content-mode.json');
}

export async function writeContentMode(rootDir, mode) {
  const filePath = contentModePath(rootDir);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify({ mode }, null, 2)}\n`);
}

// Frena cualquier paso que publique o avise si los artifacts salieron de la vista previa.
export async function assertProductionContent(rootDir) {
  const problems = [];
  const marker = await readJson(contentModePath(rootDir));
  if (marker && marker.mode !== PRODUCTION_MODE) {
    problems.push(`the last build:content ran in "${marker.mode}" mode`);
  }

  const blogDir = path.join(rootDir, 'src', 'assets', 'blog');
  const index = (await readJson(path.join(blogDir, 'posts.json'))) ?? [];
  const slugs = new Set(index.map((post) => post.slug));
  for (const post of index) {
    if (post.editorialStatus)
      problems.push(`posts.json lists ${post.slug} as ${post.editorialStatus}`);
  }
  for (const filename of await readDirectory(path.join(blogDir, 'posts'))) {
    const detail = await readJson(path.join(blogDir, 'posts', filename));
    if (detail?.editorialStatus || !slugs.has(filename.replace(/\.json$/, ''))) {
      problems.push(`posts/${filename} is not a published post`);
    }
  }
  for (const folder of await readDirectory(path.join(rootDir, 'public', 'blog-media'))) {
    if (!slugs.has(folder))
      problems.push(`public/blog-media/${folder} belongs to an unpublished post`);
  }

  if (problems.length > 0) {
    throw new Error(
      `Content is not ready for production: ${problems.join('; ')}. Run "npm run build:content" first.`,
    );
  }
}

async function readJson(filePath) {
  try {
    return JSON.parse(await fs.readFile(filePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function readDirectory(directoryPath) {
  try {
    return await fs.readdir(directoryPath);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}
