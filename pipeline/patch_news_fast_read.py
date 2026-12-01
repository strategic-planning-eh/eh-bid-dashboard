"""patch_news_fast_read.py — Corporate & Government News: fast-read cards (1 Dec 2026, Youssef).

Each of the 48 briefing items gets a short headline (12 words or fewer), a "Next step" line, up to five key facts,
one "Why it matters to EH" line and, where the source leaves something open, a "Not known yet" line. The original
paragraph and fields are kept and move behind "More detail" in the side panel — nothing is deleted from DATA.
Text lives in pipeline/news_fast_read.json (EN + AR); this patch embeds the English as `const FAST` and changes the
card, table, flagged list and detail panel to use it. An item with no entry keeps the old layout.
The "Next step" lines were drafted by Claude from each item's existing relevance text and published without a
line-by-line review, at Youssef's instruction ("just do all of them").
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'eh_news_intelligence.html')
load(P, 'news')
if 'const FAST' in FILES['news']: sys.exit('Already applied.')
R = json.load(open(os.path.join(HERE, 'news_fast_read.json'), encoding='utf-8'))
FAST = {r['id']: dict(h=r['h_en'], do=r['do_en'], facts=[f['en'] for f in r['facts']], why=r['why_en'], unk=r['unk_en']) for r in R}
ok = []
ok.append(rep('news', "\n];\n\nconst AUDIT = [", "\n];\n/* Fast-read text for each item (pipeline/news_fast_read.json, 1 Dec 2026). An id that is missing keeps the full layout. */\n"
  "const FAST = " + json.dumps(FAST, ensure_ascii=False, separators=(',', ':')) + ";\n"
  "function fr(d){return FAST[d.id]||null}\nfunction shortHead(d){const f=fr(d);return f&&f.h?f.h:d.headline}\n"
  "function isNoAct(f){return /^No action/i.test(f.do||'')}\n\nconst AUDIT = [", 'fast-read', 'Embed the fast-read text and helpers', count=1))
ok.append(rep('news', ".c-head{font-size:13.5px; color:var(--ink-soft); line-height:1.4; font-weight:500}",
  ".c-head{font-size:13.5px; color:var(--ink-soft); line-height:1.4; font-weight:500}\n"
  ".c-head.fast{font-size:14.5px; color:var(--ink); font-weight:700}\n"
  ".c-do{margin-top:9px; padding:8px 10px; border-radius:8px; background:var(--eh-green-l); color:var(--ink); font-size:12.5px; line-height:1.45}\n"
  ".c-do b{color:var(--eh-green-d); font-weight:800; margin-right:5px}\n"
  ".c-do.none{background:transparent; padding:0; color:var(--ink-soft)} .c-do.none b{color:var(--ink-soft)}\n"
  ".fx-do{padding:12px 14px; border-radius:10px; background:var(--eh-green-l); margin-bottom:14px; font-size:14.5px; line-height:1.5; font-weight:600}\n"
  ".fx-do .lab{display:block; font-size:10.5px; letter-spacing:.06em; text-transform:uppercase; font-weight:800; color:var(--eh-green-d); margin-bottom:3px}\n"
  ".fx-do.none{background:transparent; border:1px dashed var(--line); font-weight:500} .fx-do.none .lab{color:var(--ink-soft)}\n"
  ".fx-facts{margin:4px 0 0; padding-left:18px} .fx-facts li{margin:3px 0; font-size:14px; line-height:1.45}\n"
  ".fx-more{margin:14px 0; border-top:1px solid var(--line); padding-top:10px}\n"
  ".fx-more>summary{cursor:pointer; font-weight:700; font-size:13px; color:var(--eh-blue); padding:4px 0}\n"
  ".fx-more[open]>summary{margin-bottom:10px}\n"
  "@media print{.fx-more>*{display:block!important}}",
  'fast-read', 'Styles for the next-step line, key facts and the More detail toggle', count=1))
# card
ok.append(rep('news', "    <div class=\"c-head\" style=\"margin-top:8px\">${esc(d.headline)}</div>",
  "    <div class=\"c-head${fr(d)?' fast':''}\" style=\"margin-top:8px\">${esc(shortHead(d))}</div>\n"
  "    ${fr(d)&&fr(d).do?`<div class=\"c-do${isNoAct(fr(d))?' none':''}\"><b>Next step</b>${esc(fr(d).do)}</div>`:''}",
  'fast-read', 'Card: short headline and the next-step line', count=1))
ok.append(rep('news', "<span class=\"c-more\">View full intelligence →</span>", "<span class=\"c-more\">Key facts and detail →</span>", 'fast-read', 'Card link wording', count=1))
# table + flagged list
ok.append(rep('news', "<td class=\"t-head\">${esc(d.headline)}</td>", "<td class=\"t-head\">${esc(shortHead(d))}</td>", 'fast-read', 'Table: short headline', count=1))
ok.append(rep('news', "<div class=\"fr-desc\">${esc(d.headline)}</div>", "<div class=\"fr-desc\">${esc(shortHead(d))}</div>", 'fast-read', 'Flagged list: short headline', count=1))
# detail panel
ok.append(rep('news', "    <h3>${esc(d.headline)}</h3>", "    <h3>${esc(shortHead(d))}</h3>", 'fast-read', 'Panel: short headline', count=1))
ok.append(rep('news',
  "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">What happened</div><div class=\"pf-val\">${esc(d.detail)}</div></div>",
  "    ${f?`<div class=\"fx-do${isNoAct(f)?' none':''}\"><span class=\"lab\">Next step</span>${esc(f.do)}</div>\n"
  "    ${f.facts.length?`<div class=\"pf ${accent}\"><div class=\"pf-lab\">Key facts</div><ul class=\"fx-facts\">${f.facts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}\n"
  "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">Why it matters to EH</div><div class=\"pf-val\">${esc(f.why)}</div></div>\n"
  "    ${f.unk?`<div class=\"pf ${accent}\"><div class=\"pf-lab\">Not known yet</div><div class=\"pf-val\">${esc(f.unk)}</div></div>`:''}\n"
  "    <details class=\"fx-more\"><summary>More detail</summary>\n"
  "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">Full headline</div><div class=\"pf-val\">${esc(d.headline)}</div></div>`:''}\n"
  "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">What happened</div><div class=\"pf-val\">${esc(d.detail)}</div></div>",
  'fast-read', 'Panel: next step, key facts, why it matters and not-known first; the original fields open under More detail', count=1))
ok.append(rep('news',
  "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">What it means for EH</div><div class=\"pf-val\">${esc(d.relevance)}</div></div>",
  "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">What it means for EH</div><div class=\"pf-val\">${esc(d.relevance)}</div></div>\n    ${f?'</details>':''}",
  'fast-read', 'Panel: close the More detail block after the original fields', count=1))
ok.append(rep('news', "  const accent = gov?'':'blue';", "  const accent = gov?'':'blue';\n  const f = fr(d);", 'fast-read', 'Panel: look up the fast-read text', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: '+str(ok))
open(P, 'w', encoding='utf-8').write(FILES['news'])
write_change_table(os.path.join(HERE, 'change_table_news_fast_read'), 'Change table — News briefing: fast-read cards (1 Dec 2026)')
print('applied')
