# Change table — Vision 2030 dashboard: fast-read cards (1 Dec 2026)

Generated 2026-12-01 15:04 · 6 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | v | exact | fast-read | Embed the fast-read text and helpers | 1 | ✓ |
| 2 | v | exact | fast-read | Styles for the short line, Latest list and More detail | 1 | ✓ |
| 3 | v | exact | fast-read | English card: one short line | 1 | ✓ |
| 4 | v | exact | fast-read | Arabic card: one short line | 1 | ✓ |
| 5 | v | exact | fast-read | English drawer: line, Latest, Not known yet; original text under More detail | 1 | ✓ |
| 6 | v | exact | fast-read | Arabic drawer: same structure | 1 | ✓ |

## Edit detail

### 1. v — Embed the fast-read text and helpers

**Old**
```
const OWN_COLORS
```
**New**
```
const FASTV = {"NEOM":{"line":["PIF's Tabuk region, now shifting from a city to AI and industry.","منطقة الصندوق في تبوك، تتحول الآن من مدينة إلى الذكاء الاصطناعي والصناعة."],"latest":[["Oxagon is now the flagship.","أوكساغون هي المشروع الرئيسي الآن."],["World Cup stadium inside The Line shelved (Reuters, 4 Oct 2026).","تعليق ملعب كأس العالم داخل ذا لاين (رويترز، 4 أكتوبر 2026)."],["Budgets cut by
```

### 2. v — Styles for the short line, Latest list and More detail

**Old**
```
.card .desc{font-size:12.5px;color:var(--ink-soft);line-height:1.55;flex:1;}
```
**New**
```
.card .desc{font-size:12.5px;color:var(--ink-soft);line-height:1.55;flex:1;}
  .fv-line{font-size:15px !important;font-weight:600;line-height:1.5;color:var(--ink) !important;}
  .fv-list{margin:0;padding-inline-start:18px;font-size:13.5px;line-height:1.55;}.fv-list li{margin:4px 0;}
  .fv-more{margin:0 0 18px;border-top:1px solid var(--line);padding-top:10px;}.fv-more>summary{cursor:pointer;font-w
```

### 3. v — English card: one short line

**Old**
```
<div class="desc">${p.desc}</div>
```
**New**
```
<div class="desc">${fastLine(p,0,p.desc)}</div>
```

### 4. v — Arabic card: one short line

**Old**
```
<div class="desc">${arTxt(p,'desc')}</div>
```
**New**
```
<div class="desc">${fastLine(p,1,arTxt(p,'desc'))}</div>
```

### 5. v — English drawer: line, Latest, Not known yet; original text under More detail

**Old**
```
    <div class="d-section"><div class="d-desc">${p.desc}</div></div>
    ${noteHtml}
```
**New**
```
    ${fastBlock(p,0,`<div class="d-section"><div class="d-desc">${p.desc}</div></div>${noteHtml}`)}
```

### 6. v — Arabic drawer: same structure

**Old**
```
    <div class="d-section"><div class="d-desc">${arTxt(p,'desc')}</div></div>
    ${noteHtml}
```
**New**
```
    ${fastBlock(p,1,`<div class="d-section"><div class="d-desc">${arTxt(p,'desc')}</div></div>${noteHtml}`)}
```
