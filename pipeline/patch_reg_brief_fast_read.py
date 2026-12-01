"""patch_reg_brief_fast_read.py — Regulatory news: fast-read monthly brief (1 Dec 2026, Youssef).

The monthly brief shows a short month headline, bullet facts per body, and for each 'What it means for EH' point a
bold "Next step" line followed by one line of why. The full paragraphs stay available under "More detail".
Fields are optional in pipeline/reg_brief.json (headline_*, facts_*, do_*, why_*); a brief without them renders as before.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
P = os.path.join(HERE, '..', 'hub', 'government_news.html')
load(P, 'gov')
if 'bfacts' in FILES['gov']: sys.exit('Already applied.')
ok = []
ok.append(rep('gov', ".bsum{font-size:14px;line-height:1.7;margin:4px 0 10px}",
 ".bsum{font-size:14px;line-height:1.7;margin:4px 0 10px}.bhead{font-size:17px;font-weight:700;margin:4px 0 10px;line-height:1.4}"
 ".bfacts{margin:4px 0 0;padding-inline-start:18px}.bfacts li{margin:3px 0}.bdo{display:block;font-weight:700;margin:4px 0 2px}"
 ".bdo .lab{font-size:10.5px;letter-spacing:.3px;text-transform:uppercase;color:var(--green);margin-inline-end:6px}"
 ".bmore{margin:6px 0 0}.bmore>summary{cursor:pointer;font-size:12px;font-weight:600;color:var(--blue)}.bmore>div{margin-top:6px;color:var(--muted)}"
 "@media print{.bmore>*{display:block!important}}", 'fast-read', 'Styles for the fast-read brief', count=1))
ok.append(rep('gov', "  <div class=\"bsum\" dir=\"auto\">${esc(L(b.summary_en,b.summary_ar))}</div>",
 "  ${b.headline_en?`<div class=\"bhead\" dir=\"auto\">${esc(L(b.headline_en,b.headline_ar||b.headline_en))}</div><details class=\"bmore\" style=\"margin-bottom:10px\"><summary>${L('More detail','تفاصيل أكثر')}</summary><div class=\"bsum\" dir=\"auto\">${esc(L(b.summary_en,b.summary_ar))}</div></details>`:`<div class=\"bsum\" dir=\"auto\">${esc(L(b.summary_en,b.summary_ar))}</div>`}",
 'fast-read', 'Month headline first; the summary paragraph moves under More detail', count=1))
ok.append(rep('gov', "<span class=\"chip body\">${esc(bodyOf(x.body).short)}</span> <span dir=\"auto\">${esc(L(x.en,x.ar))}</span> ${refLinks(x.refs)}</div>",
 "<span class=\"chip body\">${esc(bodyOf(x.body).short)}</span> ${x.facts_en?`${refLinks(x.refs)}<ul class=\"bfacts\" dir=\"auto\">${L(x.facts_en,x.facts_ar||x.facts_en).map(f=>`<li>${esc(f)}</li>`).join('')}</ul><details class=\"bmore\"><summary>${L('More detail','تفاصيل أكثر')}</summary><div dir=\"auto\">${esc(L(x.en,x.ar))}</div></details>`:`<span dir=\"auto\">${esc(L(x.en,x.ar))}</span> ${refLinks(x.refs)}`}</div>",
 'fast-read', 'By body: bullet facts, full text under More detail', count=1))
ok.append(rep('gov', "<span class=\"chip kind-${esc(x.kind)}\">${esc(L(...(KINDL[x.kind]||[x.kind,x.kind])))}</span> <span dir=\"auto\">${esc(L(x.en,x.ar))}</span> ${refLinks(x.refs)}</div>",
 "<span class=\"chip kind-${esc(x.kind)}\">${esc(L(...(KINDL[x.kind]||[x.kind,x.kind])))}</span> ${x.do_en?`${refLinks(x.refs)}<span class=\"bdo\" dir=\"auto\"><span class=\"lab\">${L('Next step','الخطوة التالية')}</span>${esc(L(x.do_en,x.do_ar||x.do_en))}</span><span dir=\"auto\">${esc(L(x.why_en||'',x.why_ar||x.why_en||''))}</span><details class=\"bmore\"><summary>${L('More detail','تفاصيل أكثر')}</summary><div dir=\"auto\">${esc(L(x.en,x.ar))}</div></details>`:`<span dir=\"auto\">${esc(L(x.en,x.ar))}</span> ${refLinks(x.refs)}`}</div>",
 'fast-read', 'What it means for EH: next step first, one line of why, full text under More detail', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['gov'])
write_change_table(os.path.join(HERE, 'change_table_reg_brief_fast_read'), 'Change table — Regulatory news: fast-read monthly brief (1 Dec 2026)')
print('applied')
