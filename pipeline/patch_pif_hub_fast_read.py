"""patch_pif_hub_fast_read.py — PIF Intelligence Hub: "Start here" panel (2 Dec 2026, Youssef).

The page is a ten-section reference on five PIF annual reports; its conclusions sat at the bottom (section 10).
This adds a panel at the top with the five findings that matter most, each one sentence taken from section 10 and each
linking to its section, plus one line saying where to start. No existing text is changed and no EH action is invented:
the page has no EH-action text to base one on.
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'pif_intelligence_hub.html')
load(P, 'hub')
if 'id="starthere"' in FILES['hub']: sys.exit('Already applied.')
go = lambda sec, n: [f' <a href="#{sec}">Section {n} →</a>', f' <a href="#{sec}">القسم {n} ←</a>']
T = {
 'sh_h': ["Start here: five things the reports show", "ابدأ من هنا: خمسة أمور تُظهرها التقارير"],
 'sh_p': ["Short on time? Read section 8 first. It covers waste, recycling and water.", "وقتك ضيق؟ اقرأ القسم 8 أولاً. يتناول النفايات وإعادة التدوير والمياه."],
 'sh_1': ["The fund size fell for the first time in 2025: SAR 3,434 billion to SAR 3,396 billion." + go('aum', 1)[0], "حجم الصندوق تراجع لأول مرة في 2025: من 3,434 مليار ريال إلى 3,396 مليار ريال." + go('aum', 1)[1]],
 'sh_2': ["The average yearly return since 2017 fell to 5.8%. It was 8.7% in 2023." + go('people', 7)[0], "متوسط العائد السنوي منذ 2017 تراجع إلى 5.8%. كان 8.7% في 2023." + go('people', 7)[1]],
 'sh_3': ["Borrowings rose from SAR 197 billion in 2020 to SAR 725 billion in 2025." + go('fin', 5)[0], "القروض ارتفعت من 197 مليار ريال في 2020 إلى 725 مليار ريال في 2025." + go('fin', 5)[1]],
 'sh_4': ["Waste and recycling get a handful of sentences across five reports. SIRC's size is never disclosed." + go('waste', 8)[0], "النفايات وإعادة التدوير لا تحظى إلا بجمل قليلة في خمسة تقارير. حجم «سرك» لا يُفصح عنه أبداً." + go('waste', 8)[1]],
 'sh_5': ["Water is the only environmental theme in every year's operating content." + go('waste', 8)[0], "المياه هي الموضوع البيئي الوحيد في المحتوى التشغيلي لكل عام." + go('waste', 8)[1]],
}
ok = []
ok.append(rep('hub', '<div class="kpis" id="kpis"></div>',
 '<section class="eh-panel" id="starthere"><h2 data-k="sh_h">' + T['sh_h'][0] + '</h2><p class="sub" data-k="sh_p">' + T['sh_p'][0] + '</p><ol class="shl">'
 + ''.join(f'<li data-k="sh_{i}">{T[f"sh_{i}"][0]}</li>' for i in range(1, 6)) + '</ol></section>\n<div class="kpis" id="kpis"></div>',
 'fast-read', 'Start here panel above the headline tiles', count=1))
ok.append(rep('hub', '"f5h": ["Our sector specifically"', ', '.join(json.dumps(k) + ': ' + json.dumps(v, ensure_ascii=False) for k, v in T.items()) + ', "f5h": ["Our sector specifically"',
 'fast-read', 'English and Arabic text for the panel added to the page dictionary', count=1))
ok.append(rep('hub', ".gl{display:block;font-size:13px;color:var(--eh-ink-2);background:var(--eh-tint);border:1px solid var(--eh-line);border-radius:12px;padding:11px 15px;line-height:1.6;margin-bottom:16px}",
 ".gl{display:block;font-size:13px;color:var(--eh-ink-2);background:var(--eh-tint);border:1px solid var(--eh-line);border-radius:12px;padding:11px 15px;line-height:1.6;margin-bottom:16px}\n"
 ".shl{margin:6px 0 0;padding-inline-start:22px}.shl li{padding:9px 0;border-bottom:1px solid var(--eh-line);font-size:15px;font-weight:600;line-height:1.5}.shl li:last-child{border-bottom:0}"
 ".shl a{font-weight:600;font-size:13px;white-space:nowrap;margin-inline-start:6px}", 'fast-read', 'Styles', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['hub'])
write_change_table(os.path.join(HERE, 'change_table_pif_hub_fast_read'), 'Change table — PIF Intelligence Hub: Start here panel (2 Dec 2026)')
print('applied')
