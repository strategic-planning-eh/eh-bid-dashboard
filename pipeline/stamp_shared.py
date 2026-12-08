"""stamp_shared.py — versioned shared files (visualisation roadmap X9, 8 Dec 2026).

The hub's pages all load the same few files (eh-shared.css, eh-shared.js, eh-ar-dashboard.js). Browsers keep those
for a long time, so a fix to one of them used to need a hard refresh on every device. This step runs at publish
time, after every page is built and before the site is sealed: it adds "?v=<fingerprint of the file>" to each
reference in site/*.html. The fingerprint changes only when the file changes, so devices re-download a shared file
exactly when it has changed and never otherwise.

Nothing in hub/ or in the page generators changes — the stamp exists only in the published copy.

    python pipeline/stamp_shared.py --site site
"""
import argparse, hashlib, os, re, sys

SHARED = ['eh-shared.css', 'eh-shared.js', 'eh-ar-dashboard.js']


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', required=True); a = ap.parse_args()
    ver = {}
    for name in SHARED:
        p = os.path.join(a.site, name)
        if os.path.exists(p):
            ver[name] = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:10]
    if not ver:
        sys.exit('stamp_shared: none of %s found in %s — the publish step that copies them must run first.' % (SHARED, a.site))
    # href="eh-shared.css" / src='eh-shared.js' / an older stamp (?v=...) — same folder only, never a full URL
    pat = re.compile(r'''((?:href|src)\s*=\s*)(["'])(%s)(?:\?v=[0-9a-zA-Z.]+)?\2''' % '|'.join(re.escape(n) for n in ver))
    pages = total = 0
    for fn in sorted(os.listdir(a.site)):
        if not fn.lower().endswith('.html'): continue
        p = os.path.join(a.site, fn); s = open(p, encoding='utf-8').read()
        s2, n = pat.subn(lambda m: '%s%s%s?v=%s%s' % (m.group(1), m.group(2), m.group(3), ver[m.group(3)], m.group(2)), s)
        total += n; pages += bool(n)
        if s2 != s:
            open(p, 'w', encoding='utf-8').write(s2)
    print('stamp_shared: %d reference(s) carry a version in %d page(s): %s' % (total, pages, ', '.join('%s?v=%s' % kv for kv in ver.items())))
    if not total:
        sys.exit('stamp_shared: no page references a shared file — the pattern no longer matches; fix before publishing.')


if __name__ == '__main__':
    main()
