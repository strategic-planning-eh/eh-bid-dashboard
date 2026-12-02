# Change table — Environment Fund tab: fast-read shape (2 Dec 2026)

Generated 2026-12-02 09:27 · 3 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | ef | exact | fast-read | New Start here card under the headline tiles | 1 | ✓ |
| 2 | ef | exact | fast-read | Opportunity cards lead with the short line and next step; Start here list rendered from the Now actions | 1 | ✓ |
| 3 | ef | exact | fast-read | Styles | 1 | ✓ |

## Edit detail

### 1. ef — New Start here card under the headline tiles

**Old**
```
 <div class="kstrip" id="kstrip"></div>

```
**New**
```
 <div class="kstrip" id="kstrip"></div>
 <div class="card" id="start"></div>

```

### 2. ef — Opportunity cards lead with the short line and next step; Start here list rendered from the Now actions

**Old**
```
<div><div class="st">${esc(L(o.en,o.ar))}</div><div class="ac"><b>${L('Action','الإجراء')}:</b> ${esc(L(o.action_en,o.action_ar))}</div></div></div>`).join('');
```
**New**
```
<div>${o.short_en?`<div class="st fr-s">${esc(L(o.short_en,o.short_ar||o.short_en))}</div><div class="ac"><b>${L('Next step','الخطوة التالية')}:</b> ${esc(L(o.do_en,o.do_ar||o.do_en))}</div><details class="fr-more"><summary>${L('More detail','تفاصيل أكثر')}</summary><div class="st">${esc(L(o.en,o.ar))}</div><div class="ac"><b>${L('Action','الإجراء')}:</b> ${esc(L(o.action_en,o.action_ar))}</div></
```

### 3. ef — Styles

**Old**
```
.opp .ac b{color:var(--eh-leaf-ink);font-weight:600}
```
**New**
```
.opp .ac b{color:var(--eh-leaf-ink);font-weight:600}
.opp .st.fr-s{font-weight:700;font-size:15px}.fr-more{margin-top:8px}.fr-more>summary{cursor:pointer;font-size:12.5px;font-weight:600;color:var(--eh-sea)}.fr-more .st{margin-top:8px;color:var(--eh-ink-2)}
.fr-start{margin:8px 0 0;padding-inline-start:22px}.fr-start li{padding:9px 0;border-bottom:1px solid var(--eh-line)}.fr-start li:last-child{b
```
