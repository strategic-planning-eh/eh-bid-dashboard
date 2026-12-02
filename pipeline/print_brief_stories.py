#!/usr/bin/env python3
"""print_brief_stories.py — lists the weekly regulatory stories the monthly briefs cite, with their headlines, and says
which ones still have no translated headline (2 Dec 2026, Youssef: only brief-cited stories are translated; every other
headline stays in the language of its source). Translations live in reg_brief.json under "story_titles".
usage: print_brief_stories.py <gov_news.json> <reg_brief.json> [--month YYYY-MM]   (always exits 0 — it is a report, not a gate)
--month also lists every story dated in that month (id | body | date | language | headline): the reading list for writing
that month's brief, since the feed itself is not kept in the repo."""
import json, sys
try:
    feed = {i['id']: i for i in json.load(open(sys.argv[1], encoding='utf-8')).get('items', [])}
    brief = json.load(open(sys.argv[2], encoding='utf-8'))
except Exception as e:
    print('brief-cited stories: could not read the feed or the brief —', e); sys.exit(0)
tr = brief.get('story_titles') or {}
seen = []
for br in brief.get('briefs', []):
    for x in br.get('by_body', []) + br.get('for_eh', []):
        for r in x.get('refs') or []:
            if (br['month'], r) not in seen: seen.append((br['month'], r))
print(f'brief-cited stories: {len({r for _, r in seen})} cited across {len(brief.get("briefs", []))} briefs')
done = set()
for month, r in seen:
    if r in done: continue
    done.add(r); it = feed.get(r)
    if not it: print(f'  {month} | {r} | no longer in the feed'); continue
    want = 'ar' if it.get('lang') == 'en' else 'en'
    state = 'translated' if (tr.get(r) or {}).get(want) else f'NEEDS {want.upper()} HEADLINE'
    print(f"  {month} | {r} | {it.get('body')} | {it.get('date')} | {it.get('lang')} | {state} | {it.get('title')}")

if '--month' in sys.argv:
    m = sys.argv[sys.argv.index('--month') + 1]
    rows = sorted((i for i in feed.values() if (i.get('date') or i.get('first_seen') or '').startswith(m)), key=lambda i: (i.get('body') or '', i.get('date') or i.get('first_seen') or ''))
    print(f'stories dated {m}: {len(rows)}')
    for i in rows:
        print(f"  {i['id']} | {i.get('body')} | {i.get('date') or 'seen ' + str(i.get('first_seen'))} | {i.get('lang')} | {i.get('source')} | {i.get('title')}")
