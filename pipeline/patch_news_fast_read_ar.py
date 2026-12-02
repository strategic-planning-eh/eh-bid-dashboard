"""patch_news_fast_read_ar.py — Corporate & Government News: Arabic story cards (2 Dec 2026, Youssef).

Until now the Arabic view of this page hid the story cards and showed only the written Arabic report. Now, in Arabic,
the two card sections stay on screen with the fast-read text in Arabic (headline, next step, key facts, why it matters,
not known yet) from pipeline/news_fast_read.json; the side panel opens in Arabic too. The original English fields are
kept in the panel under "Full text (in English)". The written Arabic report stays below, unchanged. The filter bar,
the Items to Watch table and the audit section remain English-only as before.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'eh_news_intelligence.html')
load(P, 'news')
if 'function isAr' in FILES['news']: sys.exit('Already applied.')
R = json.load(open(os.path.join(HERE, 'news_fast_read.json'), encoding='utf-8'))
FAST = {r['id']: dict(h=r['h_en'], do=r['do_en'], facts=[f['en'] for f in r['facts']], why=r['why_en'], unk=r['unk_en'],
                      ar=dict(h=r['h_ar'], do=r['do_ar'], facts=[f['ar'] for f in r['facts']], why=r['why_ar'], unk=r['unk_ar'])) for r in R}
ok = []
s = FILES['news']; blob = "const FAST = " + json.dumps(FAST, ensure_ascii=False, separators=(',', ':')) + ";"
s2, n = re.subn(r'const FAST = \{.*?\};(?=\nfunction fr\(d\))', lambda m: blob, s, count=1, flags=re.S)
if n != 1: sys.exit('FAST block not found')
FILES['news'] = s2
ok.append(rep('news', "function fr(d){return FAST[d.id]||null}\nfunction shortHead(d){const f=fr(d);return f&&f.h?f.h:d.headline}\nfunction isNoAct(f){return /^No action/i.test(f.do||'')}\n",
 "function isAr(){return document.body.classList.contains('ar-mode')}\n"
 "function fr(d){const f=FAST[d.id];if(!f)return null;return isAr()&&f.ar&&f.ar.h?f.ar:f}\nfunction shortHead(d){const f=fr(d);return f&&f.h?f.h:d.headline}\n"
 "function isNoAct(f){return /^(No action|لا إجراء)/i.test(f.do||'')}\n"
 "function FL(){return isAr()?{next:'الخطوة التالية',facts:'أهم الحقائق',why:'لماذا يهم آفاق البيئة',unk:'غير معروف بعد',more:'النص الكامل (بالإنجليزية)',link:'الحقائق والتفاصيل ←',full:'Full headline'}"
 ":{next:'Next step',facts:'Key facts',why:'Why it matters to EH',unk:'Not known yet',more:'More detail',link:'Key facts and detail →',full:'Full headline'}}\n"
 "/* Arabic view: section headings for the two card sections, and a re-render whenever the language changes */\n"
 "const AR_HEADS=[['#sec-corp .sec-head h2','أخبار الشركات'],['#sec-corp .sec-head .sh-sub','ما فعلته الشركات الكبرى · اضغط على أي بطاقة لقراءة الخبر'],['#sec-corp .scope-bar h3','الشركات'],"
 "['#sec-gov .sec-head h2','أخبار الحكومة والمشاريع العملاقة'],['#sec-gov .sec-head .sh-sub','الوزارات والجهات الرقابية والمشاريع الوطنية العملاقة'],['#sec-gov .scope-bar h3','الحكومة والجهات التنظيمية']];\n"
 "function arHeads(){const ar=isAr();AR_HEADS.forEach(([sel,txt])=>{const el=document.querySelector(sel);if(!el)return;if(el.dataset.fen==null)el.dataset.fen=el.innerHTML;el.innerHTML=ar?txt:el.dataset.fen;el.dir=ar?'rtl':'';});}\n"
 "document.addEventListener('DOMContentLoaded',()=>{let was=isAr();if(was){arHeads();try{render()}catch(e){}}\n"
 "  new MutationObserver(()=>{const now=isAr();if(now===was)return;was=now;try{closeDetail()}catch(e){};arHeads();try{render()}catch(e){}}).observe(document.body,{attributes:true,attributeFilter:['class']});});\n",
 'fast-read-ar', 'Language-aware helpers, Arabic labels, Arabic section headings, re-render on language change', count=1))
ok.append(rep('news', "    <div class=\"c-head${fr(d)?' fast':''}\" style=\"margin-top:8px\">${esc(shortHead(d))}</div>\n    ${fr(d)&&fr(d).do?`<div class=\"c-do${isNoAct(fr(d))?' none':''}\"><b>Next step</b>${esc(fr(d).do)}</div>`:''}",
 "    <div class=\"c-head${fr(d)?' fast':''}\" style=\"margin-top:8px\" dir=\"auto\">${esc(shortHead(d))}</div>\n    ${fr(d)&&fr(d).do?`<div class=\"c-do${isNoAct(fr(d))?' none':''}\" dir=\"auto\"><b>${FL().next}</b>${esc(fr(d).do)}</div>`:''}",
 'fast-read-ar', 'Card: Arabic headline and next step in the Arabic view', count=1))
ok.append(rep('news', "<span class=\"c-more\">Key facts and detail →</span>", "<span class=\"c-more\">${FL().link}</span>", 'fast-read-ar', 'Card link wording follows the language', count=1))
ok.append(rep('news', "    <h3>${esc(shortHead(d))}</h3>", "    <h3 dir=\"auto\">${esc(shortHead(d))}</h3>", 'fast-read-ar', 'Panel headline direction', count=1))
ok.append(rep('news',
 "    ${f?`<div class=\"fx-do${isNoAct(f)?' none':''}\"><span class=\"lab\">Next step</span>${esc(f.do)}</div>\n"
 "    ${f.facts.length?`<div class=\"pf ${accent}\"><div class=\"pf-lab\">Key facts</div><ul class=\"fx-facts\">${f.facts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}\n"
 "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">Why it matters to EH</div><div class=\"pf-val\">${esc(f.why)}</div></div>\n"
 "    ${f.unk?`<div class=\"pf ${accent}\"><div class=\"pf-lab\">Not known yet</div><div class=\"pf-val\">${esc(f.unk)}</div></div>`:''}\n"
 "    <details class=\"fx-more\"><summary>More detail</summary>\n",
 "    ${f?`<div class=\"fx-ar\" dir=\"${isAr()?'rtl':'ltr'}\"><div class=\"fx-do${isNoAct(f)?' none':''}\"><span class=\"lab\">${FL().next}</span>${esc(f.do)}</div>\n"
 "    ${f.facts.length?`<div class=\"pf ${accent}\"><div class=\"pf-lab\">${FL().facts}</div><ul class=\"fx-facts\">${f.facts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}\n"
 "    <div class=\"pf ${accent}\"><div class=\"pf-lab\">${FL().why}</div><div class=\"pf-val\">${esc(f.why)}</div></div>\n"
 "    ${f.unk?`<div class=\"pf ${accent}\"><div class=\"pf-lab\">${FL().unk}</div><div class=\"pf-val\">${esc(f.unk)}</div></div>`:''}</div>\n"
 "    <details class=\"fx-more\"><summary dir=\"auto\">${FL().more}</summary>\n",
 'fast-read-ar', 'Panel: fast-read block in Arabic; the English original stays under "Full text (in English)"', count=1))
ok.append(rep('news', ".fx-more[open]>summary{margin-bottom:10px}",
 ".fx-more[open]>summary{margin-bottom:10px}\n"
 "/* Arabic view (2 Dec 2026): the story cards and the side panel stay on screen */\n"
 "body.ar-mode #sec-corp.eh-en-only:not([style*=\"none\"]),body.ar-mode #sec-gov.eh-en-only:not([style*=\"none\"]){display:block !important}\n"
 "body.ar-mode aside.panel.eh-en-only{display:flex !important}\n"
 "body.ar-mode #sec-corp .legend,body.ar-mode #sec-gov .legend{display:none}\n"
 "body.ar-mode .c-head.fast,body.ar-mode .c-do{text-align:right}body.ar-mode .c-do b{margin-right:0;margin-left:5px}\n"
 "body.ar-mode .fx-ar .fx-facts{padding-left:0;padding-right:18px}",
 'fast-read-ar', 'Arabic view keeps the two card sections and the panel visible', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['news'])
write_change_table(os.path.join(HERE, 'change_table_news_fast_read_ar'), 'Change table — News briefing: Arabic story cards (2 Dec 2026)')
print('applied')
