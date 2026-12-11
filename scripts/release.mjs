// Reglas de versionado y publicación. Sin dependencias: lo usan CI y el workflow de release.
//   node scripts/release.mjs check release/X.Y.Z   coherencia de una rama de release
//   node scripts/release.mjs notes X.Y.Z           notas de Docs/releases/vX.Y.Z.es.md
//   node scripts/release.mjs plan                  qué publicar (VERSION, SHA, TAG_SHA, RELEASE, TAGS)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const VERSION = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const INITIAL = '0.0.0';

const compare = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

const latestOf = (tags) =>
  tags
    .map((tag) => tag.replace(/^v/, ''))
    .filter((tag) => VERSION.test(tag))
    .sort(compare)
    .at(-1);

export const notesPaths = (version) => [
  `Docs/releases/v${version}.es.md`,
  `Docs/releases/v${version}.md`,
];

const readNotes = (path) => (existsSync(path) ? readFileSync(path, 'utf8').trim() : '');

export function checkRelease({ branch, pkg, lock, notes, tags, mainVersion }) {
  const version = branch.replace(/^release\//, '');
  if (!branch.startsWith('release/') || !VERSION.test(version)) {
    return [`La rama ${branch} no tiene la forma release/X.Y.Z.`];
  }
  const errors = [];
  if (version === INITIAL) errors.push(`${INITIAL} es la versión inicial y no se publica.`);
  if (pkg.version !== version) errors.push(`package.json tiene ${pkg.version}, no ${version}.`);
  if (lock.version !== version || lock.packages?.['']?.version !== version) {
    errors.push(`package-lock.json no coincide con ${version}.`);
  }
  for (const path of notesPaths(version)) {
    if (!notes(path)) errors.push(`Falta ${path} con las notas de la release.`);
  }
  const latest = latestOf(tags);
  if (latest && compare(version, latest) <= 0) {
    errors.push(`${version} no es posterior a la última publicada (v${latest}).`);
  }
  if (![INITIAL, version].includes(mainVersion) && !tags.includes(`v${mainVersion}`)) {
    errors.push(`main tiene ${mainVersion} sin publicar: completar esa release antes de otra.`);
  }
  return errors;
}

// release: '' (no existe), 'draft' o 'published'. tagSha: '' si el tag no existe.
/** @param {{ version: string, sha: string, tagSha: string, release: string, tags?: string[] }} state */
export function planRelease({ version, sha, tagSha, release, tags = [] }) {
  const tag = `v${version}`;
  if (version === INITIAL) return { action: 'skip', reason: `${INITIAL} no se publica.` };
  if (!VERSION.test(version)) return { action: 'fail', reason: `Versión inválida: ${version}.` };
  if (tagSha && tagSha !== sha) {
    return { action: 'fail', reason: `El tag ${tag} apunta a ${tagSha}, no a ${sha}.` };
  }
  if (release === 'draft') {
    return { action: 'fail', reason: `Hay un borrador de ${tag}: revisarlo a mano.` };
  }
  if (release === 'published') {
    return tagSha
      ? { action: 'skip', reason: `La release ${tag} ya está publicada.` }
      : { action: 'fail', reason: `La release ${tag} existe sin su tag.` };
  }
  const latest = latestOf(tags);
  if (!tagSha && latest && compare(version, latest) < 0) {
    return { action: 'fail', reason: `${tag} es anterior a la publicada v${latest}.` };
  }
  return { action: 'create', reason: `Publicar ${tag} sobre ${sha}.` };
}

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

// Mientras main no tenga release.yml, su versión es anterior a la automatización y no se exige tag.
function publishedMainVersion() {
  const show = (path) =>
    execFileSync('git', ['show', `origin/main:${path}`], { encoding: 'utf8', stdio: 'pipe' });
  try {
    show('.github/workflows/release.yml');
  } catch {
    return INITIAL;
  }
  return JSON.parse(show('package.json')).version;
}

function main([command, argument]) {
  if (command === 'check') {
    const tags = execFileSync('git', ['tag', '--list', 'v*'], { encoding: 'utf8' }).split('\n');
    const errors = checkRelease({
      branch: argument ?? '',
      pkg: readJson('package.json'),
      lock: readJson('package-lock.json'),
      notes: readNotes,
      tags: tags.filter(Boolean),
      mainVersion: publishedMainVersion(),
    });
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(`Release coherente: ${argument}`);
  } else if (command === 'notes') {
    const [path] = notesPaths(argument);
    const notes = readNotes(path);
    if (!notes) throw new Error(`Falta ${path}.`);
    console.log(notes);
  } else if (command === 'plan') {
    const { VERSION: version, SHA: sha, TAG_SHA: tagSha = '', RELEASE: release = '' } = process.env;
    const tags = (process.env.TAGS ?? '').split('\n').filter(Boolean);
    const { action, reason } = planRelease({ version, sha, tagSha, release, tags });
    console.error(reason);
    if (action === 'fail') process.exit(1);
    console.log(action);
  } else {
    throw new Error('Uso: release.mjs check <rama> | notes <versión> | plan');
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
