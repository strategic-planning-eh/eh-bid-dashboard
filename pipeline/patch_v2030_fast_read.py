"""patch_v2030_fast_read.py — Vision 2030 dashboard: fast-read project cards (1 Dec 2026, Youssef).

Each of the 31 projects gets one short line on its card and, in the drawer, a "Latest" list of up to three facts and a
"Not known yet" line where the review could not confirm something. The original description and review note stay,
under "More detail". English and Arabic views both change. Text: pipeline/v2030_fast_read.json (every fact taken from
the project's own description / review note). No "Next step" lines here: this page carries no EH-relevance text to
base them on. Run with --refresh to re-embed the JSON after editing it.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'vision2030_dashboard.html')
F = json.load(open(os.path.join(HERE, 'v2030_fast_read.json'), encoding='utf-8'))['projects']
BLOB = "const FASTV = " + json.dumps(F, ensure_ascii=False, separators=(',', ':')) + ";"
if '--refresh' in sys.argv:
    s = open(P, encoding='utf-8').read()
    s2, n = re.subn(r'const FASTV = \{.*?\};(?=\nfunction fastV)', lambda m: BLOB, s, count=1, flags=re.S)
    if n != 1: sys.exit('FASTV block not found')
    open(P, 'w', encoding='utf-8').write(s2); print('refreshed'); sys.exit()
load(P, 'v')
if 'const FASTV' in FILES['v']: sys.exit('Already applied.')
ok = []
HELP = (BLOB + "\nfunction fastV(p,i){const f=FASTV[p.name];if(!f)return null;return{line:f.line[i]||f.line[0],latest:f.latest.map(x=>x[i]||x[0]),unk:f.unk[i]||''};}\n"
 "function fastLine(p,i,fallback){const f=fastV(p,i);return f?f.line:fallback;}\n"
 "function fastBlock(p,i,inner){const f=fastV(p,i);if(!f)return inner;const L=i?['الأحدث','غير معروف بعد','تفاصيل أكثر']:['Latest','Not known yet','More detail'];\n"
 "  return `<div class=\"d-section\"><div class=\"d-desc fv-line\">${f.line}</div></div>`+\n"
 "    (f.latest.length?`<div class=\"d-section\"><h3>${L[0]}</h3><ul class=\"fv-list\">${f.latest.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:'')+\n"
 "    (f.unk?`<div class=\"d-section\"><h3>${L[1]}</h3><div class=\"d-desc\">${f.unk}</div></div>`:'')+\n"
 "    `<details class=\"fv-more\"><summary>${L[2]}</summary>${inner}</details>`;}\n")
ok.append(rep('v', "const OWN_COLORS", HELP + "const OWN_COLORS", 'fast-read', 'Embed the fast-read text and helpers', count=1))
ok.append(rep('v', ".card .desc{font-size:12.5px;color:var(--ink-soft);line-height:1.55;flex:1;}",
 ".card .desc{font-size:12.5px;color:var(--ink-soft);line-height:1.55;flex:1;}\n"
 "  .fv-line{font-size:15px !important;font-weight:600;line-height:1.5;color:var(--ink) !important;}\n"
 "  .fv-list{margin:0;padding-inline-start:18px;font-size:13.5px;line-height:1.55;}.fv-list li{margin:4px 0;}\n"
 "  .fv-more{margin:0 0 18px;border-top:1px solid var(--line);padding-top:10px;}.fv-more>summary{cursor:pointer;font-weight:700;font-size:13px;color:var(--eh-sea,#0a6fb8);padding:2px 0 10px;}\n"
 "  @media print{.fv-more>*{display:block !important;}}", 'fast-read', 'Styles for the short line, Latest list and More detail', count=1))
ok.append(rep('v', "<div class=\"desc\">${p.desc}</div>", "<div class=\"desc\">${fastLine(p,0,p.desc)}</div>", 'fast-read', 'English card: one short line', count=1))
ok.append(rep('v', "<div class=\"desc\">${arTxt(p,'desc')}</div>", "<div class=\"desc\">${fastLine(p,1,arTxt(p,'desc'))}</div>", 'fast-read', 'Arabic card: one short line', count=1))
ok.append(rep('v', "    <div class=\"d-section\"><div class=\"d-desc\">${p.desc}</div></div>\n    ${noteHtml}",
 "    ${fastBlock(p,0,`<div class=\"d-section\"><div class=\"d-desc\">${p.desc}</div></div>${noteHtml}`)}", 'fast-read', 'English drawer: line, Latest, Not known yet; original text under More detail', count=1))
ok.append(rep('v', "    <div class=\"d-section\"><div class=\"d-desc\">${arTxt(p,'desc')}</div></div>\n    ${noteHtml}",
 "    ${fastBlock(p,1,`<div class=\"d-section\"><div class=\"d-desc\">${arTxt(p,'desc')}</div></div>${noteHtml}`)}", 'fast-read', 'Arabic drawer: same structure', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['v'])
write_change_table(os.path.join(HERE, 'change_table_v2030_fast_read'), 'Change table — Vision 2030 dashboard: fast-read cards (1 Dec 2026)')
print('applied')
