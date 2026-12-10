"""Política de ramas de los pull requests.

feat/*, fix/* -> dev        release/X.Y.Z -> main        solo ramas de este repositorio.

La procedencia se comprueba con el grafo de commits. Git no registra desde qué rama se creó otra.
Solo se garantiza que la rama comparte como base un commit de la línea principal de dev y, hacia dev,
que no arrastra commits que solo existen en main. No distingue, por ejemplo, una release cortada de
main o una rama creada desde otra todavía sin integrar.
"""

import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

VERSION = r'(0|[1-9][0-9]*)'
SYNC = re.compile(r'fix/sync-main-([0-9a-f]{12})')


def allowed(base: str, head: str) -> bool:
    if base == 'dev':
        return re.fullmatch(r'(feat|fix)/[a-z0-9][a-z0-9./-]*', head) is not None
    if base == 'main':
        return re.fullmatch(rf'release/{VERSION}\.{VERSION}\.{VERSION}', head) is not None
    return False


def git(*args: str, cwd=None) -> str:
    return subprocess.run(
        ['git', *args], cwd=cwd, check=True, capture_output=True, text=True
    ).stdout.strip()


def commits(*args: str, cwd=None) -> set[str]:
    return set(git('rev-list', *args, cwd=cwd).split())


def provenance(base: str, head: str, sha: str, cwd=None, remote='origin/') -> str | None:
    dev, main = f'{remote}dev', f'{remote}main'
    sync = SYNC.fullmatch(head) if base == 'dev' else None
    if sync:
        # Sincronización main -> dev: el nombre declara un commit de main pendiente en dev, la
        # rama lo contiene y encima solo admite merges (Update branch o resolución de conflictos).
        pending = commits('--first-parent', main, f'^{dev}', cwd=cwd)
        declared = [commit for commit in pending if commit.startswith(sync.group(1))]
        if not declared or declared[0] not in commits(sha, cwd=cwd):
            return f'{head} no contiene el commit pendiente de main que declara su nombre.'
        if commits('--no-merges', sha, f'^{main}', f'^{dev}', cwd=cwd):
            return f'{head} agrega commits propios: la sincronización solo admite merges.'
        return None

    # merge-base sale con 1 si no hay historia común.
    bases = subprocess.run(
        ['git', 'merge-base', '--all', sha, dev], cwd=cwd, capture_output=True, text=True
    ).stdout.split()
    if not set(bases) & commits('--first-parent', dev, cwd=cwd):
        return f'{head} no parte de la línea principal de dev.'
    if base == 'dev' and commits(main, f'^{dev}', cwd=cwd) & commits(sha, f'^{dev}', cwd=cwd):
        return f'{head} incluye commits de main: la sincronización usa fix/sync-main-<sha>.'
    return None


def evaluate(pr: dict) -> str | None:
    base, head = pr['base']['ref'], pr['head']['ref']
    source = (pr['head'].get('repo') or {}).get('full_name')
    if source != pr['base']['repo']['full_name']:
        return f'La rama de origen pertenece a otro repositorio ({source}): no se aceptan forks.'
    if not allowed(base, head):
        return f'Flujo inválido: {head} -> {base}. Usar feat|fix -> dev o release/X.Y.Z -> main.'
    return None


def self_test() -> None:
    for base, head, expected in [
        ('dev', 'feat/initial-frontend', True),
        ('dev', 'fix/api-contract', True),
        ('dev', 'fix/sync-main-0123456789ab', True),
        ('main', 'release/1.0.0', True),
        ('main', 'release/0.1.0', True),
        ('main', 'dev', False),
        ('main', 'feat/initial-frontend', False),
        ('main', 'fix/api-contract', False),
        ('main', 'release/01.0.0', False),
        ('main', 'release/1.0', False),
        ('main', 'release/v1.0.0', False),
        ('main', 'arbitrary', False),
        ('dev', 'release/1.0.0', False),
        ('dev', 'main', False),
        ('dev', 'codex/initial-frontend', False),
        ('dev', 'hotfix/x', False),
        ('dev', 'arbitrary', False),
        ('dev', 'feat/', False),
        ('other', 'feat/example', False),
    ]:
        assert allowed(base, head) == expected, (base, head)

    own = {'full_name': 'owner/repo'}
    for source, accepted in [(own, True), ({'full_name': 'fork/repo'}, False), (None, False)]:
        pr = {'base': {'ref': 'dev', 'repo': own}, 'head': {'ref': 'feat/x', 'repo': source}}
        assert (evaluate(pr) is None) == accepted, source

    with tempfile.TemporaryDirectory() as repo:
        def run(*args):
            return git(
                '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false',
                '-c', 'core.hooksPath=/dev/null', *args, cwd=repo,
            )

        def commit(message):
            run('commit', '--allow-empty', '-qm', message)
            return run('rev-parse', 'HEAD')

        def check(base, head, sha):
            return provenance(base, head, sha, cwd=repo, remote='')

        run('init', '-q', '-b', 'dev')
        commit('base')
        run('branch', 'main')
        run('switch', '-qc', 'feat/a')
        feature = commit('a')
        assert check('dev', 'feat/a', feature) is None

        run('switch', '-q', 'dev')
        run('merge', '-q', '--no-ff', '-m', 'merge a', 'feat/a')
        run('switch', '-qc', 'feat/from-merged', feature)
        assert check('dev', 'feat/from-merged', commit('late')) is not None

        run('switch', '-qc', 'release/1.0.0', 'dev')
        release = commit('release')
        assert check('main', 'release/1.0.0', release) is None
        run('switch', '-q', 'main')
        run('merge', '-q', '--no-ff', '-m', 'publish', 'release/1.0.0')
        published = run('rev-parse', 'HEAD')

        run('switch', '-qc', 'feat/from-main')
        assert check('dev', 'feat/from-main', commit('from main')) is not None
        assert check('dev', f'fix/sync-main-{published[:12]}', published) is None
        assert check('dev', 'fix/sync-main-000000000000', published) is not None
        shared = run('rev-parse', 'dev~1')
        assert check('dev', f'fix/sync-main-{shared[:12]}', published) is not None
        run('switch', '-qc', 'sync-extra', published)
        assert check('dev', f'fix/sync-main-{published[:12]}', commit('extra')) is not None
        run('switch', '-qc', 'sync-updated', published)
        run('merge', '-q', '--no-ff', '-m', 'update branch', 'feat/from-merged')
        assert check('dev', f'fix/sync-main-{published[:12]}', run('rev-parse', 'HEAD')) is not None
        run('switch', '-q', 'dev')
        run('commit', '--allow-empty', '-qm', 'dev advances')
        run('switch', '-qc', 'sync-behind', published)
        run('merge', '-q', '--no-ff', '-m', 'update branch', 'dev')
        assert check('dev', f'fix/sync-main-{published[:12]}', run('rev-parse', 'HEAD')) is None

        run('switch', '-q', '--orphan', 'feat/orphan')
        assert check('dev', 'feat/orphan', commit('orphan')) is not None

    print('Branch policy checks passed.')


if __name__ == '__main__':
    if '--self-test' in sys.argv:
        self_test()
    else:
        pr = json.loads(Path(os.environ['GITHUB_EVENT_PATH']).read_text())['pull_request']
        error = evaluate(pr) or provenance(pr['base']['ref'], pr['head']['ref'], pr['head']['sha'])
        if error:
            sys.exit(error)
        print(f"Flujo válido: {pr['head']['ref']} -> {pr['base']['ref']}")
