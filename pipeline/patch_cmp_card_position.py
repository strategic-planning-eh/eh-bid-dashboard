"""patch_cmp_card_position.py — Bid & Tender → Competitors (8 Dec 2026). Youssef: "the compare 2 competitors move it
after 'most frequent competitors' but before scorecard". Order is now: Most frequent competitors · Compare two
competitors · Competitor scorecard. Refuses to run twice."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, FAILURES, write_change_table
APP = os.path.join(HERE, 'app.js'); load(APP, 'app')
A = " ${cmpCard()}\n <div class=\"card\"><h3>${t('Most frequent competitors (shared tenders with EH)'"
B = " <div class=\"card\"><h3>${t('Competitor scorecard — head-to-head vs EH'"
if A not in FILES['app']: sys.exit('Already applied.')
rep('app', A, A.replace(" ${cmpCard()}\n", ""), 'compare-position', 'Competitors: "Compare two competitors" no longer opens the tab')
rep('app', B, " ${cmpCard()}\n" + B, 'compare-position', 'Competitors: "Compare two competitors" sits after "Most frequent competitors" and before the scorecard')
if FAILURES: print('FAILED:', FAILURES); sys.exit(1)
open(APP, 'w', encoding='utf-8').write(FILES['app'])
write_change_table(os.path.join(HERE, 'change_table_cmp_card_position'), 'Change table — Compare two competitors moved below Most frequent competitors')
print('app.js patched')
