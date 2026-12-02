# Change table — News briefing: Arabic story cards (2 Dec 2026)

Generated 2026-12-02 09:51 · 6 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | news | exact | fast-read-ar | Language-aware helpers, Arabic labels, Arabic section headings, re-render on language change | 1 | ✓ |
| 2 | news | exact | fast-read-ar | Card: Arabic headline and next step in the Arabic view | 1 | ✓ |
| 3 | news | exact | fast-read-ar | Card link wording follows the language | 1 | ✓ |
| 4 | news | exact | fast-read-ar | Panel headline direction | 1 | ✓ |
| 5 | news | exact | fast-read-ar | Panel: fast-read block in Arabic; the English original stays under "Full text (in English)" | 1 | ✓ |
| 6 | news | exact | fast-read-ar | Arabic view keeps the two card sections and the panel visible | 1 | ✓ |

## Edit detail

### 1. news — Language-aware helpers, Arabic labels, Arabic section headings, re-render on language change

**Old**
```
function fr(d){return FAST[d.id]||null}
function shortHead(d){const f=fr(d);return f&&f.h?f.h:d.headline}
function isNoAct(f){return /^No action/i.test(f.do||'')}

```
**New**
```
function isAr(){return document.body.classList.contains('ar-mode')}
function fr(d){const f=FAST[d.id];if(!f)return null;return isAr()&&f.ar&&f.ar.h?f.ar:f}
function shortHead(d){const f=fr(d);return f&&f.h?f.h:d.headline}
function isNoAct(f){return /^(No action|لا إجراء)/i.test(f.do||'')}
function FL(){return isAr()?{next:'الخطوة التالية',facts:'أهم الحقائق',why:'لماذا يهم آفاق البيئة',unk:'غير مع
```

### 2. news — Card: Arabic headline and next step in the Arabic view

**Old**
```
    <div class="c-head${fr(d)?' fast':''}" style="margin-top:8px">${esc(shortHead(d))}</div>
    ${fr(d)&&fr(d).do?`<div class="c-do${isNoAct(fr(d))?' none':''}"><b>Next step</b>${esc(fr(d).do)}</div>`:''}
```
**New**
```
    <div class="c-head${fr(d)?' fast':''}" style="margin-top:8px" dir="auto">${esc(shortHead(d))}</div>
    ${fr(d)&&fr(d).do?`<div class="c-do${isNoAct(fr(d))?' none':''}" dir="auto"><b>${FL().next}</b>${esc(fr(d).do)}</div>`:''}
```

### 3. news — Card link wording follows the language

**Old**
```
<span class="c-more">Key facts and detail →</span>
```
**New**
```
<span class="c-more">${FL().link}</span>
```

### 4. news — Panel headline direction

**Old**
```
    <h3>${esc(shortHead(d))}</h3>
```
**New**
```
    <h3 dir="auto">${esc(shortHead(d))}</h3>
```

### 5. news — Panel: fast-read block in Arabic; the English original stays under "Full text (in English)"

**Old**
```
    ${f?`<div class="fx-do${isNoAct(f)?' none':''}"><span class="lab">Next step</span>${esc(f.do)}</div>
    ${f.facts.length?`<div class="pf ${accent}"><div class="pf-lab">Key facts</div><ul class="fx-facts">${f.facts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
    <div class="pf ${accent}"><div class="pf-lab">Why it matters to EH</div><div class="pf-val">${esc(f.why)}</div></div>
    
```
**New**
```
    ${f?`<div class="fx-ar" dir="${isAr()?'rtl':'ltr'}"><div class="fx-do${isNoAct(f)?' none':''}"><span class="lab">${FL().next}</span>${esc(f.do)}</div>
    ${f.facts.length?`<div class="pf ${accent}"><div class="pf-lab">${FL().facts}</div><ul class="fx-facts">${f.facts.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
    <div class="pf ${accent}"><div class="pf-lab">${FL().why}</div><div 
```

### 6. news — Arabic view keeps the two card sections and the panel visible

**Old**
```
.fx-more[open]>summary{margin-bottom:10px}
```
**New**
```
.fx-more[open]>summary{margin-bottom:10px}
/* Arabic view (2 Dec 2026): the story cards and the side panel stay on screen */
body.ar-mode #sec-corp.eh-en-only:not([style*="none"]),body.ar-mode #sec-gov.eh-en-only:not([style*="none"]){display:block !important}
body.ar-mode aside.panel.eh-en-only{display:flex !important}
body.ar-mode #sec-corp .legend,body.ar-mode #sec-gov .legend{display:none}
body
```
