"""patch_pif_fast_read.py — PIF Strategy 2026–2030 page: fast-read additions (1 Dec 2026, Youssef).

The page was already rewritten in plain language, so its text is left as it is. Two changes:
  1. A "Start here" panel at the top: the five points that matter most for EH, each a fact already on the page
     (with its page citation) followed by a suggested next step. The next steps are Claude's drafts, labelled as suggestions.
  2. Opportunities and threats show the first five; "Show all 10" opens the rest. Nothing is removed.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'pif_strategy_2026_2030.html')
load(P, 'pif')
if 'id="start"' in FILES['pif']: sys.exit('Already applied.')
ok = []
ok.append(rep('pif', '<section class="eh-panel" id="over">',
 '<section class="eh-panel" id="start"><h2 id="start_h"></h2><p class="sub" id="start_p"></p><ol id="startl" class="startl"></ol></section>\n\n<section class="eh-panel" id="over">',
 'fast-read', 'New "Start here" panel above the overview', count=1))
START = r'''  // ---- Start here (fast-read, 1 Dec 2026): five facts already on this page, each with a suggested next step
  const START=[
   {f:["Waste management is in PIF's plan for the first time. PIF does not say which kinds of waste.","إدارة النفايات في خطة الصندوق لأول مرة. الصندوق لا يحدد أي أنواع النفايات."],d:["Ask SIRC which kinds of waste its role covers.","اسأل «سرك» عن أنواع النفايات التي يشملها دورها."],s:"Strategy document p.33"},
   {f:["PIF wants private companies to run and expand its projects.","الصندوق يريد أن تشغّل الشركات الخاصة مشاريعه وتوسّعها."],d:["Mark the PIF-owned companies in EH's client list.","حدّد الشركات المملوكة للصندوق في قائمة عملاء آفاق البيئة."],s:"Strategy document p.23, p.41"},
   {f:["PIF will push its companies to buy from Saudi suppliers.","الصندوق سيدفع شركاته للشراء من مورّدين سعوديين."],d:["Have EH's local-content figures ready for PIF-company tenders.","جهّز أرقام المحتوى المحلي لآفاق البيئة لمنافسات شركات الصندوق."],s:"Strategy document p.41"},
   {f:["Car factories at King Abdullah Economic City are about 50 km from Al-Juhfah.","مصانع السيارات في مدينة الملك عبدالله الاقتصادية على بعد نحو 50 كم من الجحفة."],d:["Contact the car factories there about hazardous-waste collection.","تواصل مع مصانع السيارات هناك بشأن جمع النفايات الخطرة."],s:"Strategy document p.29, p.36"},
   {f:["Red Sea Global buys about $700 million a year from Saudi firms.","البحر الأحمر الدولية تشتري بنحو 700 مليون دولار سنوياً من شركات سعودية."],d:["Check whether EH is a registered Red Sea Global supplier.","تحقّق هل آفاق البيئة مورّد مسجّل لدى البحر الأحمر الدولية."],s:"Strategy document p.56"}];
  document.getElementById('start_h').textContent=P(['Start here: five points for EH','ابدأ من هنا: خمس نقاط لآفاق البيئة']);
  document.getElementById('start_p').textContent=P(['Each fact is already on this page, with its source. The next steps are suggestions drafted for this page, not PIF\'s words.','كل حقيقة موجودة في هذه الصفحة مع مصدرها. الخطوات التالية مقترحات صيغت لهذه الصفحة، وليست من كلام الصندوق.']);
  document.getElementById('startl').innerHTML=START.map(r=>`<li><div class="sf">${P(r.f)} <span class="tiny">${cite(esc(r.s),r.s,'H')}</span></div><div class="sd"><b>${P(['Suggested next step','الخطوة التالية المقترحة'])}</b>${P(r.d)}</div></li>`).join('');
'''
ok.append(rep('pif', "  // ---- T&O\n", START + "  // ---- T&O\n", 'fast-read', 'Render the Start here list (EN/AR, with page citations)', count=1))
ok.append(rep('pif', "  document.getElementById('opps').innerHTML=to(S.opps);document.getElementById('threats').innerHTML=to(S.threats);",
 "  document.getElementById('opps').innerHTML=to(S.opps);document.getElementById('threats').innerHTML=to(S.threats);\n"
 "  ['opps','threats'].forEach(id=>{const ol=document.getElementById(id),n=ol.children.length;let b=document.getElementById(id+'_more');if(n<=5){if(b)b.remove();return;}\n"
 "    if(!b){b=document.createElement('button');b.id=id+'_more';b.className='tomore';ol.after(b);b.onclick=()=>{ol.classList.toggle('cap');lab();};ol.classList.add('cap');}\n"
 "    const lab=()=>{b.textContent=ol.classList.contains('cap')?P(['Show all ','عرض الكل '])+n:P(['Show the first five','عرض أول خمسة']);};lab();});",
 'fast-read', 'Opportunities and threats: first five shown, button opens the rest', count=1))
ok.append(rep('pif', "ol.to{padding-inline-start:20px;margin:0}",
 "ol.to{padding-inline-start:20px;margin:0}"
 ".startl{margin:6px 0 0;padding-inline-start:22px}.startl li{padding:10px 0;border-bottom:1px solid var(--eh-line,#e3e8ee)}.startl li:last-child{border-bottom:0}"
 ".startl .sf{font-weight:600;font-size:15px;line-height:1.5}.startl .sd{margin-top:6px;padding:8px 10px;border-radius:8px;background:var(--eh-tint,#eef4f1);font-size:14px;line-height:1.5}"
 ".startl .sd b{font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--eh-leaf,#2e7d4f);margin-inline-end:8px}"
 "ol.to.cap li:nth-child(n+6){display:none}.tomore{margin-top:8px;font:600 13px inherit;color:var(--eh-sea,#0a6fb8);background:none;border:1px solid var(--eh-line,#d5dde5);border-radius:8px;padding:6px 12px;cursor:pointer}"
 "@media print{ol.to.cap li:nth-child(n+6){display:list-item}.tomore{display:none}}",
 'fast-read', 'Styles for Start here and the five-item cap', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['pif'])
write_change_table(os.path.join(HERE, 'change_table_pif_fast_read'), 'Change table — PIF Strategy page: fast-read additions (1 Dec 2026)')
print('applied')
