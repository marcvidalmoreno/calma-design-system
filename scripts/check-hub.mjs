// Checks the content of a plan hub: what the page itself can't show. Run check-page.mjs too, for the look.
// Usage: node check-hub.mjs <hub.html> [more.html]
// Reports: content that does not parse, unknown or misspelled fields, ids missing or used twice, a suggested or decided option that
// does not exist, claims without a mark, a step that is not on the list, no session to go back to, and no session bar (hubs dated before
// 2027-01-03 do not need it). Exit code 1 if anything is found.
import { readFileSync, existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import vm from 'node:vm';

const FIELDS = ['id', 'round', 'title', 'about', 'link', 'steps', 'step', 'waiting', 'overview', 'evidence', 'decisions', 'live', 'lookBack', 'extra', 'record', 'links', 'forClaude'];
const BLOCKS = ['title', 'text', 'facts', 'claims', 'list', 'steps', 'table', 'note'];
const LISTS = ['overview', 'evidence', 'decisions', 'extra', 'record', 'links', 'steps'];
const twice = (ids) => [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
const BAR_SINCE = '2027-01-03'; // hubs with an older date in their name stay as they are
const SAMPLE = 'local_00000000-0000-0000-0000-000000000000'; // the template's

function checkHub(html, { template = false, folder = '', date = '' } = {}) {
	const out = [];
	const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).find((s) => s.includes('CALMA_HUB'));
	if (!code) return ['No window.CALMA_HUB in the page. Start from plan-hub.html.'];
	const box = { window: {} };
	try { vm.runInNewContext(code, box, { timeout: 1000 }); } catch (e) { return [`The content does not parse: ${e.message}`]; }
	const P = box.window.CALMA_HUB;
	if (!P || typeof P !== 'object') return ['window.CALMA_HUB is empty.'];
	const wrong = LISTS.filter((k) => P[k] !== undefined && !Array.isArray(P[k]));
	if (wrong.length) return [`Not a list: ${wrong.join(', ')}.`];
	const extra = (what, o, known) => { const k = Object.keys(o).filter((x) => !known.includes(x)); if (k.length) out.push(`${what}: unknown field ${k.join(', ')}. It will not show.`); };

	extra('The hub', P, FIELDS);
	for (const k of ['id', 'title', 'step']) if (!P[k]) out.push(`${k} is missing.`);
	const steps = P.steps?.length ? P.steps : ['Idea', 'Checked', 'Decisions', 'Build', 'Done'];
	if (P.step && !steps.includes(P.step)) out.push(`step "${P.step}" is not one of: ${steps.join(', ')}.`);
	const session = html.match(/<meta name="claude-session" content="([^"]*)"/)?.[1] ?? '';
	if (!/^local_[\w-]+$/.test(session) || (session === SAMPLE && !template)) out.push('No session to go back to: put CLAUDE_CODE_HOST_SESSION_ID in <meta name="claude-session">.');
	const loads = (name) => html.search(new RegExp(`<script[^>]+${name}\\.js`));
	if (loads('calma-hub') < 0) out.push('calma-hub.js is not loaded.');
	if (loads('calma-bar') < 0 ? !date || date >= BAR_SINCE : loads('calma-bar') > loads('calma-hub')) out.push('calma-bar.js is not loaded before calma-hub.js: copy both script lines from plan-hub.html.');

	const work = [];
	const { live, lookBack } = P;
	for (const [tab, all] of [['overview', P.overview], ['evidence', P.evidence], ['live', live?.sections]]) for (const s of all ?? []) {
		const name = `${tab}, "${s.title ?? 'no title'}"`;
		if (!s.title) out.push(`${tab}: a section has no title.`);
		extra(name, s, BLOCKS);
		for (const c of s.claims ?? []) {
			extra(`${name}, a claim`, c, ['sure', 'text', 'source']);
			if (!['verified', 'inferred', 'guessed'].includes(c.sure)) out.push(`${name}: mark "${c.text}" as verified, inferred or guessed.`);
			if (c.sure === 'verified' && !c.source) out.push(`${name}: "${c.text}" is verified, so say how in source.`);
		}
		for (const w of s.steps ?? []) { extra(`${name}, a step`, w, ['id', 'title', 'text', 'done']); work.push(w.id); }
		for (const f of s.facts ?? []) if (!Array.isArray(f) || f.length !== 2) out.push(`${name}: each fact is ['Label', 'Value'].`);
		for (const r of s.table?.rows ?? []) if (r.length !== s.table.cols?.length) out.push(`${name}: a table row has ${r.length} cells for ${s.table.cols?.length} columns.`);
	}
	if (work.some((id) => !id)) out.push('Every step in Overview or Evidence needs an id: comments are saved by it.');
	for (const id of twice(work.filter(Boolean))) out.push(`Step id used twice: ${id}.`);

	if (work.length && live?.sections?.some((s) => s.steps)) out.push('live: steps belong in overview.');
	const ID = /^[\w-]+$/, asks = (what, all, known, text) => {
		if (!Array.isArray(all)) { out.push(`${what}: questions is not a list.`); return; }
		for (const q of all) { extra(`${what}, a question`, q, known); if (!ID.test(q.id ?? '') || !q[text]) out.push(`${what}: each question needs an id (letters, digits, - and _) and ${text}.`); }
		for (const id of twice(all.map((q) => q.id).filter(Boolean))) out.push(`${what}: question id used twice: ${id}.`);
	};
	if (live) { extra('live', live, ['label', 'questions', 'sections', 'notes']); asks('live', live.questions ?? [], ['id', 'group', 'text'], 'text'); }
	if (lookBack) { extra('lookBack', lookBack, ['label', 'title', 'text', 'questions']); asks('lookBack', lookBack.questions ?? [], ['id', 'title', 'hint'], 'title'); if (!lookBack.questions?.length) out.push('lookBack has no questions, so its tab does not show.'); }
	for (const x of P.extra ?? []) {
		extra('extra', x, ['id', 'label', 'src', 'open']);
		if (!ID.test(x.id ?? '') || !x.label || !x.src) out.push(`extra "${x.label ?? x.id}": id, label and src are needed.`);
		else if (/^(javascript|data|claude|mailto):/i.test(x.src)) out.push(`extra "${x.label}": src must be a web address or a file.`);
		else if (!/^[a-z][\w+.-]*:/i.test(x.src) && folder && !existsSync(join(folder, x.src.split(/[?#]/)[0]))) out.push(`extra "${x.label}": ${x.src} is not there.`);
	}
	for (const id of twice((P.extra ?? []).map((x) => x.id).filter(Boolean))) out.push(`extra: id used twice: ${id}.`);

	const ids = (P.decisions ?? []).map((d) => d.id);
	for (const id of twice(ids.filter(Boolean))) out.push(`Decision id used twice: ${id}.`);
	for (const d of P.decisions ?? []) {
		const name = `Decision "${d.title ?? d.id}"`, options = (d.options ?? []).map((o) => o.id);
		extra(name, d, ['id', 'group', 'title', 'why', 'suggested', 'decided', 'note', 'options']);
		for (const o of d.options ?? []) extra(`${name}, an option`, o, ['id', 'label', 'text']);
		if (!/^[\w-]+$/.test(d.id ?? '')) out.push(`${name}: id is missing, or has other signs than letters, digits, - and _.`);
		if (!d.title) out.push(`${name}: title is missing.`);
		if (options.some((id) => !id) || twice(options).length) out.push(`${name}: every option needs its own id.`);
		if (d.suggested && !options.includes(d.suggested)) out.push(`${name}: suggested "${d.suggested}" is not an option.`);
		if (d.decided && options.length && !options.includes(d.decided)) out.push(`${name}: decided "${d.decided}" is not an option. If the answer was another one, add it as an option.`);
		if (!d.decided && options.length < 2) out.push(`${name}: an open decision needs at least two options.`);
		if (!d.decided && !d.suggested) out.push(`${name}: no suggested option.`);
	}
	for (const r of P.record ?? []) { extra('Record', r, ['when', 'text', 'next']); if (!r.when && !r.next) out.push(`Record: "${r.text}" has no date.`); }
	return out;
}

let bad = 0;
const files = process.argv.slice(2);
if (!files.length) { console.error('check-hub: give at least one hub page'); process.exit(2); }
for (const f of files) {
	const problems = checkHub(readFileSync(f, 'utf8'), { template: /(^|[\\/])templates[\\/]plan-hub\.html$/.test(f), folder: dirname(f), date: /^\d{4}-\d{2}-\d{2}(?=-)/.exec(basename(f))?.[0] });
	if (problems.length) { bad++; console.log(`${f}\n${problems.map((p) => '  - ' + p).join('\n')}`); } else console.log(`${f}: ok`);
}
process.exit(bad ? 1 : 0);
