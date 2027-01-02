// `npm run a11y`: automated accessibility and reflow check of the built docs site, the starter page, the plan hub and the 4 showcase pages.
// Runs axe-core (WCAG 2.0–2.2 A and AA rules) at four widths, in light and dark, and fails when a page
// scrolls sideways (WCAG 1.4.10 reflow). At 1280 and 375 it also opens the floating parts and checks them (overlay-states.mjs), and uses the plan hub (hub-states.mjs) and the session bar (bar-states.mjs). On an emulated phone and tablet it measures every control (touch-sizes.mjs). Needs `npm run build` first (it reads dist/).
// Browser: Playwright's own Chromium if installed (CI), else the Chrome on this computer.
// Usage: node scripts/a11y.mjs [--quick]   (--quick: one width, light only)
//        node scripts/a11y.mjs --widths 1920,1280 --schemes dark --pages /components/,/templates/   (a part of the run: pages whose address holds one of these)
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { checkOverlays } from './overlay-states.mjs';
import { checkCode } from './code-states.mjs';
import { checkHub } from './hub-states.mjs';
import { checkBar } from './bar-states.mjs';
import { checkTouch } from './touch-sizes.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
if (!existsSync(dist)) { console.error('a11y: dist/ missing – run npm run build first'); process.exit(2); }

const quick = process.argv.includes('--quick');
const part = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1].split(',') : null; };
const widths = part('--widths')?.map(Number) ?? (quick ? [1280] : [1920, 1280, 768, 375]);
const schemes = part('--schemes') ?? (quick ? ['light'] : ['light', 'dark']);
const pages = [
	'/', '/inventory/',
	...['colour', 'type', 'shape'].map((p) => `/foundations/${p}/`),
	...['button', 'field', 'card', 'disclosure', 'diff', 'code-block', 'table', 'tag', 'status-group', 'nav', 'tabs', 'layout', 'data', 'dialog', 'toast', 'menu', 'tooltip', 'plan-hub'].map((p) => `/components/${p}/`),
	'/rounds/charts/',
	'/rounds/overlays/',
	'/templates/starter.html', '/templates/plan-hub.html',
	...['index', 'study', 'participants', 'reports'].map((p) => `/templates/showcase/${p}.html`),
].filter((p) => !part('--pages') || part('--pages').some((x) => p.includes(x)));
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Tiny static server: /templates and /public from the repo (the starter links ../public/design-system.css), the rest from dist/.
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
	'.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon', '.webp': 'image/webp' };
const server = createServer(async (req, res) => {
	let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
	const base = /^\/(templates|public)\//.test(path) ? root : dist;
	let file = normalize(join(base, path));
	if (!file.startsWith(base)) { res.writeHead(403).end(); return; }
	try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); } catch { /* 404 below */ }
	let body;
	try { body = await readFile(file); } catch { res.writeHead(404).end('not found'); return; }
	res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

let browser;
try { browser = await chromium.launch(); }
catch { browser = await chromium.launch({ channel: 'chrome' }); }

// One browser context per width × theme, three at a time (more makes page loads time out).
const found = new Map(); // problem text → list of "page @width theme"
const add = (text, where) => found.set(text, [...(found.get(text) ?? []), where]);
const jobs = schemes.flatMap((scheme) => widths.map((width) => async () => {
	const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' });
	const page = await context.newPage();
	const scan = async (where) => {
		const result = await new AxeBuilder({ page }).withTags(tags).analyze();
		for (const v of result.violations) {
			const targets = v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ');
			add(`[${v.impact}] ${v.id} – ${v.help} (${targets})`, where);
		}
	};
	for (const path of pages) {
		const where = `${path} @${width} ${scheme}`;
		const res = await page.goto(origin + path, { waitUntil: 'load', timeout: 90_000 });
		if (!res || !res.ok()) { add(`HTTP ${res?.status()}`, where); continue; }
		await scan(where);
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
		if (overflow > 1) add('page scrolls sideways (WCAG 1.4.10)', `${where} +${overflow}px`);
	}
	if (width === 1280 || width === 375) {
		const where = (what) => `${what} @${width} ${scheme}`;
		await checkOverlays(page, origin, (text) => add(text, where('floating parts')), (what) => scan(where(what)));
		await checkCode(page, origin, (text) => add(text, where('diff and code block')), (what) => scan(where(what)));
		await checkHub(page, origin, (text) => add(text, where('plan hub')), (what) => scan(where(what)));
		await checkBar(page, origin, (text) => add(text, where('session bar')), (what) => scan(where(what)));
	}
	await context.close();
}));
let touched = 0;
if (!part('--pages') && widths.includes(375)) jobs.push(async () => {
	for (const width of [375, 768]) touched += await checkTouch(browser, origin, add, { width });
});
const queue = [...jobs];
await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await queue.shift()(); }));
await browser.close();
server.close();

const runs = pages.length * widths.length * schemes.length;
if (found.size) {
	console.error(`a11y: ${found.size} distinct problem(s) in ${runs} page runs`);
	for (const [text, where] of found) {
		console.error(`  - ${text}\n      on ${where.length} run(s): ${where.slice(0, 4).join(', ')}${where.length > 4 ? ', …' : ''}`);
	}
	process.exit(1);
}
console.log(`a11y: ok – ${runs} page runs (${pages.length} pages × ${widths.length} widths × ${schemes.length} themes), 0 violations, no sideways scroll; floating parts and the plan hub work as they should${touched ? `; ${touched} controls measured on touch, all 44px or more` : ''}`);
