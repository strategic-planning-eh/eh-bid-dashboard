"""patch_saudi_waste_fast_read.py — Saudi waste tab: "Start here" card (2 Dec 2026, Youssef).

Adds one card under the headline tiles: the first five "What it means for EH" points from section 6, action first and
the finding (the bold sentence, with its computed figure) under it. Nothing is typed in: the card reuses the same
computed strings as section 6, so it follows the data on every rebuild. Patches the generator; rebuild the page after.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, 'build_saudi_waste_page.py')
load(P, 'w')
if 'id="start"' in FILES['w']: sys.exit('Already applied.')
ok = []
ok.append(rep('w', ' <div class="kstrip" id="kstrip"></div>\n', ' <div class="kstrip" id="kstrip"></div>\n <div class="card" id="start"></div>\n', 'fast-read', 'Start here card under the headline tiles', count=1))
ok.append(rep('w', "  $('opps').innerHTML=O.map(([s,a],i)=>",
 "  $('start').innerHTML=`<h2>${L('Start here: what to do with these numbers','ابدأ من هنا: ماذا نفعل بهذه الأرقام')}<span class=\"eha\">${L('EH analysis','تحليل آفاق البيئة')}</span></h2>"
 "<div class=\"note\">${L('The first five points from section 6, action first. The figures are computed from the GASTAT files.','أول خمس نقاط من القسم 6، والإجراء أولاً. الأرقام محسوبة من ملفات الهيئة.')}</div>"
 "<ol class=\"fr-start\">${O.slice(0,5).map(([s,a])=>{const m=/<b>(.*?)<\\/b>/.exec(s);return `<li><div class=\"fr-do\">${a}</div><div class=\"fr-why\">${m?m[1]:''}</div></li>`}).join('')}</ol>`;\n"
 "  $('opps').innerHTML=O.map(([s,a],i)=>", 'fast-read', 'Render the card from the same computed points as section 6', count=1))
ok.append(rep('w', ".opp .n{font:600 20px var(--eh-display);color:var(--eh-leaf-ink);min-width:1.4em}",
 ".opp .n{font:600 20px var(--eh-display);color:var(--eh-leaf-ink);min-width:1.4em}\n"
 ".fr-start{margin:8px 0 0;padding-inline-start:22px}.fr-start li{padding:9px 0;border-bottom:1px solid var(--eh-line)}.fr-start li:last-child{border-bottom:0}\n"
 ".fr-do{font-weight:700;font-size:15px;line-height:1.5}.fr-why{font-size:13px;color:var(--eh-ink-2);margin-top:3px;line-height:1.5}",
 'fast-read', 'Styles', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['w'])
write_change_table(os.path.join(HERE, 'change_table_saudi_waste_fast_read'), 'Change table — Saudi waste: Start here card (2 Dec 2026)')
print('applied')
