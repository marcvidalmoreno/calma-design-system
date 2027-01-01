import { createServer } from 'node:http'; import { readFileSync as R, writeFileSync as W, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const repo = fileURLToPath(new URL('../../', import.meta.url));
const req = createRequire(repo + 'package.json');
const { chromium } = req('playwright'); const { AxeBuilder } = req('@axe-core/playwright');
const here = fileURLToPath(new URL('./', import.meta.url)).replaceAll('\\','/'), P = here + 'out/project/';
const t = JSON.parse(R(P + 'tokens.json','utf8'));
// tokens.css as the format reference says the page compiles it
const v = x => /^\{(.+)\}$/.test(x) ? `var(--${x.slice(1,-1)})` : x;
let css = ':root,[data-theme="light"]{' + t.color.tokens.map(c=>`--${c.name}:${v(c.value.light)}`).join(';') + ';' + t.shadow.tokens.map(c=>`--${c.name}:${c.value}`).join(';') + '}\n[data-theme="dark"]{' + t.color.tokens.filter(c=>c.value.dark||/^\{/.test(c.value.light)).map(c=>`--${c.name}:${v(c.value.dark??c.value.light)}`).join(';') + '}\n:root{' + [...t.spacing.tokens,...t.radius.tokens,...t.size.tokens].map(c=>`--${c.name}:${c.value}`).join(';') + ';' + Object.entries(t.type.families).map(([k,f])=>`--font-${k}:${f}`).join(';') + '}\n';
css += t.type.fonts.map(f=>`@font-face{font-family:"${f.family}";src:url("/fonts/${f.file.slice(6)}") format("woff2");font-weight:${f.weight};font-style:${f.style};unicode-range:${f.unicodeRange}}`).join('\n');
const mime = { css:'text/css', html:'text/html', woff2:'font/woff2' };
const srv = createServer((q,s)=>{ const p = decodeURIComponent(new URL(q.url,'http://x').pathname);
  if (p==='/tokens.css') { s.setHeader('content-type','text/css'); return s.end(css); }
  if (!existsSync(P+p)||p.endsWith('/')) { s.statusCode=404; return s.end(); }
  s.setHeader('content-type', mime[p.split('.').pop()]??'text/plain');
  let b = R(P+p); if (p.endsWith('preview.html')) b = b.toString().replace('<meta charset="utf-8">','<meta charset="utf-8"><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/components/bundle.css">').replace('<html lang="en">',`<html lang="en" data-theme="${new URL(q.url,'http://x').searchParams.get('t')??'light'}">`);
  s.end(b); }).listen(0);
const base = `http://localhost:${srv.address().port}/`;
const br = await chromium.launch().catch(()=>chromium.launch({channel:'chrome'}));
mkdirSync(here+'shots',{recursive:true});
const heights = {}; let problems = 0;
const comps = readdirSync(P+'components').filter(d=>existsSync(P+`components/${d}/preview.html`));
for (const theme of ['light','dark']) {
  const ctx = await br.newContext({ viewport:{width:900,height:120}, colorScheme: theme==='dark'?'light':'dark' }); // system scheme is the opposite on purpose
  await Promise.all([0,1,2,3].map(async lane => { for (const c of comps.filter((_,i)=>i%4===lane)) {
    const pg = await ctx.newPage(); pg.on('console',m=>{ if(m.type()==='error'&&!/404/.test(m.text())){problems++;console.log(c,theme,m.text());} }); pg.on('pageerror',e=>{problems++;console.log(c,theme,e.message)});
    const w = +(/width=(\d+)/.exec(R(P+`components/${c}/preview.html`,'utf8').split('\n')[0])?.[1] ?? (c==='Cover'?960:900));
    await pg.setViewportSize({width:w,height:120}); await pg.goto(base+`components/${c}/preview.html?t=${theme}`); await pg.evaluate(()=>document.fonts.ready);
    const m = await pg.evaluate(()=>({h:Math.ceil((document.querySelector('.pv')??document.querySelector('.cover')).getBoundingClientRect().bottom+scrollY),over:document.documentElement.scrollWidth>innerWidth,fonts:[...document.fonts].filter(f=>f.status==='loaded').length,bg:getComputedStyle(document.body).backgroundColor}));
    if (m.over||!m.fonts) { problems++; console.log(c,theme,m); }
    if (theme==='light'&&c!=='Cover') heights[c]=Math.max(40,m.h);
    await pg.setViewportSize({width:w,height:m.h}); await pg.screenshot({path:here+`shots/${c}-${theme}.png`});
    if (c!=='Cover') { const r = await new AxeBuilder({page:pg}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze(); for (const x of r.violations) { problems++; console.log('axe',c,theme,x.id,x.nodes.length,x.nodes[0].html.slice(0,120), x.nodes[0].failureSummary?.slice(0,160)); } }
    // Floating parts: open each from its button, then look again.
    if (await pg.locator('[data-pv-open]').count()) {
      const el = pg.locator('[data-pv-open]'); await el.hover(); if (c !== 'Tooltip') await el.click(); await pg.waitForTimeout(700);
      if (!await pg.locator('dialog:modal, .ds-menu:popover-open, .ds-tooltip:popover-open, .ds-toasts .ds-toast').count()) { problems++; console.log(c,theme,'did not open'); }
      await pg.screenshot({path:here+`shots/${c}-${theme}-open.png`});
      const r = await new AxeBuilder({page:pg}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze(); for (const x of r.violations) { problems++; console.log('axe open',c,theme,x.id,x.nodes.length,x.nodes[0].html.slice(0,120), x.nodes[0].failureSummary?.slice(0,160)); }
    }
    await pg.close();
  } }));
}
W(here+'src/heights.json',JSON.stringify(heights)); console.log(comps.length,'previews,',problems,'problems',JSON.stringify(heights));
// every token: value with the original CSS alone = value with tokens.css + bundle.css
const orig = R(repo + 'public/design-system.css','utf8');
{ const names=[...t.color.tokens,...t.spacing.tokens,...t.radius.tokens,...t.shadow.tokens,...t.size.tokens].map(x=>x.name); let bad=0;
  const pg=await br.newPage(); await pg.goto(base+'components/Button/preview.html');
  for (const th of ['light','dark']) { const read=async h=>{ await pg.setContent(`<!doctype html><html data-theme="${th}"><head>${h}</head><body class="ds"><i id=x></i></body></html>`); return pg.evaluate(ns=>{const s=getComputedStyle(document.body);const x=document.getElementById('x');return ns.map(n=>{const v=s.getPropertyValue('--'+n).trim();if(!/color|chart|neutral|accent|green|amber|red/.test(n)||/shadow/.test(n))return v;x.style.color=v;return getComputedStyle(x).color;});},names); };
    const a=await read(`<style>${orig}</style>`), b=await read(`<style>${css}</style>`);
    names.forEach((n,i)=>{ if(/^ds-measure/.test(n)) return; if(a[i]!==b[i]){bad++;console.log('DIFF',th,n,a[i],b[i]);} }); }
  console.log(names.length,'tokens x 2 themes compared,',bad,'different'); }
// contact sheets
for (const theme of ['light','dark']) { const pg = await br.newPage({viewport:{width:1500,height:900}});
  const im = c=>`<figure style="margin:0 0 14px;break-inside:avoid"><figcaption style="font:12px sans-serif">${c}</figcaption><img style="width:100%;border:1px solid #999" src="data:image/png;base64,${R(here+`shots/${c}-${theme}.png`).toString('base64')}"></figure>`;
  await pg.setContent(`<div style="columns:2;gap:14px;background:#fff">${comps.map(im).join('')}</div>`); await pg.screenshot({path:here+`shots/_sheet-${theme}.png`,fullPage:true}); }
await br.close(); srv.close();
