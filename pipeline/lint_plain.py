"""lint_plain.py — plain-language check for the published hub (visualisation roadmap X8, 8 Dec 2026).

House rule: everything a reader can see is plain language, in both languages — no internal working codes, no
developer leftovers, no English left inside the Arabic view. This step reads every page in the site folder just
before it is published and stops the build if a page shows something the rule forbids that was not there before.

What it reads on each page
  • the words in the page itself (text, tooltips, button labels) — code and embedded data are skipped
  • every bilingual pair the page's code can write:  t('English','العربية')
  • sentences held in the page's code and in its curated content blocks (the Environment Fund report, the fiscal
    monitor's Arabic edition, Saudi waste, Saudi ports). Live data blocks — the tracker, the stakeholder list — are
    never read: a company or tender name is data, not wording.

What it flags
  code           an internal working code in visible text (decision numbers such as "D4", card numbers such as "E-11",
                 roadmap numbers, the old "cf" / "bc" field names)
  leftover       TODO / TBD / FIXME / lorem ipsum
  jargon         a term the audits asked to spell out (list in plain_language_rules.json)
  untranslated   a bilingual pair whose Arabic side is the English sentence again

Known items: pipeline/plain_language_known.json lists what was already on the pages when the check was introduced
(page · rule · text). Those are reported but do not stop the build; anything new does. Clearing the backlog is a
matter of fixing the page and deleting the line. To accept the current state as known (after a deliberate review):

    python pipeline/lint_plain.py --site site --update-known

Pages built from live market data (rules file: "report_only_pages") are reported, never blocking — a tender title
typed by a government buyer must not be able to stop the hourly publish.
"""
import argparse, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
RULES_PATH = os.path.join(HERE, 'plain_language_rules.json')
KNOWN_PATH = os.path.join(HERE, 'plain_language_known.json')
AR = re.compile(r'[؀-ۿ]')
T_PAIR = re.compile(r"""\bt\(\s*'((?:[^'\\\n]|\\.)*)'\s*,\s*'((?:[^'\\\n]|\\.)*)'\s*\)""")
ATTRS = re.compile(r"""\b(title|aria-label|placeholder|alt|data-en|data-ar|data-tt-en|data-tt-ar)\s*=\s*("([^"]*)"|'([^']*)')""", re.I)


def visible_text(page):
    """Words in the markup itself: scripts, styles, comments and tags removed; reader-facing attributes kept."""
    body = re.sub(r'<!--.*?-->', ' ', page, flags=re.S)
    body = re.sub(r'<(script|style|template|svg)\b.*?</\1\s*>', ' ', body, flags=re.S | re.I)
    out = [m.group(3) if m.group(3) is not None else m.group(4) for m in ATTRS.finditer(body)]
    out += re.split(r'<[^>]+>', body)
    return [re.sub(r'\s+', ' ', html.unescape(x)).strip() for x in out if x and x.strip()]


def pairs(page):
    scripts = re.findall(r'<script\b(?![^>]*\bsrc=)(?![^>]*application/json)[^>]*>(.*?)</script\s*>', page, flags=re.S | re.I)
    return [(a.replace("\\'", "'"), b.replace("\\'", "'")) for s in scripts for a, b in T_PAIR.findall(s)]


LIT = re.compile(r"""'((?:[^'\\\n]|\\.){12,})'|"((?:[^"\\\n]|\\.){12,})"|`((?:[^`\\]|\\.){12,})`""")
CODEISH = re.compile(r'[;{}=<>]|=>|\bfunction\b|\breturn\b|^\s*[.#\[]|px\b|\bvar\(')


def sentences(page, fn, rules):
    """Sentence-like text the page's own code and curated content blocks can put on screen (three words or more).
    Embedded live data (the tracker, the stakeholder list) is not read: only the JSON blocks named in the rules file."""
    out = []
    for m in re.finditer(r'<script\b([^>]*)>(.*?)</script\s*>', page, flags=re.S | re.I):
        attrs, body = m.group(1), m.group(2)
        if re.search(r'\bsrc\s*=', attrs): continue
        if 'application/json' in attrs:
            bid = re.search(r'id\s*=\s*["\']([^"\']+)', attrs)
            if not bid or (fn + '#' + bid.group(1)) not in rules.get('curated_json_blocks', []): continue
            try: data = json.loads(body)
            except Exception: continue
            stack = [data]
            while stack:
                x = stack.pop()
                if isinstance(x, str): out.append(x)
                elif isinstance(x, dict): stack.extend(x.values())
                elif isinstance(x, list): stack.extend(x)
        else:
            for g in LIT.findall(body):
                lit = g[0] or g[1] or g[2]
                if not CODEISH.search(lit): out.append(lit.replace("\\'", "'").replace('\\"', '"'))
    return [re.sub(r'\s+', ' ', x).strip() for x in out if len(re.findall(r'[A-Za-z]{2,}', x)) >= 3]


def check(site, rules):
    rx = {k: [re.compile(p) for p in v] for k, v in rules['patterns'].items()}
    same_ok = set(rules.get('same_in_both_languages_ok', []))
    found = []
    for fn in sorted(os.listdir(site)):
        if not fn.lower().endswith('.html'): continue
        raw = open(os.path.join(site, fn), encoding='utf-8', errors='replace').read()
        if 'id="ehseal"' in raw or len(raw) < 200: continue            # already sealed / stub: nothing readable
        prs = pairs(raw)
        texts = visible_text(raw) + [en for en, _ in prs] + sentences(raw, fn, rules)
        seen = set()
        for txt in texts:
            if AR.search(txt) and not re.search(r'[A-Za-z]{2}', txt): continue
            for rule, pats in rx.items():
                for p in pats:
                    for m in p.finditer(txt):
                        key = (fn, rule, m.group(0))
                        if key in seen: continue
                        seen.add(key)
                        i = max(0, m.start() - 45)
                        found.append({'page': fn, 'rule': rule, 'text': m.group(0), 'where': txt[i:m.end() + 45]})
        for en, ar in prs:
            if en != ar or AR.search(ar): continue
            words = re.findall(r'[A-Za-z]{3,}', en)
            if len(words) < 2 or en in same_ok: continue               # single words and names are usually the same in both
            key = (fn, 'untranslated', en)
            if key in seen: continue
            seen.add(key); found.append({'page': fn, 'rule': 'untranslated', 'text': en, 'where': en[:120]})
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', required=True); ap.add_argument('--update-known', action='store_true')
    ap.add_argument('--report', help='write the full list here as JSON (kept as a build artefact)')
    a = ap.parse_args()
    rules = json.load(open(RULES_PATH, encoding='utf-8'))
    found = check(a.site, rules)
    alias = rules.get('page_aliases', {})                              # index.html is EH_Hub.html, etc.
    for f in found: f['page'] = alias.get(f['page'], f['page'])
    uniq = {}
    for f in found: uniq.setdefault((f['page'], f['rule'], f['text']), f)
    found = list(uniq.values())
    if a.update_known:
        keep = sorted([[f['page'], f['rule'], f['text']] for f in found])
        json.dump({'note': 'Items already on the pages when the check was introduced or last reviewed. Fix the page, then delete the line.',
                   'known': keep}, open(KNOWN_PATH, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        print('lint_plain: %d item(s) recorded as known.' % len(keep)); return
    known = set(tuple(x) for x in json.load(open(KNOWN_PATH, encoding='utf-8'))['known']) if os.path.exists(KNOWN_PATH) else set()
    soft = set(rules.get('report_only_pages', []))
    new = [f for f in found if (f['page'], f['rule'], f['text']) not in known]
    block = [f for f in new if f['page'] not in soft]
    if a.report:
        json.dump({'blocking': block, 'new_report_only': [f for f in new if f['page'] in soft],
                   'known_still_present': len(found) - len(new)}, open(a.report, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('lint_plain: %d item(s) found · %d known · %d new on live-data pages (reported only) · %d new and blocking'
          % (len(found), len(found) - len(new), len(new) - len(block), len(block)))
    for f in new:
        print('  %s %-12s %-22s %s  …%s…' % ('STOP' if f['page'] not in soft else 'note', f['rule'], f['page'][:22], f['text'][:40], f['where'][:110]))
    if block:
        sys.exit('\nPlain-language check failed: the item(s) marked STOP are new. Reword them on the page (or, if one is '
                 'a genuine name, add it to pipeline/plain_language_rules.json), then publish again.')


if __name__ == '__main__':
    main()
