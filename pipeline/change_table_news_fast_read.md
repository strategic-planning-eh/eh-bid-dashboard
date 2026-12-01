# Change table — News briefing: fast-read cards (1 Dec 2026)

Generated 2026-12-01 14:53 · 10 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | news | exact | fast-read | Embed the fast-read text and helpers | 1 | ✓ |
| 2 | news | exact | fast-read | Styles for the next-step line, key facts and the More detail toggle | 1 | ✓ |
| 3 | news | exact | fast-read | Card: short headline and the next-step line | 1 | ✓ |
| 4 | news | exact | fast-read | Card link wording | 1 | ✓ |
| 5 | news | exact | fast-read | Table: short headline | 1 | ✓ |
| 6 | news | exact | fast-read | Flagged list: short headline | 1 | ✓ |
| 7 | news | exact | fast-read | Panel: short headline | 1 | ✓ |
| 8 | news | exact | fast-read | Panel: next step, key facts, why it matters and not-known first; the original fields open under More detail | 1 | ✓ |
| 9 | news | exact | fast-read | Panel: close the More detail block after the original fields | 1 | ✓ |
| 10 | news | exact | fast-read | Panel: look up the fast-read text | 1 | ✓ |

## Edit detail

### 1. news — Embed the fast-read text and helpers

**Old**
```

];

const AUDIT = [
```
**New**
```

];
/* Fast-read text for each item (pipeline/news_fast_read.json, 1 Dec 2026). An id that is missing keeps the full layout. */
const FAST = {"C16":{"h":"Acwa profit up 71%; Veolia enters its desalination plants","do":"Decide if EH targets monitoring and operations-support subcontracts at Acwa sites.","facts":["Quarterly profit: SAR 635 million (+71%)","Revenue: SAR 2.2 billion (+33%)","Portfolio:
```

### 2. news — Styles for the next-step line, key facts and the More detail toggle

**Old**
```
.c-head{font-size:13.5px; color:var(--ink-soft); line-height:1.4; font-weight:500}
```
**New**
```
.c-head{font-size:13.5px; color:var(--ink-soft); line-height:1.4; font-weight:500}
.c-head.fast{font-size:14.5px; color:var(--ink); font-weight:700}
.c-do{margin-top:9px; padding:8px 10px; border-radius:8px; background:var(--eh-green-l); color:var(--ink); font-size:12.5px; line-height:1.45}
.c-do b{color:var(--eh-green-d); font-weight:800; margin-right:5px}
.c-do.none{background:transparent; paddi
```

### 3. news — Card: short headline and the next-step line

**Old**
```
    <div class="c-head" style="margin-top:8px">${esc(d.headline)}</div>
```
**New**
```
    <div class="c-head${fr(d)?' fast':''}" style="margin-top:8px">${esc(shortHead(d))}</div>
    ${fr(d)&&fr(d).do?`<div class="c-do${isNoAct(fr(d))?' none':''}"><b>Next step</b>${esc(fr(d).do)}</div>`:''}
```

### 4. news — Card link wording

**Old**
```
<span class="c-more">View full intelligence →</span>
```
**New**
```
<span class="c-more">Key facts and detail →</span>
```

### 5. news — Table: short headline

**Old**
```
<td class="t-head">${esc(d.headline)}</td>
```
**New**
```
<td class="t-head">${esc(shortHead(d))}</td>
```

### 6. news — Flagged list: short headline

**Old**
```
<div class="fr-desc">${esc(d.headline)}</div>
```
**New**
```
<div class="fr-desc">${esc(shortHead(d))}</div>
```

### 7. news — Panel: short headline

**Old**
```
    <h3>${esc(d.headline)}</h3>
```
**New**
```
    <h3>${esc(shortHead(d))}</h3>
```

### 8. news — Panel: next step, key facts, why it matters and not-known first; the original fields open under More detail

**Old**
```
    <div class="pf ${accent}"><div class="pf-lab">What happened</div><div class="pf-val">${esc(d.detail)}</div></div>
```
**New**
```
    ${f?`<div class="fx-do${isNoAct(f)?' none':''}"><span class="lab">Next step</span>${esc(f.do)}</div>
    ${f.facts.length?`<div class="pf ${accent}"><div class="pf-lab">Key facts</div><ul class="fx-facts">${f.facts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
    <div class="pf ${accent}"><div class="pf-lab">Why it matters to EH</div><div class="pf-val">${esc(f.why)}</div></div>
    
```

### 9. news — Panel: close the More detail block after the original fields

**Old**
```
    <div class="pf ${accent}"><div class="pf-lab">What it means for EH</div><div class="pf-val">${esc(d.relevance)}</div></div>
```
**New**
```
    <div class="pf ${accent}"><div class="pf-lab">What it means for EH</div><div class="pf-val">${esc(d.relevance)}</div></div>
    ${f?'</details>':''}
```

### 10. news — Panel: look up the fast-read text

**Old**
```
  const accent = gov?'':'blue';
```
**New**
```
  const accent = gov?'':'blue';
  const f = fr(d);
```
