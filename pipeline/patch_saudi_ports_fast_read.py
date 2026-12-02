"""patch_saudi_ports_fast_read.py — Saudi ports map: "Start here" list in the opening panel (2 Dec 2026, Youssef).

The opening panel now leads with the ports the map itself rates a High opportunity for EH (five today): each is a
button that opens the port's file, with the first clause of the map's own rationale under it. Nothing is typed in —
the list is read from each port's eh.opportunity record, in the page language, so it follows the data.
The existing "What this map shows" text stays below it, unchanged.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'saudi_ports_map.html')
load(P, 'p')
if 'sh-ports' in FILES['p']: sys.exit('Already applied.')
ok = []
BLOCK = ("${(()=>{const first=x=>{x=String(x||'');let c=x.split(/[;؛]/)[0];if((c.match(/\\(/g)||[]).length>(c.match(/\\)/g)||[]).length){const j=x.indexOf(')',c.length);if(j>0)c=x.slice(0,j+1);}return c;};const hi=P.filter(p=>p.eh&&p.eh.opportunity&&p.eh.opportunity.score==='High').slice(0,5);if(!hi.length)return'';"
 "return `<h2>${lang==='ar'?'ابدأ من هنا: افتح هذه الموانئ أولاً':'Start here: open these ports first'}</h2>"
 "<p>${lang==='ar'?'الموانئ المصنّفة فرصة مرتفعة لآفاق البيئة. اضغط على ميناء لفتح ملفه.':'The ports rated a high opportunity for EH. Click one to open its file.'}</p>"
 "<ol class=\"sh-ports\">${hi.map(p=>`<li><button class=\"sh-port\" data-id=\"${esc(p.id)}\">${esc(lang==='ar'?p.name_ar:p.name_en)}</button>"
 "<div class=\"sh-why\">${esc(first(lang==='ar'?(p.eh.opportunity.rationale_ar||p.eh.opportunity.rationale_en):p.eh.opportunity.rationale_en))}</div></li>`).join('')}</ol>`})()}")
ok.append(rep('p', "railr.innerHTML=`<div class=\"intro\"><h2>${t('welcome')}</h2>", "railr.innerHTML=`<div class=\"intro\">" + BLOCK + "<h2 style=\"margin-top:14px\">${t('welcome')}</h2>",
 'fast-read', 'Opening panel leads with the High-opportunity ports', count=1))
ok.append(rep('p', "railr.querySelector('#natbtn').onclick=renderNational }", "railr.querySelector('#natbtn').onclick=renderNational; railr.querySelectorAll('.sh-port').forEach(b=>b.onclick=()=>open(b.dataset.id,true)) }",
 'fast-read', 'Each listed port opens its file', count=1))
ok.append(rep('p', ".intro ul{padding-inline-start:18px;margin:8px 0}",
 ".intro ul{padding-inline-start:18px;margin:8px 0}\n"
 ".sh-ports{padding-inline-start:20px;margin:8px 0 4px}.sh-ports li{padding:7px 0;border-bottom:1px solid var(--line,rgba(128,128,128,.25))}.sh-ports li:last-child{border-bottom:0}"
 ".sh-port{font:700 14px inherit;color:var(--fg);background:none;border:0;padding:0;cursor:pointer;text-align:start;text-decoration:underline;text-underline-offset:3px}"
 ".sh-port:hover{opacity:.8}.sh-why{font-size:12.5px;line-height:1.5;margin-top:2px}", 'fast-read', 'Styles', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['p'])
write_change_table(os.path.join(HERE, 'change_table_saudi_ports_fast_read'), 'Change table — Saudi ports map: Start here list (2 Dec 2026)')
print('applied')
