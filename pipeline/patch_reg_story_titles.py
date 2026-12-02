"""patch_reg_story_titles.py — Regulatory news: translated headline for stories the monthly brief cites (2 Dec 2026).

Youssef's choice (option 3): weekly headlines stay in the language of their source, except the handful of stories a
monthly brief cites — those get an EH-translated headline shown under the original, labelled "EH translation".
Translations are written when the brief is written and stored in reg_brief.json → "story_titles": {story id: {"en": …, "ar": …}}.
A new workflow step prints the cited stories and flags any that still need a headline.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from patchlib import load, rep, FILES, write_change_table
ROOT = os.path.dirname(HERE)
P = os.path.join(ROOT, 'hub', 'government_news.html'); WF = os.path.join(ROOT, '.github', 'workflows', 'update-dashboard.yml')
load(P, 'gov'); load(WF, 'wf')
if 'function trOf' in FILES['gov']: sys.exit('Already applied.')
ok = []
ok.append(rep('gov', "let BRIEF=null, BRIEF_OPEN=null;",
 "let BRIEF=null, BRIEF_OPEN=null;\n"
 "function trOf(it){const m=BRIEF&&BRIEF.story_titles&&BRIEF.story_titles[it.id];if(!m)return \"\";const want=it.lang===\"en\"?\"ar\":\"en\";const txt=m[want];if(!txt)return \"\";"
 "return `<div class=\"tr\" dir=\"auto\" lang=\"${want}\"><span class=\"trl\">${L(\"EH translation\",\"ترجمة آفاق البيئة\")}</span>${esc(txt)}</div>`;}",
 'story-titles', 'Look up a translated headline for a story the brief cites', count=1))
ok.append(rep('gov', "<a href=\"${esc(it.url)}\" target=\"_blank\" rel=\"noopener\">${esc(it.title)}</a></div><div class=\"meta\">",
 "<a href=\"${esc(it.url)}\" target=\"_blank\" rel=\"noopener\">${esc(it.title)}</a></div>${trOf(it)}<div class=\"meta\">",
 'story-titles', 'Show the translated headline under the original', count=1))
ok.append(rep('gov', ".it .meta{margin-top:5px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}",
 ".it .meta{margin-top:5px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}\n"
 ".it .tr{font-size:13px;line-height:1.5;color:var(--muted);margin-top:3px}.it .tr .trl{font-size:10px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;color:var(--green);margin-inline-end:6px}",
 'story-titles', 'Styles', count=1))
ok.append(rep('wf', "      - name: Add News & Vision 2030 to the Organisations view\n",
 "      - name: List the stories the monthly briefs cite (and any that still need a translated headline)\n"
 "        run: python pipeline/print_brief_stories.py site/gov_news.json pipeline/reg_brief.json || true\n\n"
 "      - name: Add News & Vision 2030 to the Organisations view\n",
 'story-titles', 'Workflow: report brief-cited stories in the build log', count=1))
if not all(ok): sys.exit('ANCHOR MISMATCH — nothing written: ' + str(ok))
open(P, 'w', encoding='utf-8').write(FILES['gov']); open(WF, 'w', encoding='utf-8').write(FILES['wf'])
write_change_table(os.path.join(HERE, 'change_table_reg_story_titles'), 'Change table — Regulatory news: translated headlines for brief-cited stories (2 Dec 2026)')
print('applied')
