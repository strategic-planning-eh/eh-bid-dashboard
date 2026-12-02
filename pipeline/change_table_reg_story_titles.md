# Change table — Regulatory news: translated headlines for brief-cited stories (2 Dec 2026)

Generated 2026-12-02 13:07 · 4 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | gov | exact | story-titles | Look up a translated headline for a story the brief cites | 1 | ✓ |
| 2 | gov | exact | story-titles | Show the translated headline under the original | 1 | ✓ |
| 3 | gov | exact | story-titles | Styles | 1 | ✓ |
| 4 | wf | exact | story-titles | Workflow: report brief-cited stories in the build log | 1 | ✓ |

## Edit detail

### 1. gov — Look up a translated headline for a story the brief cites

**Old**
```
let BRIEF=null, BRIEF_OPEN=null;
```
**New**
```
let BRIEF=null, BRIEF_OPEN=null;
function trOf(it){const m=BRIEF&&BRIEF.story_titles&&BRIEF.story_titles[it.id];if(!m)return "";const want=it.lang==="en"?"ar":"en";const txt=m[want];if(!txt)return "";return `<div class="tr" dir="auto" lang="${want}"><span class="trl">${L("EH translation","ترجمة آفاق البيئة")}</span>${esc(txt)}</div>`;}
```

### 2. gov — Show the translated headline under the original

**Old**
```
<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a></div><div class="meta">
```
**New**
```
<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a></div>${trOf(it)}<div class="meta">
```

### 3. gov — Styles

**Old**
```
.it .meta{margin-top:5px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
```
**New**
```
.it .meta{margin-top:5px;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.it .tr{font-size:13px;line-height:1.5;color:var(--muted);margin-top:3px}.it .tr .trl{font-size:10px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;color:var(--green);margin-inline-end:6px}
```

### 4. wf — Workflow: report brief-cited stories in the build log

**Old**
```
      - name: Add News & Vision 2030 to the Organisations view

```
**New**
```
      - name: List the stories the monthly briefs cite (and any that still need a translated headline)
        run: python pipeline/print_brief_stories.py site/gov_news.json pipeline/reg_brief.json || true

      - name: Add News & Vision 2030 to the Organisations view

```
