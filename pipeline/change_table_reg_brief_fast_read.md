# Change table — Regulatory news: fast-read monthly brief (1 Dec 2026)

Generated 2026-12-01 14:58 · 4 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | gov | exact | fast-read | Styles for the fast-read brief | 1 | ✓ |
| 2 | gov | exact | fast-read | Month headline first; the summary paragraph moves under More detail | 1 | ✓ |
| 3 | gov | exact | fast-read | By body: bullet facts, full text under More detail | 1 | ✓ |
| 4 | gov | exact | fast-read | What it means for EH: next step first, one line of why, full text under More detail | 1 | ✓ |

## Edit detail

### 1. gov — Styles for the fast-read brief

**Old**
```
.bsum{font-size:14px;line-height:1.7;margin:4px 0 10px}
```
**New**
```
.bsum{font-size:14px;line-height:1.7;margin:4px 0 10px}.bhead{font-size:17px;font-weight:700;margin:4px 0 10px;line-height:1.4}.bfacts{margin:4px 0 0;padding-inline-start:18px}.bfacts li{margin:3px 0}.bdo{display:block;font-weight:700;margin:4px 0 2px}.bdo .lab{font-size:10.5px;letter-spacing:.3px;text-transform:uppercase;color:var(--green);margin-inline-end:6px}.bmore{margin:6px 0 0}.bmore>summar
```

### 2. gov — Month headline first; the summary paragraph moves under More detail

**Old**
```
  <div class="bsum" dir="auto">${esc(L(b.summary_en,b.summary_ar))}</div>
```
**New**
```
  ${b.headline_en?`<div class="bhead" dir="auto">${esc(L(b.headline_en,b.headline_ar||b.headline_en))}</div><details class="bmore" style="margin-bottom:10px"><summary>${L('More detail','تفاصيل أكثر')}</summary><div class="bsum" dir="auto">${esc(L(b.summary_en,b.summary_ar))}</div></details>`:`<div class="bsum" dir="auto">${esc(L(b.summary_en,b.summary_ar))}</div>`}
```

### 3. gov — By body: bullet facts, full text under More detail

**Old**
```
<span class="chip body">${esc(bodyOf(x.body).short)}</span> <span dir="auto">${esc(L(x.en,x.ar))}</span> ${refLinks(x.refs)}</div>
```
**New**
```
<span class="chip body">${esc(bodyOf(x.body).short)}</span> ${x.facts_en?`${refLinks(x.refs)}<ul class="bfacts" dir="auto">${L(x.facts_en,x.facts_ar||x.facts_en).map(f=>`<li>${esc(f)}</li>`).join('')}</ul><details class="bmore"><summary>${L('More detail','تفاصيل أكثر')}</summary><div dir="auto">${esc(L(x.en,x.ar))}</div></details>`:`<span dir="auto">${esc(L(x.en,x.ar))}</span> ${refLinks(x.refs)}`
```

### 4. gov — What it means for EH: next step first, one line of why, full text under More detail

**Old**
```
<span class="chip kind-${esc(x.kind)}">${esc(L(...(KINDL[x.kind]||[x.kind,x.kind])))}</span> <span dir="auto">${esc(L(x.en,x.ar))}</span> ${refLinks(x.refs)}</div>
```
**New**
```
<span class="chip kind-${esc(x.kind)}">${esc(L(...(KINDL[x.kind]||[x.kind,x.kind])))}</span> ${x.do_en?`${refLinks(x.refs)}<span class="bdo" dir="auto"><span class="lab">${L('Next step','الخطوة التالية')}</span>${esc(L(x.do_en,x.do_ar||x.do_en))}</span><span dir="auto">${esc(L(x.why_en||'',x.why_ar||x.why_en||''))}</span><details class="bmore"><summary>${L('More detail','تفاصيل أكثر')}</summary><d
```
