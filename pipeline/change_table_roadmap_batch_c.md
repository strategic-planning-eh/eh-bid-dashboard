# Change table — roadmap batch C (slope chart, compare two competitors, guided mode, Clients three questions)

Generated 2026-12-08 14:27 · 20 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | app | exact | slope-compare | app.js: slopeSvc() — service-line share slope chart; cmpCard() — compare two competitors | 1 | ✓ |
| 2 | app | exact | slope-compare | Overview: the slope chart sits under the outcome and trajectory cards | 1 | ✓ |
| 3 | app | exact | slope-compare | Competitors: "Compare two competitors" card opens the tab | 1 | ✓ |
| 4 | js | exact | guided-mode | Hub bridge: {ehhub:"guide"} starts or stops the walk-through; a language change restarts it at the same step | 1 | ✓ |
| 5 | js | exact | guided-mode | eh-shared.js: guided mode (find the blocks, outline one at a time, explain it in the page's own words) | 1 | ✓ |
| 6 | js | exact | guided-mode | EH_SHARED.version 2.3.0 | 1 | ✓ |
| 7 | js | exact | guided-mode | eh-shared.js header: v2.3.0 | 1 | ✓ |
| 8 | css | append | guided-mode | eh-shared.css: guided-mode rules appended (outline, the card, print) | 1 | ✓ |
| 9 | css | exact | guided-mode | eh-shared.css header: v2.3.0 | 1 | ✓ |
| 10 | hub | exact | guided-mode | Hub toolbar: Guide button after Brief | 1 | ✓ |
| 11 | hub | exact | guided-mode | Hub shell: hubGuide() — tells the page on screen to start (or stop) its walk-through | 1 | ✓ |
| 12 | bub | exact | three-questions | Executive view: three question headings added to the chart grid (after the cards in the markup, placed by order) | 1 | ✓ |
| 13 | bub | exact | three-questions | Executive view: "Revenue Bridge · 2025 → 2026" placed under its question (order 21) | 1 | ✓ |
| 14 | bub | exact | three-questions | Executive view: "Client Concentration" placed under its question (order 11) | 1 | ✓ |
| 15 | bub | exact | three-questions | Executive view: "Client Retention · 2025 → 2026" placed under its question (order 22) | 1 | ✓ |
| 16 | bub | exact | three-questions | Executive view: "Sector Mix Shift · share of revenue" placed under its question (order 23) | 1 | ✓ |
| 17 | bub | exact | three-questions | Executive view: "Client Depth vs Value" placed under its question (order 31) | 1 | ✓ |
| 18 | bub | exact | three-questions | Executive view: "Deal-Size Distribution" placed under its question (order 12) | 1 | ✓ |
| 19 | bub | exact | three-questions | Executive view: "Whitespace Shortlist" placed under "Where is the gap?" (order 32) | 1 | ✓ |
| 20 | bub | exact | three-questions | Executive view: styles for the question headings | 1 | ✓ |

## Edit detail

### 1. app — app.js: slopeSvc() — service-line share slope chart; cmpCard() — compare two competitors

**Old**
```
function cardRow(items){
```
**New**
```
// ===================== roadmap X4: slope chart — service-line share of tenders, 2025 → 2026 =====================
function slopeSvc(){
 const a=(BAD.y2025&&BAD.y2025.service_mix)||[], b=(BAD.y2026&&BAD.y2026.service_mix)||[];
 const ta=a.reduce((s,x)=>s+x.count,0), tb=b.reduce((s,x)=>s+x.count,0);
 if(!ta||!tb) return '';
 const names=Array.from(new Set(a.map(x=>x.name).concat(b.map(x=>x.name)))
```

### 2. app — Overview: the slope chart sits under the outcome and trajectory cards

**Old**
```
t2[2025].avg_bidders+' → '+t2[2026].avg_bidders,'']])}</div>
 </div>`;
}
```
**New**
```
t2[2025].avg_bidders+' → '+t2[2026].avg_bidders,'']])}</div>
 </div>
 ${slopeSvc()}`;
}
```

### 3. app — Competitors: "Compare two competitors" card opens the tab

**Old**
```
 <div class="card"><h3>${t('Most frequent competitors (shared tenders with EH)'
```
**New**
```
 ${cmpCard()}
 <div class="card"><h3>${t('Most frequent competitors (shared tenders with EH)'
```

### 4. js — Hub bridge: {ehhub:"guide"} starts or stops the walk-through; a language change restarts it at the same step

**Old**
```
    if(d.ehhub==='brief'){ ehBrief(!!d.on); }

```
**New**
```
    if(d.ehhub==='brief'){ ehBrief(!!d.on); }
    if(d.ehhub==='guide'){ ehGuide(d.on); }
    if(d.ehhub==='lang'&&GUIDE.on){ setTimeout(function(){ var i=GUIDE.i; ehGuide(false); ehGuide(true); guideShow(i); },600); }

```

### 5. js — eh-shared.js: guided mode (find the blocks, outline one at a time, explain it in the page's own words)

**Old**
```
  window.ehBrief=ehBrief;

```
**New**
```
  window.ehBrief=ehBrief;

  /* 2d. Guided "read this page" mode (8 Dec 2026, roadmap L5): opt-in. One block at a time is outlined and scrolled
     into view; a small card says what it is in the page's own words (data-guide, else its caption or note). */
  var GUIDE={on:false,i:0,steps:[],card:null,
    sel:'[data-guide],#start,#starthere,.fr-start,#kstrip,.kstrip,#kpis,.kpis,#kpiBar,.kpi-bar,#kb
```

### 6. js — EH_SHARED.version 2.3.0

**Old**
```
window.EH_SHARED={version:'2.2.0',brief:ehBrief,
```
**New**
```
window.EH_SHARED={version:'2.3.0',brief:ehBrief,guide:ehGuide,
```

### 7. js — eh-shared.js header: v2.3.0

**Old**
```
/* eh-shared.js — EH Hub shared behaviour layer · v2.2.0 · 2026-12-08 (
```
**New**
```
/* eh-shared.js — EH Hub shared behaviour layer · v2.3.0 · 2026-12-08 (v2.3.0 adds guided mode: {ehhub:'guide'} or window.ehGuide(); 
```

### 8. css — eh-shared.css: guided-mode rules appended (outline, the card, print)

**Old**
```

```
**New**
```

/* ---- Guided mode (v2.3.0, roadmap L5): one block outlined at a time; the card sits at the bottom of the screen. ---- */
.eh-guide-on{outline:3px solid var(--eh-sea) !important;outline-offset:5px;border-radius:var(--eh-r-panel);scroll-margin:90px}
@media (prefers-reduced-motion:no-preference){.eh-guide-on{animation:ehGuidePulse var(--eh-dur-3) var(--eh-ease) 1}}
@keyframes ehGuidePulse{0%{outli
```

### 9. css — eh-shared.css header: v2.3.0

**Old**
```
/* eh-shared.css — EH Hub design system · v2.2.0 · 2026-12-08 (brief mode)
```
**New**
```
/* eh-shared.css — EH Hub design system · v2.3.0 · 2026-12-08 (brief mode, guided mode)
```

### 10. hub — Hub toolbar: Guide button after Brief

**Old**
```
  <button onclick="hubPrint()" title="Print or save this view as PDF"
```
**New**
```
  <button id="guidebtn" class="hbtn" onclick="hubGuide()" title="Guide: walk through this page one block at a time" data-tt-en="Guide: walk through the page on screen, one block at a time" data-tt-ar="الدليل: جولة في الصفحة الظاهرة، قسماً قسماً" data-al-en="Guide: walk through this page one block at a time" data-al-ar="الدليل: جولة في هذه الصفحة قسماً قسماً" style="font-size:12.5px;font-weight:700
```

### 11. hub — Hub shell: hubGuide() — tells the page on screen to start (or stop) its walk-through

**Old**
```
window.addEventListener('message',function(e){ if(e.data&&e.data.ehhub==='brief-off') hubBrief(false); });

```
**New**
```
window.addEventListener('message',function(e){ if(e.data&&e.data.ehhub==='brief-off') hubBrief(false); });
// ---- guided mode (8 Dec 2026): walks the page on screen; eh-shared.js does the work, and only when asked ----
function hubGuide(){ var f=hubCurFrame(); if(!f||!f.src) return; try{ f.contentWindow.postMessage({ehhub:'guide'},'*'); }catch(e){} }

```

### 12. bub — Executive view: three question headings added to the chart grid (after the cards in the markup, placed by order)

**Old**
```
      <div id="wsList"></div>
    </div>
  </div>

```
**New**
```
      <div id="wsList"></div>
    </div>
    <div class="eq" style="order:10"><span lang="en">Who pays us most?</span><span lang="ar">من يدفع لنا أكثر؟</span><small><span lang="en">How much of the revenue sits with a few clients, and how big the jobs are.</span><span lang="ar">كم من الإيراد يتركّز لدى عملاء قليلين، وما حجم الأعمال.</span></small></div>
    <div class="eq" style="order:20"><span la
```

### 13. bub — Executive view: "Revenue Bridge · 2025 → 2026" placed under its question (order 21)

**Old**
```
<div class="ecard eh-panel">
      <div class="eh2">Revenue Bridge · 2025 → 2026 
```
**New**
```
<div class="ecard eh-panel" style="order:21">
      <div class="eh2">Revenue Bridge · 2025 → 2026 
```

### 14. bub — Executive view: "Client Concentration" placed under its question (order 11)

**Old**
```
<div class="ecard eh-panel">
      <div class="eh2">Client Concentration 
```
**New**
```
<div class="ecard eh-panel" style="order:11">
      <div class="eh2">Client Concentration 
```

### 15. bub — Executive view: "Client Retention · 2025 → 2026" placed under its question (order 22)

**Old**
```
<div class="ecard eh-panel">
      <div class="eh2">Client Retention · 2025 → 2026 
```
**New**
```
<div class="ecard eh-panel" style="order:22">
      <div class="eh2">Client Retention · 2025 → 2026 
```

### 16. bub — Executive view: "Sector Mix Shift · share of revenue" placed under its question (order 23)

**Old**
```
<div class="ecard eh-panel">
      <div class="eh2">Sector Mix Shift · share of revenue 
```
**New**
```
<div class="ecard eh-panel" style="order:23">
      <div class="eh2">Sector Mix Shift · share of revenue 
```

### 17. bub — Executive view: "Client Depth vs Value" placed under its question (order 31)

**Old**
```
<div class="ecard eh-panel">
      <div class="eh2">Client Depth vs Value 
```
**New**
```
<div class="ecard eh-panel" style="order:31">
      <div class="eh2">Client Depth vs Value 
```

### 18. bub — Executive view: "Deal-Size Distribution" placed under its question (order 12)

**Old**
```
<div class="ecard eh-panel">
      <div class="eh2">Deal-Size Distribution 
```
**New**
```
<div class="ecard eh-panel" style="order:12">
      <div class="eh2">Deal-Size Distribution 
```

### 19. bub — Executive view: "Whitespace Shortlist" placed under "Where is the gap?" (order 32)

**Old**
```
<div class="ecard eh-panel" style="grid-column:1/-1">
      <div class="eh2">Whitespace Shortlist
```
**New**
```
<div class="ecard eh-panel" style="grid-column:1/-1;order:32">
      <div class="eh2">Whitespace Shortlist
```

### 20. bub — Executive view: styles for the question headings

**Old**
```
</style>
</head>
```
**New**
```
.eq{font:600 20px/1.3 var(--eh-display,inherit);margin:18px 0 -4px}.eq small{display:block;font:400 13px/1.5 var(--eh-font,inherit);opacity:.75;margin-top:2px}html[lang=ar] .eq [lang=en],html:not([lang=ar]) .eq [lang=ar]{display:none}
</style>
</head>
```
