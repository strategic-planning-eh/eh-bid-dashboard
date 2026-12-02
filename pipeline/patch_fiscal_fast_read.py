"""patch_fiscal_fast_read.py — Saudi Government Finances 2026: "Start here" panel (2 Dec 2026, Youssef).

Adds one panel above Key figures: the four actions from section 08 ("What EH should do"), one line each, the two
numbers that explain why, and a link to the full section. The actions are the page's own Business Development
proposals, shortened; none is new. Arabic comes through the page's existing dictionary (ehArFull), so the Arabic
full-mode view shows the same panel. No existing text is changed.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'saudi_fiscal_monitor_2026.html')
load(P, 'fis')
if 'id="starthere"' in FILES['fis']: sys.exit('Already applied.')
T = [
 ("h2", "Start here: four things EH should do", "ابدأ من هنا: أربعة أمور على آفاق البيئة فعلها"),
 ("p", "<b>Why:</b> the gap between government spending and income reached SAR 244.3 billion in January–September. That is the whole amount the Ministry expected for the year. Our year-end estimate is SAR 300–350 billion.",
       "<b>السبب:</b> الفجوة بين إنفاق الحكومة ودخلها بلغت 244.3 مليار ريال في يناير–سبتمبر. هذا كامل المبلغ الذي توقعته الوزارة للعام. تقديرنا لنهاية العام 300–350 مليار ريال."),
 ("li", "<b>Protect cash.</b> Review money owed to EH by government bodies and PIF projects.", "<b>حماية السيولة.</b> راجع المستحقات لآفاق البيئة لدى الجهات الحكومية ومشاريع الصندوق."),
 ("li", "<b>Move the bid pipeline.</b> Bid first on projects marked Continues or Expands in section 07.", "<b>تحويل خط العطاءات.</b> قدّم أولاً على المشاريع المعلَّمة «مستمر» أو «يتوسع» في القسم 07."),
 ("li", "<b>Be ready for spills.</b> Confirm EH is on the response lists of Aramco, Mawani and NCEC.", "<b>الجاهزية للانسكابات.</b> تأكّد من وجود آفاق البيئة في قوائم الاستجابة لدى أرامكو وموانئ والمركز الوطني للرقابة على الالتزام البيئي."),
 ("li", "<b>Secure supplies.</b> Hold more stock of drums, protective equipment, chemicals and spare parts.", "<b>تأمين الإمدادات.</b> زد مخزون البراميل ومعدات الوقاية والمواد الكيميائية وقطع الغيار."),
 ("p", "These are Business Development proposals for discussion, not decisions. <a href=\"#ehplan\">Full detail in section 08 →</a>", "هذه مقترحات إدارة تطوير الأعمال للنقاش، وليست قرارات. <a href=\"#ehplan\">التفاصيل الكاملة في القسم 08 ←</a>"),
]
lis = ''.join(f'<li>{en}</li>' for tag, en, ar in T if tag == 'li')
HTML = ('<!-- ============ START HERE (fast-read, 2 Dec 2026) ============ -->\n<section id="starthere">\n  <div class="wrap">\n'
        f'    <div class="sec-head"><h2>{T[0][1]}</h2></div>\n    <p class="sec-sub">{T[1][1]}</p>\n    <ol class="sh-list">{lis}</ol>\n    <p class="sh-foot">{T[6][1]}</p>\n  </div>\n</section>\n\n')
ok = []
ok.append(rep('fis', '<!-- ============ SECTION 2 — KPI CARDS ============ -->\n<section id="kpis">', HTML + '<!-- ============ SECTION 2 — KPI CARDS ============ -->\n<section id="kpis">',
 'fast-read', 'Start here panel above Key figures', count=1))
entries = ', '.join(json.dumps(en, ensure_ascii=False).replace('</', '<\\/') + ': ' + json.dumps(ar, ensure_ascii=False).replace('</', '<\\/') for tag, en, ar in T)
ok.append(rep('fis', '<script type="application/json" id="ehArFull">{', '<script type="application/json" id="ehArFull">{' + entries + ', ',
 'fast-read', 'Arabic for the panel added to the page dictionary', count=1))
ok.append(rep('fis', "body.ar-mode .eh-en-only{display:none !important}",
 "body.ar-mode .eh-en-only{display:none !important}\n"
 "#starthere .sh-list{margin:6px 0 0;padding-inline-start:24px}#starthere .sh-list li{padding:10px 0;border-bottom:1px solid rgba(128,128,128,.25);font-size:15.5px;line-height:1.55}"
 "#starthere .sh-list li:last-child{border-bottom:0}#starthere .sh-foot{font-size:13px;margin-top:10px;opacity:.85}#starthere .sh-foot a{font-weight:700}",
 'fast-read', 'Styles', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['fis'])
write_change_table(os.path.join(HERE, 'change_table_fiscal_fast_read'), 'Change table — Saudi Government Finances: Start here panel (2 Dec 2026)')
print('applied')
