"""patch_ef_fast_read.py — Environment Fund 2025 Report tab: fast-read shape (2 Dec 2026, Youssef).

1. A "Start here" card under the headline tiles: the actions marked "Now" in the report reading, short form, first five
   shown with a button for the rest. The actions are the ones already written in ef_report_2025.json, shortened
   (new fields short_en/ar and do_en/ar on each opportunity) — none is new.
2. Each "What it means for EH" card leads with the short line and the short next step; the full paragraph and the
   full action stay under "More detail".
Patches the generator (build_ef_page.py); the hub copy is regenerated from the JSON afterwards.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, 'build_ef_page.py')
load(P, 'ef')
if 'id="start"' in FILES['ef']: sys.exit('Already applied.')
ok = []
ok.append(rep('ef', ' <div class="kstrip" id="kstrip"></div>\n', ' <div class="kstrip" id="kstrip"></div>\n <div class="card" id="start"></div>\n', 'fast-read', 'New Start here card under the headline tiles', count=1))
OLD = "<div><div class=\"st\">${esc(L(o.en,o.ar))}</div><div class=\"ac\"><b>${L('Action','الإجراء')}:</b> ${esc(L(o.action_en,o.action_ar))}</div></div></div>`).join('');"
NEW = ("<div>${o.short_en?`<div class=\"st fr-s\">${esc(L(o.short_en,o.short_ar||o.short_en))}</div><div class=\"ac\"><b>${L('Next step','الخطوة التالية')}:</b> ${esc(L(o.do_en,o.do_ar||o.do_en))}</div>"
       "<details class=\"fr-more\"><summary>${L('More detail','تفاصيل أكثر')}</summary><div class=\"st\">${esc(L(o.en,o.ar))}</div><div class=\"ac\"><b>${L('Action','الإجراء')}:</b> ${esc(L(o.action_en,o.action_ar))}</div></details>`"
       ":`<div class=\"st\">${esc(L(o.en,o.ar))}</div><div class=\"ac\"><b>${L('Action','الإجراء')}:</b> ${esc(L(o.action_en,o.action_ar))}</div>`}</div></div>`).join('');\n"
       " (function(){const now=EF.opportunities.filter(o=>o.horizon==='Now'&&o.do_en);const el=$('start');if(!now.length){el.style.display='none';return;}\n"
       "  const row=o=>`<li><div class=\"fr-do\">${esc(L(o.do_en,o.do_ar||o.do_en))}</div><div class=\"fr-why\">${esc(L(o.short_en,o.short_ar||o.short_en))} ${P(o.page)}</div></li>`;\n"
       "  el.innerHTML=`<h2>${L('Start here: what to do now','ابدأ من هنا: ما يُفعل الآن')}</h2><div class=\"note\">${L('The actions marked Now in this reading of the report, shortened. The full text is in the section below.','الإجراءات المعلَّمة «الآن» في هذه القراءة للتقرير، مختصرة. النص الكامل في القسم التالي.')}</div>`+\n"
       "   `<ol class=\"fr-start\">${now.slice(0,5).map(row).join('')}</ol>`+(now.length>5?`<ol class=\"fr-start fr-rest\" start=\"6\" style=\"display:none\">${now.slice(5).map(row).join('')}</ol><button class=\"fr-btn\" id=\"fr-btn\">${L('Show all ','عرض الكل ')}${now.length}</button>`:'');\n"
       "  const b=document.getElementById('fr-btn');if(b)b.onclick=()=>{const r=el.querySelector('.fr-rest'),o=r.style.display==='none';r.style.display=o?'':'none';b.textContent=o?L('Show the first five','عرض أول خمسة'):L('Show all ','عرض الكل ')+now.length;};})();")
ok.append(rep('ef', OLD, NEW, 'fast-read', 'Opportunity cards lead with the short line and next step; Start here list rendered from the Now actions', count=1))
ok.append(rep('ef', ".opp .ac b{color:var(--eh-leaf-ink);font-weight:600}",
 ".opp .ac b{color:var(--eh-leaf-ink);font-weight:600}\n"
 ".opp .st.fr-s{font-weight:700;font-size:15px}.fr-more{margin-top:8px}.fr-more>summary{cursor:pointer;font-size:12.5px;font-weight:600;color:var(--eh-sea)}.fr-more .st{margin-top:8px;color:var(--eh-ink-2)}\n"
 ".fr-start{margin:8px 0 0;padding-inline-start:22px}.fr-start li{padding:9px 0;border-bottom:1px solid var(--eh-line)}.fr-start li:last-child{border-bottom:0}\n"
 ".fr-do{font-weight:700;font-size:15px;line-height:1.5}.fr-why{font-size:13px;color:var(--eh-ink-2);margin-top:3px;line-height:1.5}\n"
 ".fr-btn{margin-top:8px;font:600 13px inherit;color:var(--eh-sea);background:none;border:1px solid var(--eh-line);border-radius:8px;padding:6px 12px;cursor:pointer}\n"
 "@media print{.fr-more>*{display:block!important}.fr-rest{display:block!important}.fr-btn{display:none!important}}",
 'fast-read', 'Styles', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['ef'])
write_change_table(os.path.join(HERE, 'change_table_ef_fast_read'), 'Change table — Environment Fund tab: fast-read shape (2 Dec 2026)')
print('applied')
