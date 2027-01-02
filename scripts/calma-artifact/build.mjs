import { readFileSync as R, writeFileSync as W, mkdirSync as M, copyFileSync as C, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
const here = fileURLToPath(new URL('./', import.meta.url)).replaceAll('\\', '/');
const repo = fileURLToPath(new URL('../../', import.meta.url)).replaceAll('\\', '/');
const git = c => execSync('git ' + c, { cwd: repo }).toString().trim();
// A worktree branch that holds nothing new counts as master.
const branch = git('branch -r --contains HEAD').includes('origin/master') ? 'master' : git('rev-parse --abbrev-ref HEAD');
const ref = `${branch}@${git('rev-parse --short HEAD')}`;
const postcss = createRequire(repo + 'package.json')('postcss');
const out = here + 'out/project/';
rmSync(here + 'out', { recursive: true, force: true });
const put = (p, s) => { M(dirname(out + p), { recursive: true }); W(out + p, s); };
const css = R(repo + 'public/design-system.css', 'utf8').replaceAll('\r\n', '\n');
// 1. stylesheet: only the four font paths change
const bundle = css.replaceAll("url('fonts/", "url('../fonts/").replace('(fonts/ must sit next to this file)', '(fonts/ must sit one level above this file)');
put('components/bundle.css', bundle);
put('templates/calma-charts.js', R(repo + 'public/calma-charts.js', 'utf8').replaceAll('\r\n', '\n'));
const overlays = R(repo + 'public/calma-overlays.js', 'utf8').replaceAll('\r\n', '\n');
put('templates/calma-overlays.js', overlays);
const hub = R(repo + 'public/calma-hub.js', 'utf8').replaceAll('\r\n', '\n');
put('templates/calma-hub.js', hub);
put('templates/calma-bar.js', R(repo + 'public/calma-bar.js', 'utf8').replaceAll('\r\n', '\n'));
const hubPage = R(repo + 'templates/plan-hub.html', 'utf8').replaceAll('\r\n', '\n');
put('templates/plan-hub.html', hubPage.replace('../public/design-system.css', '../components/bundle.css').replace('../public/calma-bar.js', 'calma-bar.js').replace('../public/calma-hub.js', 'calma-hub.js'));
// The preview of the plan hub shows the template's made-up plan.
const hubData = /<script>\s*(\/\/ Everything the page shows[\s\S]*?)<\/script>/.exec(hubPage)[1];
// 2. tokens, parsed from the CSS
const root = postcss.parse(css);
const light = {}, dark = {}, measures = {}, fonts = [];
root.walkAtRules('font-face', r => { const d = {}; r.walkDecls(x => d[x.prop] = x.value); fonts.push(d); });
root.walkRules(r => {
  // Reduced-motion and touch overrides are not the token's value: the usage note says what they change.
  const override = /reduced-motion|pointer: coarse/.test(r.parent.params ?? '');
  if (r.selector === ':root' && !override) r.walkDecls(/^--ds-/, d => light[d.prop.slice(2)] = d.value);
  if (r.selector === ":root[data-theme='dark']") r.walkDecls(/^--ds-/, d => dark[d.prop.slice(2)] = d.value);
  if (r.selector === '.ds') r.walkDecls(/^--ds-measure/, d => measures[d.prop.slice(2)] = d.value);
});
const alias = v => { const m = /^var\(--([\w-]+)\)$/.exec(v); return m ? `{${m[1]}}` : v; };
const usage = JSON.parse(R(here + 'src/usage.json', 'utf8'));
const used = new Set();
const note = n => { if (!usage[n]) throw Error('no usage: ' + n); used.add(n); return usage[n]; };
const ramp = /^ds-(neutral|accent|green|amber|red)-\d+$/;
const rampNote = n => {
  const roles = [];
  for (const [set, name] of [[light, 'light'], [dark, 'dark']]) for (const [k, v] of Object.entries(set)) if (v === `var(--${n})`) roles.push(`${k} (${name})`);
  return roles.length ? `Raw ramp step, never used directly in a design. Behind ${roles.join(', ')}.` : 'Raw ramp step, never used directly in a design. No role uses it today.';
};
const color = [], pick = re => Object.keys(light).filter(k => re.test(k));
for (const k of [...pick(/^ds-color-/), ...pick(/^ds-chart-/), ...pick(ramp)]) {
  const l = alias(light[k]), d = k in dark ? alias(dark[k]) : null;
  color.push({ name: k, value: d && d !== l ? { light: l, dark: d } : { light: l }, usage: ramp.test(k) ? rampNote(k) : note(k) });
}
const list = (re, src = light) => Object.keys(src).filter(k => re.test(k)).map(k => ({ name: k, value: src[k], usage: note(k) }));
const styles = [['Headings', 'heading', ['3xl', '2xl', 'xl', 'lg'], +light['ds-weight-bold'] , light['ds-heading-tracking']], ['Text', 'sans', ['base', 'sm', 'xs'], +light['ds-weight-regular'], null]]
  .map(([name, family, steps, w, ls]) => ({ name, family, styles: steps.map(s => ({ name: `ds-text-${s}`, fontSize: light[`ds-text-${s}`], lineHeight: +light[`ds-leading-${s}`], fontWeight: w, ...(ls ? { letterSpacing: ls } : {}), usage: note(`ds-text-${s}`), sample: usage['sample-' + s] })) }));
styles.push({ name: 'Code', family: 'mono', styles: [{ name: 'ds-code', fontSize: '0.92em', lineHeight: +light['ds-leading-base'], fontWeight: 400, usage: note('ds-code'), sample: '<link rel="stylesheet" href="design-system.css">' }] });
const tokens = {
  name: 'Calma', version: 1,
  meta: { source: 'code', ref, paths: { tokens: ['public/design-system.css'], fonts: ['public/fonts'], docs: ['CLAUDE-USAGE.md', 'src/content/docs'] }, synced: new Date().toISOString().slice(0, 10) },
  color: { themes: [{ id: 'light', name: 'Light' }, { id: 'dark', name: 'Dark' }], tokens: color },
  type: {
    fonts: fonts.map(f => ({ family: f['font-family'].replace(/['"]/g, ''), file: /url\('([^']+)'\)/.exec(f.src)[1], weight: f['font-weight'], style: f['font-style'], unicodeRange: f['unicode-range'] })),
    families: { sans: light['ds-font-sans'], heading: light['ds-font-heading'], mono: light['ds-font-mono'] }, groups: styles },
  spacing: { tokens: list(/^ds-space-/) },
  radius: { tokens: list(/^ds-radius-/) },
  shadow: { tokens: list(/^ds-shadow-/) },
  size: { tokens: [...list(/^ds-(control|card)-/), ...list(/./, measures)] },
};
put('tokens.json', JSON.stringify(tokens, null, 1) + '\n');
for (const f of tokens.type.fonts) { M(out + 'fonts', { recursive: true }); C(repo + 'public/' + f.file, out + f.file); }
// what is not in tokens.json
const inTok = new Set([...color, ...tokens.spacing.tokens, ...tokens.radius.tokens, ...tokens.shadow.tokens, ...tokens.size.tokens].map(t => t.name));
console.log('CSS variables not listed as tokens:', Object.keys(light).filter(k => !inTok.has(k) && !/^ds-(text|leading)-/.test(k)).join(' '));
// 3. docs + starter
put('README.md', R(here + 'src/README.md', 'utf8'));
put('templates/starter.html', R(repo + 'templates/starter.html', 'utf8').replaceAll('\r\n', '\n').replace('../public/design-system.css', '../components/bundle.css').replace(/<!-- Calma: one file\..*?-->/, '<!-- Calma: one file. Copy components/bundle.css and the fonts/ folder with your page, and keep fonts/ one level above the CSS. -->'));
const blocks = (f) => R(here + 'src/' + f, 'utf8').replaceAll('\r\n', '\n').split(/^=== /m).slice(1).map(b => [b.slice(0, b.indexOf('\n')).split('|').map(s => s.trim()), b.slice(b.indexOf('\n') + 1).trim()]);
for (const [[n], body] of blocks('guides.txt')) put(`components/${n}/README.md`, `# ${n}\n\n${body}\n`);
// 4. previews: frozen states come from the stylesheet's own :hover / :active / :focus-visible rules
const forced = [];
root.walkRules(r => {
  if (!/:hover|:active(?!-)|:focus/.test(r.selector) || r.selector.startsWith('.ds :where')) return;
  for (let p = r.parent; p; p = p.parent) if (p.type === 'atrule' && (p.name === 'container' || (p.name === 'media' && !/hover: hover/.test(p.params)))) return;
  const sel = r.selectors.map(s => s.replace(/:focus-visible|:focus\b(?!-)/g, '[data-force~="focus"]').replace(/:hover/g, '[data-force~="hover"]').replace(/:active\b/g, '[data-force~="active"]'))
    .filter(s => !s.includes(':not([data-force'));
  if (sel.length) forced.push([sel.join(', '), r.nodes.filter(n => n.type === 'decl').map(d => `${d.prop}: ${d.value.replace(/\s+/g, ' ')}${d.important ? ' !important' : ''}`).join('; ')]);
});
const skip = forced.find(([s]) => s.includes('ds-skip-link'));
const ic = (vb, w, d) => `<svg viewBox="0 0 ${vb} ${vb}" fill="none" stroke="currentColor" stroke-width="${w}" aria-hidden="true">${d}</svg>`;
const co = d => ic(20, 1.6, d).replace('<svg', '<svg class="ds-callout-icon"');
const icons = {
  plus: ic(16, 1.75, '<path d="M8 3v10M3 8h10"/>'), close: ic(16, 1.6, '<path d="m4 4 8 8m0-8-8 8" stroke-linecap="round"/>'),
  search: ic(16, 1.6, '<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3" stroke-linecap="round"/>'),
  info: co('<circle cx="10" cy="10" r="8"/><path d="M10 9v5M10 6.2v.1" stroke-linecap="round"/>'),
  success: co('<circle cx="10" cy="10" r="8"/><path d="m6.5 10.2 2.3 2.3 4.7-4.8" stroke-linecap="round" stroke-linejoin="round"/>'),
  warning: co('<path d="M10 2.8 18 17H2z" stroke-linejoin="round"/><path d="M10 8v4M10 14.4v.1" stroke-linecap="round"/>'),
  danger: co('<circle cx="10" cy="10" r="8"/><path d="m7.2 7.2 5.6 5.6m0-5.6-5.6 5.6" stroke-linecap="round"/>'),
  // Overlays: the same drawings as the component docs.
  dots: ic(16, 0, '<circle cx="3" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="13" cy="8" r="1.4"/>').replace('fill="none"', 'fill="currentColor"'),
  alert: ic(16, 1.6, '<path d="M8 2 14.5 13.5h-13zM8 6.5v3M8 11.6v.1" stroke-linecap="round" stroke-linejoin="round"/>'),
  message: ic(16, 1.4, '<path d="M2.5 3.5h11v8h-6l-3 2.5v-2.5h-2z" stroke-linejoin="round"/>'),
  calendar: ic(16, 1.4, '<path d="M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2v3M10.5 2v3" stroke-linejoin="round" stroke-linecap="round"/>'),
  bin: ic(16, 1.4, '<path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4" stroke-linejoin="round" stroke-linecap="round"/>'),
  copy: ic(16, 1.4, '<path d="M6.5 9.5l3-3M7 4.5l1-1a2.8 2.8 0 0 1 4 4l-1 1M9 11.5l-1 1a2.8 2.8 0 0 1-4-4l1-1" stroke-linecap="round" stroke-linejoin="round"/>'),
  download: ic(16, 1.4, '<path d="M8 2.5v7M5 6.8l3 3 3-3M3 12.5h10" stroke-linecap="round" stroke-linejoin="round"/>'),
  print: ic(16, 1.4, '<path d="M4.5 6V2.5h7V6M4.5 11.5h-2V6h11v5.5h-2M4.5 9.5h7v4h-7z" stroke-linecap="round" stroke-linejoin="round"/>'),
  toast: '<svg class="ds-toast-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="m6.8 10.3 2.2 2.2 4.3-4.6"/></svg>',
};
const Q = ['Q1', 'Q2', 'Q3', 'Q4'], A = [40, 55, 62, 78], B = [30, 38, 52, 60];
icons.chart = `<figure class="ds-figure" aria-labelledby="ccap"><figcaption class="ds-figure-caption" id="ccap"><strong>Sessions per quarter, thousands</strong>Interviews grew every quarter; surveys followed.</figcaption>
<svg viewBox="0 0 360 210" style="max-inline-size: 360px" role="img" aria-label="Clustered bars. Interviews: 40, 55, 62, 78. Surveys: 30, 38, 52, 60. Full values in the table below."><line class="ds-chart-grid" x1="40" x2="350" y1="52" y2="52"/><line class="ds-chart-axis" x1="40" x2="350" y1="180" y2="180"/>
${Q.map((q, i) => { const x = 52 + i * 70; return `<rect class="ds-series-1" fill="currentColor" x="${x}" y="${180 - A[i] * 1.6}" width="22" height="${A[i] * 1.6}" rx="4"/><rect class="ds-series-2" fill="currentColor" x="${x + 24}" y="${180 - B[i] * 1.6}" width="22" height="${B[i] * 1.6}" rx="4"/><text class="ds-chart-text" x="${x + 23}" y="196" text-anchor="middle">${q}</text><text class="ds-chart-text" x="${x + 11}" y="${176 - A[i] * 1.6}" text-anchor="middle">${A[i]}</text><text class="ds-chart-text" x="${x + 35}" y="${176 - B[i] * 1.6}" text-anchor="middle">${B[i]}</text>`; }).join('\n')}
</svg><ul class="ds-legend" aria-label="Legend"><li class="ds-series-1">Interviews</li><li class="ds-series-2">Surveys</li></ul>
<details><summary>View as table</summary><div class="ds-table-wrap"><table class="ds-table"><caption class="ds-visually-hidden">Sessions per quarter, thousands</caption><thead><tr><th scope="col">Quarter</th><th scope="col" class="ds-num">Interviews</th><th scope="col" class="ds-num">Surveys</th></tr></thead><tbody>${Q.map((q, i) => `<tr><th scope="row">${q}</th><td class="ds-num">${A[i]}</td><td class="ds-num">${B[i]}</td></tr>`).join('')}</tbody></table></div></details></figure>
<ul class="ds-legend" aria-label="Series colours in order">${[1, 2, 3, 4, 5, 6].map(i => `<li class="ds-series-${i}">ds-chart-${i}</li>`).join('')}<li class="ds-series-other">ds-chart-other</li></ul>
${[['Fewer', 'More', 'seq', ['0', '15', '25', '35', '50']], ['Lost', 'Gained', 'div', ['−30', '−20', '−10', '0', '+10', '+20', '+30']]].map(([a, b, k, v]) => `<div class="ds-scale"><span>${a}</span><ol class="ds-scale-steps" aria-hidden="true">${v.map((x, i) => `<li class="ds-${k}-${i + 1}"><span class="ds-scale-value">${x}</span></li>`).join('')}</ol><span>${b}</span></div>`).join('\n')}`;
const expand = s => s
  .replace('@@states@@', ['primary:Save changes', 'secondary:Cancel', 'ghost:Skip', 'danger:Delete'].map(x => { const [k, t] = x.split(':'); return `<div class="pv-row">\n${[['Default', ''], ['Hover', 'data-force="hover"'], ['Pressed', 'data-force="active"'], ['Focus', 'data-force="focus"'], ['Disabled', 'disabled'], ['Loading', 'aria-busy="true"']].map(([c, a]) => `<div class="pv-cell"><button type="button" class="ds-btn ds-btn--${k}" ${a}>${c === 'Loading' ? 'Saving…' : t}</button><span class="pv-cap">${c}</span></div>`).join('\n')}\n</div>`; }).join('\n'))
  .replace(/@@each (.*?)@@([\s\S]*?)@@end@@/g, (_, items, tpl) => items.split(items.includes(';') ? ';' : ',').map(it => { const f = it.split(':'); return tpl.replace(/\$isAnswers/g, String(f[0] === 'Answers')).replace(/\$(\d)/g, (_, i) => (f[i - 1] ?? '').trim()); }).join(''))
  .replace(/@(\w+)@/g, (m, k) => icons[k] ?? m).replace(/>1204</g, '>1,204<').replace(/ +>/g, '>');
const starter = R(repo + 'templates/starter.html', 'utf8').replaceAll('\r\n', '\n');
const behaviour = starter.slice(starter.lastIndexOf('<script>') + 8, starter.lastIndexOf('</script>'));
const overlayDemo = R(here + 'src/overlays-demo.js', 'utf8').replaceAll('\r\n', '\n');
const heights = JSON.parse(R(here + 'src/heights.json', 'utf8'));
for (const [[n, group, sub, width], body0] of blocks('previews.txt')) {
  const body = expand(body0);
  const classes = new Set([...body.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(c => c.startsWith('ds-')));
  let rules = body.includes('data-force') ? forced.filter(([s]) => [...s.matchAll(/\.(ds-[\w-]+)/g)].some(m => classes.has(m[1])) && [...s.matchAll(/data-force~="(\w+)"/g)].some(m => body.includes(`data-force="${m[1]}"`))) : [];
  const js = /ds-header-menu|role="tablist"|aria-busy/.test(body) ? behaviour : '';
  const floating = /data-ds-dialog|data-ds-tip|popovertarget|data-pv-toast/.test(body) ? overlays + overlayDemo : '';
  const extra = (body.includes('data-mixed') ? "document.querySelectorAll('[data-mixed]').forEach(function (i) { i.indeterminate = true; });\n" : '')
    + (body.includes('aria-pressed') ? "document.addEventListener('click', function (e) { var c = e.target.closest('.ds-tag[aria-pressed]'); if (c) c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true')); });\n" : '')
    + (body.includes('href="#"') ? "document.addEventListener('click', function (e) { if (e.target.closest('a[href=\"#\"]')) e.preventDefault(); });\n" : '');
  const draws = body.includes('data-pv-hub') ? hubData + '</script>\n<script>\n' + hub : '';
  if (n === 'SkipLink') rules = [[skip[0], skip[1] + '; inline-size: auto; block-size: auto; overflow: visible; clip-path: none']];
  put(`components/${n}/preview.html`, `<!-- @dsCard group="${group}" height=${heights[n] ?? 200}${width ? ` width=${width}` : ''} subtitle="${sub.replaceAll('"', "'")}" -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${n}</title>
<style>
/* Frame of this preview only; the component styles come from bundle.css. */
body.ds { min-block-size: 0; }
.pv { ${n === 'PageShell' || n === 'PlanHub' ? '' : 'display: grid; gap: var(--ds-space-5); padding: var(--ds-space-5); '}}
.pv > * { min-inline-size: 0; }
.pv-0 { margin: 0; }
.pv-row { display: flex; flex-wrap: wrap; gap: var(--ds-space-4); align-items: flex-start; }
.pv-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(17rem, 100%), 1fr)); gap: var(--ds-space-6); align-items: start; }
.pv-grid--sm { grid-template-columns: repeat(auto-fill, minmax(min(12rem, 100%), 1fr)); gap: var(--ds-space-4); }
.pv-cell { display: grid; gap: var(--ds-space-1); justify-items: start; }
.pv-fill { justify-items: stretch; }
.pv-cap { font-size: var(--ds-text-xs); line-height: var(--ds-leading-xs); color: var(--ds-color-text-muted); }
.pv-out { outline: 1px dashed var(--ds-color-border); outline-offset: 4px; }
.pv-box { padding: var(--ds-space-3); text-align: center; border-radius: var(--ds-radius-sm); background: var(--ds-color-surface-sunken); font-size: var(--ds-text-sm); }
${body.includes('pv-still') ? '/* A still copy of a floating part, shown in the page so it can be seen without opening it. */\n.pv-still { position: static; inset: auto; margin: 0; max-block-size: none; opacity: 1; transform: none; }\n' : ''}${rules.length ? `/* Frozen hover, pressed and focus states: the stylesheet's own rules, on [data-force]. */\n@layer ds.components {\n${rules.map(([s, d]) => `${s} { ${d}; }`).join('\n')}\n}\n` : ''}</style>
</head>
<body class="ds">
<div class="pv">
${body}
</div>
${js || extra ? `<script>\n${js.replace(/^\t\t/gm, '').trim()}\n${extra}</script>\n` : ''}${floating ? `<script>\n${floating}</script>\n` : ''}${draws ? `<script>\n${draws}</script>\n` : ''}</body>
</html>
`);
}
put('components/Cover/preview.html', R(here + 'src/cover.html', 'utf8'));
const unused = Object.keys(usage).filter(k => !used.has(k) && !k.startsWith('sample-')); if (unused.length) console.log('usage without token:', unused);
console.log(color.length, 'colours,', tokens.spacing.tokens.length, 'space,', tokens.radius.tokens.length, 'radius,', tokens.shadow.tokens.length, 'shadow,', tokens.size.tokens.length, 'size,', fonts.length, 'fonts');
