import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { createContentPipelineFixture } from './testing/content-pipeline-fixture';

// Cabeceras mínimas: el pipeline solo lee ancho y alto, no decodifica la imagen.
function png(width: number, height: number) {
  const bytes = Buffer.alloc(33);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(bytes);
  bytes.writeUInt32BE(13, 8);
  bytes.write('IHDR', 12, 'latin1');
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}

function webp(width: number, height: number) {
  const bytes = Buffer.alloc(30);
  bytes.write('RIFF', 0, 'latin1');
  bytes.write('WEBP', 8, 'latin1');
  bytes.write('VP8X', 12, 'latin1');
  bytes.writeUIntLE(width - 1, 24, 3);
  bytes.writeUIntLE(height - 1, 27, 3);
  return bytes;
}

function jpeg(width: number, height: number) {
  const bytes = Buffer.alloc(20);
  bytes.set([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x11, 0x08]);
  bytes.writeUInt16BE(height, 7);
  bytes.writeUInt16BE(width, 9);
  return bytes;
}

describe('build-content · vista previa local de borradores y programados', () => {
  let fixture: ReturnType<typeof createContentPipelineFixture>;
  const read = (path: string) => readFileSync(join(fixture.root, path), 'utf8');
  const run = (...args: string[]) =>
    execFileSync('node', args, { cwd: fixture.root, stdio: 'pipe', encoding: 'utf8' });
  // Fija el día de publicación para que el resultado no dependa de la fecha en que corre la prueba.
  const buildAt = (mode: 'production' | 'preview') =>
    run(
      '--input-type=module',
      '-e',
      `import { runBuildContent } from './scripts/build-content.mjs'; await runBuildContent(new Date('2026-10-10T12:00:00Z'), { mode: '${mode}' });`,
    );
  const writePost = (slug: string, date: string, draft: boolean, body = 'Contenido') => {
    const folder = join(fixture.root, 'content', 'posts', slug);
    mkdirSync(folder, { recursive: true });
    writeFileSync(
      join(folder, 'index.md'),
      `---\ntitle: ${slug}\nslug: ${slug}\nexcerpt: Resumen ${slug}\ndate: '${date}'\ntags: [astro]\ncoverImage: ./portada.webp\ndraft: ${draft}\n---\n${body}\n`,
    );
    writeFileSync(join(folder, 'portada.webp'), webp(1600, 900));
    return folder;
  };

  beforeEach(() => {
    fixture = createContentPipelineFixture();
    rmPosts();
    const published = writePost('spec-publicado', '2026-10-01', false, '![Captura](./captura.png)');
    writeFileSync(join(published, 'captura.png'), png(1200, 800));
    const scheduled = writePost(
      'spec-programado',
      '2026-10-20',
      false,
      '[![Escritorio](./escritorio.jpg)](./escritorio.jpg)\n\n![Móvil](./movil.webp)',
    );
    writeFileSync(join(scheduled, 'escritorio.jpg'), jpeg(1440, 900));
    writeFileSync(join(scheduled, 'movil.webp'), webp(390, 844));
    writePost('spec-borrador', '2026-09-01', true);
  });
  afterEach(() => fixture.dispose());

  function rmPosts() {
    // Solo quedan los artículos de la prueba: así los conteos no dependen del calendario real.
    for (const folder of readdirSync(join(fixture.root, 'content', 'posts'))) {
      if (folder !== '.gitkeep') {
        execFileSync('rm', ['-rf', join(fixture.root, 'content', 'posts', folder)]);
      }
    }
  }

  it('la vista previa muestra todo en listado y detalle, marcado, sin tocar el descubrimiento', () => {
    buildAt('preview');

    const index = JSON.parse(read('src/assets/blog/posts.json')) as {
      slug: string;
      editorialStatus?: string;
    }[];
    expect(index.map(({ slug, editorialStatus }) => [slug, editorialStatus ?? null])).toEqual([
      ['spec-programado', 'scheduled'],
      ['spec-publicado', null],
      ['spec-borrador', 'draft'],
    ]);
    for (const slug of ['spec-programado', 'spec-borrador']) {
      expect(existsSync(join(fixture.root, `src/assets/blog/posts/${slug}.json`))).toBe(true);
    }
    for (const artifact of [
      'public/rss.xml',
      'public/sitemap-blog.xml',
      '.generated/chat/knowledge.json',
    ]) {
      expect(read(artifact)).toContain('spec-publicado');
      expect(read(artifact)).not.toContain('spec-programado');
      expect(read(artifact)).not.toContain('spec-borrador');
    }
    expect(JSON.parse(read('.generated/content-mode.json'))).toEqual({ mode: 'preview' });
  });

  it('publica las imágenes propias con hash, dimensiones y rutas reescritas', () => {
    buildAt('preview');

    const detail = JSON.parse(read('src/assets/blog/posts/spec-programado.json')) as {
      contentHtml: string;
      coverImage: string;
    };
    const images = detail.contentHtml.match(/<img [^>]+>/g) ?? [];
    expect(images).toHaveLength(2);
    expect(images[0]).toMatch(
      /src="\/blog-media\/spec-programado\/escritorio\.[a-f0-9]{12}\.jpg" width="1440" height="900" alt="Escritorio"/,
    );
    expect(images[1]).toMatch(/width="390" height="844"/);
    expect(detail.contentHtml).toMatch(
      /href="\/blog-media\/spec-programado\/escritorio\.[a-f0-9]{12}\.jpg"/,
    );
    expect(detail.contentHtml).not.toContain('./');
    expect(detail.coverImage).toMatch(
      /^\/blog-media\/spec-programado\/portada\.[a-f0-9]{12}\.webp$/,
    );
    for (const source of [...detail.contentHtml.matchAll(/src="([^"]+)"/g)].map(
      (match) => match[1],
    )) {
      expect(existsSync(join(fixture.root, 'public', source))).toBe(true);
    }
  });

  it('producción excluye borradores y programados de todo artifact, también después de la vista previa', () => {
    buildAt('preview');
    expect(() => run('./scripts/assert-production-content.mjs')).toThrow(
      /not ready for production/,
    );
    expect(() => run('./scripts/build-release-manifest.mjs')).toThrow(/not ready for production/);

    buildAt('production');

    const index = read('src/assets/blog/posts.json');
    expect(index).toContain('spec-publicado');
    expect(index).not.toContain('editorialStatus');
    expect(readdirSync(join(fixture.root, 'src/assets/blog/posts'))).toEqual([
      'spec-publicado.json',
    ]);
    expect(readdirSync(join(fixture.root, 'public/blog-media'))).toEqual(['spec-publicado']);
    expect(JSON.parse(read('.generated/content-mode.json'))).toEqual({ mode: 'production' });
    run('./scripts/assert-production-content.mjs');
    run('./scripts/build-release-manifest.mjs');
    const manifest = read('.generated/release-manifest.json');
    expect(manifest).toContain('spec-publicado');
    expect(manifest).not.toContain('spec-programado');
    expect(manifest).not.toContain('spec-borrador');
  });

  it('el comando sin opciones genera producción y rechaza opciones desconocidas', () => {
    run('./scripts/build-content.mjs');
    expect(read('src/assets/blog/posts.json')).not.toContain('editorialStatus');
    expect(JSON.parse(read('.generated/content-mode.json'))).toEqual({ mode: 'production' });

    expect(() => run('./scripts/build-content.mjs', '--previa')).toThrow(
      /Unknown build-content option/,
    );
    run('./scripts/build-content.mjs', '--preview');
    expect(read('src/assets/blog/posts.json')).toContain('editorialStatus');
  });

  it('el guardián detecta restos aunque falte la marca de modo', () => {
    buildAt('preview');
    execFileSync('rm', [join(fixture.root, '.generated/content-mode.json')]);

    expect(() => run('./scripts/assert-production-content.mjs')).toThrow(
      /spec-programado as scheduled.*spec-borrador as draft/s,
    );
  });

  it('rechaza imágenes faltantes o fuera de la carpeta del artículo', () => {
    const folder = join(fixture.root, 'content', 'posts', 'spec-publicado');
    writeFileSync(
      join(folder, 'index.md'),
      read('content/posts/spec-publicado/index.md').replace('./captura.png', './falta.png'),
    );
    expect(() => buildAt('production')).toThrow(/Missing post image "\.\/falta\.png"/);

    writeFileSync(
      join(folder, 'index.md'),
      read('content/posts/spec-publicado/index.md').replace('./falta.png', './../otro/captura.png'),
    );
    expect(() => buildAt('production')).toThrow(/Invalid post image/);
  });
});
