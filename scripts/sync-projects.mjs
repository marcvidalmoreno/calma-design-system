// `npm run sync`: brings the released design-system.css to every project that keeps its own copy.
// The pre-push hook (scripts/hooks/pre-push) runs it when master is pushed, so nobody copies the file by hand.
//
// The project list lives outside this repo: ~/Claude/pages/calma/projects.json (or the path in CALMA_PROJECTS):
//   [{ "name": "my-project", "repo": "Projects/my-project", "file": "css/design-system.css", "branch": "main", "auto": true }]
//   repo: relative to the home folder, or absolute. auto false: only report that the copy is old.
//
// A copy is replaced only when it is safe: the project is on its branch, the file has no uncommitted change, and its
// content is exactly a Calma version from this repo's history (so a hand-edited copy is never overwritten).
// Only that one file is committed. It is pushed when the project had nothing else waiting to be pushed.
//
// Usage: node scripts/sync-projects.mjs [--check] [--ref <commit>]   (--check: report only; default ref: master)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const check = args.includes('--check');
const ref = args.includes('--ref') ? args[args.indexOf('--ref') + 1] : 'master';
const listPath = process.env.CALMA_PROJECTS ?? join(homedir(), 'Claude', 'pages', 'calma', 'projects.json');

// Inside a hook git sets GIT_DIR and friends for this repo; they would point the other repos' commands here.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
env.GIT_TERMINAL_PROMPT = '0';
const run = (cwd, ...a) => execFileSync('git', a, { cwd, env, maxBuffer: 1 << 26, timeout: 60_000, stdio: ['ignore', 'pipe', 'pipe'] });
const git = (cwd, ...a) => run(cwd, ...a).toString().trim();
const tryGit = (cwd, ...a) => { try { return git(cwd, ...a); } catch { return null; } };

if (!existsSync(listPath)) { console.log(`sync: no project list at ${listPath}, nothing to do`); process.exit(0); }

const source = 'public/design-system.css';
const released = git(root, 'rev-parse', `${ref}:${source}`);
const version = git(root, 'rev-parse', '--short', ref);
const css = run(root, 'cat-file', 'blob', released);
const known = new Set(git(root, 'log', '--all', '--raw', '--no-abbrev', '--format=', '--', source).split('\n').map((l) => l.split(/\s+/)[3]));

function sync({ name, repo, file, branch = 'main', auto = false }) {
	const dir = isAbsolute(repo) ? repo : join(homedir(), repo);
	if (!existsSync(join(dir, file))) return 'SKIPPED – file not found';
	const current = tryGit(dir, 'rev-parse', `HEAD:${file}`);
	if (!current) return 'SKIPPED – the file is not committed there';
	if (current === released) return `up to date (${version})`;
	if (git(dir, 'status', '--porcelain', '--', file)) return 'OLD, SKIPPED – the file has uncommitted changes';
	if (!known.has(current)) return 'OLD, SKIPPED – the copy was edited by hand, it matches no Calma version';
	if (!auto) return 'OLD – automatic update is off for this project';
	const on = git(dir, 'branch', '--show-current');
	if (on !== branch) return `OLD, SKIPPED – the project is on "${on}", not "${branch}"`;
	if (check) return `OLD – would update to ${version}`;

	tryGit(dir, 'fetch', '--quiet', 'origin', branch);
	const upstream = tryGit(dir, 'rev-parse', `origin/${branch}`);
	const inStep = upstream === git(dir, 'rev-parse', 'HEAD');
	writeFileSync(join(dir, file), css);
	git(dir, 'commit', '--quiet', '-m', `Calma updated to ${version} (design-system.css)`, '--', file);
	const commit = git(dir, 'rev-parse', '--short', 'HEAD');
	if (!inStep) return `updated to ${version}, commit ${commit}, NOT PUSHED – ${branch} and origin/${branch} differ`;
	if (tryGit(dir, 'push', '--quiet', 'origin', branch) === null) return `updated to ${version}, commit ${commit}, PUSH FAILED`;
	return `updated to ${version}, commit ${commit}, pushed`;
}

for (const p of JSON.parse(readFileSync(listPath, 'utf8'))) {
	let result;
	try { result = sync(p); } catch (e) { result = `FAILED – ${String(e.stderr || e.message).trim().split('\n')[0]}`; }
	console.log(`sync: ${p.name}: ${result}`);
}
