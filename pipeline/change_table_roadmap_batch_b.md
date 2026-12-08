# Change table — roadmap batch B (brief mode, headline-number drill-down, style guide link)

Generated 2026-12-08 14:09 · 20 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | js | exact | brief-mode | eh-shared.js header: v2.2.0 | 1 | ✓ |
| 2 | js | exact | brief-mode | Hub bridge: {ehhub:"brief"} switches brief mode; a language or theme change re-marks the page | 1 | ✓ |
| 3 | js | exact | brief-mode | anchor check (no change) | 1 | ✓ |
| 4 | js | exact | brief-mode | eh-shared.js: brief mode (mark the summary blocks, hide the rest, restore on exit); EH_SHARED.version 2.2.0 | 1 | ✓ |
| 5 | css | append | brief-mode | eh-shared.css: brief-mode rules appended (hide unmarked siblings, release fixed-height layouts, the notice bar) | 1 | ✓ |
| 6 | css | exact | brief-mode | eh-shared.css header: v2.2.0 | 1 | ✓ |
| 7 | hub | exact | brief-mode | Hub toolbar: Brief button before Print | 1 | ✓ |
| 8 | hub | exact | brief-mode | Hub shell: hubBrief() — remembers the choice, tells every open page, listens for "Show full page" | 1 | ✓ |
| 9 | hub | exact | style-guide | What's New panel: link to the style guide page | 1 | ✓ |
| 10 | hub | exact | brief-mode | Hub shell: pressed state of the Brief button | 1 | ✓ |
| 11 | ba | exact | drill-down | bid_analytics2.py: kpi_rows — the tender keys behind each headline number, per year scope | 1 | ✓ |
| 12 | app | exact | drill-down | kc(): optional drill key makes the tile a button that opens its tenders in All Tenders | 1 | ✓ |
| 13 | app | exact | drill-down | rKPI(): win rate → the awarded tenders; tendered value → the priced tenders; open pipeline → the pending tenders; tenders tracked → all | 1 | ✓ |
| 14 | app | exact | drill-down | rKPI(): average participants → the tenders with a recorded number of bidders | 1 | ✓ |
| 15 | app | exact | drill-down | rKPI(): bid selectivity → the tenders the committee ruled on | 1 | ✓ |
| 16 | app | exact | drill-down | rKPI(): median tender → the priced tenders | 1 | ✓ |
| 17 | app | exact | drill-down | All Tenders notice: names the headline number the list belongs to | 1 | ✓ |
| 18 | app | exact | drill-down | jumpTo(): a jump from the What's New strip clears the headline-number label | 1 | ✓ |
| 19 | app | exact | brief-mode | Executive Summary: the three opening sentences are marked as the page's brief | 1 | ✓ |
| 20 | gen | exact | drill-down | Bid & Tender skin: clickable headline tiles (hover, focus, "See the N tenders" line) | 1 | ✓ |

## Edit detail

### 1. js — eh-shared.js header: v2.2.0

**Old**
```
/* eh-shared.js — EH Hub shared behaviour layer · v2.1.0 · 2026-11-09 (v2.0.0 2026-10-12; v1.1.0 2026-09-08)

```
**New**
```
/* eh-shared.js — EH Hub shared behaviour layer · v2.2.0 · 2026-12-08 (v2.1.0 2026-11-09; v2.0.0 2026-10-12; v1.1.0 2026-09-08)
   v2.2.0: brief mode — {ehhub:'brief',on:true|false} or window.ehBrief(true|false) shows only the page's summary panel and headline numbers.

```

### 2. js — Hub bridge: {ehhub:"brief"} switches brief mode; a language or theme change re-marks the page

**Old**
```
    if(d.ehhub==='print'){ ehPrint(); }

```
**New**
```
    if(d.ehhub==='print'){ ehPrint(); }
    if(d.ehhub==='brief'){ ehBrief(!!d.on); }
    if((d.ehhub==='lang'||d.ehhub==='theme')&&BRIEF.on){ setTimeout(briefMark,450); }

```

### 3. js — anchor check (no change)

**Old**
```
  /* when embedded, adopt the hub's current language and theme on load without waiting for a click */

```
**New**
```
  /* when embedded, adopt the hub's current language and theme on load without waiting for a click */

```

### 4. js — eh-shared.js: brief mode (mark the summary blocks, hide the rest, restore on exit); EH_SHARED.version 2.2.0

**Old**
```
  ready(syncStamp);
  window.EH_SHARED={version:'2.1.0',print:ehPrint,
```
**New**
```
  ready(syncStamp);

  /* 2c. Brief mode (8 Dec 2026, roadmap L8): only the summary panel and the headline numbers.
     The summary blocks are found by selector (or data-brief); each one and every container leading to it is marked,
     and the stylesheet hides the unmarked siblings along the way. Nothing is removed or rewritten. */
  var BRIEF={on:false,obs:null,timer:null,undo:null,
    sel:'[d
```

### 5. css — eh-shared.css: brief-mode rules appended (hide unmarked siblings, release fixed-height layouts, the notice bar)

**Old**
```

```
**New**
```

/* ---- Brief mode (v2.2.0, roadmap L8): only the summary panel and headline numbers. eh-shared.js marks what stays. ---- */
html.eh-brief .eh-brief-path>*:not(.eh-brief-path):not(.eh-brief-keep):not(script):not(style):not(link){display:none !important}
html.eh-brief:not(.eh-brief-none),html.eh-brief:not(.eh-brief-none) body{height:auto !important;min-height:0 !important;overflow:visible !importa
```

### 6. css — eh-shared.css header: v2.2.0

**Old**
```
/* eh-shared.css — EH Hub design system · v2.1.0 · 2026-11-09 (print rules) · v2.0.0 · 2026-10-12
```
**New**
```
/* eh-shared.css — EH Hub design system · v2.2.0 · 2026-12-08 (brief mode) · v2.1.0 · 2026-11-09 (print rules) · v2.0.0 · 2026-10-12
```

### 7. hub — Hub toolbar: Brief button before Print

**Old**
```
  <button onclick="hubPrint()" title="Print or save this view as PDF"
```
**New**
```
  <button id="briefbtn" class="hbtn" onclick="hubBrief()" aria-pressed="false" title="Brief mode: summary and headline numbers only" data-tt-en="Brief mode: show only each page's summary and headline numbers" data-tt-ar="العرض المختصر: خلاصة كل صفحة وأرقامها الرئيسية فقط" data-al-en="Brief mode: summary and headline numbers only" data-al-ar="العرض المختصر: الخلاصة والأرقام الرئيسية فقط" style="fon
```

### 8. hub — Hub shell: hubBrief() — remembers the choice, tells every open page, listens for "Show full page"

**Old**
```
// ---- print / save as PDF: the frame on screen, prepared for paper by eh-shared.js (9 Nov 2026) ----

```
**New**
```
// ---- brief mode (8 Dec 2026): every page shows only its summary and headline numbers; eh-shared.js does the work ----
var hubB=false;
try{ hubB=localStorage.getItem('ehhub.brief')==='1'; }catch(e){}
function bcastBrief(){
  var b=document.getElementById('briefbtn'); if(b){ b.setAttribute('aria-pressed',hubB?'true':'false'); b.classList.toggle('on',hubB); }
  document.querySelectorAll('iframe').
```

### 9. hub — What's New panel: link to the style guide page

**Old**
```
  <div class="wnfresh" id="wnfresh"></div>

```
**New**
```
  <div class="wnfresh" id="wnfresh"></div>
  <a class="wnguide" href="style_guide.html" target="_blank" rel="noopener" style="display:block;margin:2px 18px 8px;font-size:12.5px;font-weight:600;color:var(--eh-sea-ink,#00609E);text-decoration:none"><span class="tl" data-en="Style guide: how the hub is meant to look and read →" data-ar="دليل الأسلوب: كيف يُفترض أن تبدو المنصة وتُقرأ ←">Style guide: h
```

### 10. hub — Hub shell: pressed state of the Brief button

**Old**
```
</style>
</head>
```
**New**
```
#briefbtn.on{background:var(--eh-sea,#0072BB) !important;color:#fff !important;border-color:var(--eh-sea,#0072BB) !important}
</style>
</head>
```

### 11. ba — bid_analytics2.py: kpi_rows — the tender keys behind each headline number, per year scope

**Old**
```
    out['bidlist']=bidlist

```
**New**
```
    out['bidlist']=bidlist

    # ---- the tenders behind each headline number (roadmap X5, 8 Dec 2026). Same expressions as the kpi block above,
    #      so a tile and the list it opens cannot disagree. Keys are '<year>-<sn>', as the All Tenders list uses. ----
    _k=lambda b:'%s-%s'%(b['year'],b['sn'])
    _open=[b for b in bids if not b.get('decided') and (b.get('status') or '')!='Cancelled'
```

### 12. app — kc(): optional drill key makes the tile a button that opens its tenders in All Tenders

**Old**
```
function kc(v,l,d,cls){return `<div class="kc"><div class="v ${cls||''}">${v}</div><div class="l">${l}</div>${d?`<div class="d">${d}</div>`:''}</div>`;}
```
**New**
```
/* 8 Dec 2026 (roadmap X5): a tile with a `drill` key opens the tenders behind its number. The lists come from the
   pipeline (BA.kpi_rows); where a build has none, the tile is a plain tile. */
function kpiRows(key){var r=(BA.kpi_rows||{})[key];return (r&&r.length)?r:null;}
function kpiDrill(key,label){var r=kpiRows(key);if(!r)return;TF.year='all';TF.outcome='all';TF.platform='all';TF.svc='all';T
```

### 13. app — rKPI(): win rate → the awarded tenders; tendered value → the priced tenders; open pipeline → the pending tenders; tenders tracked → all

**Old**
```
 kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),(k.win_rate>=50?'g':'r')+' hero')+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'),'hero')+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'),'hero')+
 kc(k.total,t('Tenders t
```
**New**
```
 kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),(k.win_rate>=50?'g':'r')+' hero','awarded')+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'),'hero','with_value')+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'),'hero','op
```

### 14. app — rKPI(): average participants → the tenders with a recorded number of bidders

**Old**
```
 kc(k.avg_bidders,t('Avg participants / tender','متوسط المشاركين بالمنافسة'),t('max ','الأقصى ')+k.max_bidders)+
```
**New**
```
 kc(k.avg_bidders,t('Avg participants / tender','متوسط المشاركين بالمنافسة'),t('max ','الأقصى ')+k.max_bidders,'','with_bidders')+
```

### 15. app — rKPI(): bid selectivity → the tenders the committee ruled on

**Old**
```
k.committee_accept+'/'+k.committee_total+t(' accepted',' مقبولة'))+
```
**New**
```
k.committee_accept+'/'+k.committee_total+t(' accepted',' مقبولة'),'','committee')+
```

### 16. app — rKPI(): median tender → the priced tenders

**Old**
```
t('Median tender','وسيط قيمة المنافسة'),t('typical size','الحجم النموذجي'));}
```
**New**
```
t('Median tender','وسيط قيمة المنافسة'),t('typical size','الحجم النموذجي'),'','with_value');}
```

### 17. app — All Tenders notice: names the headline number the list belongs to

**Old**
```
<b>${t('Showing the '+TF.only.size+' tender(s) flagged since '+(NTF.when||'your last visit'),'عرض '+TF.only.size+' منافسة/منافسات مُعلَّمة منذ '+(NTF.when||'آخر زيارة'))}</b>
```
**New**
```
<b>${TF.onlyWhy?t('Showing the '+TF.only.size+' tenders behind “'+TF.onlyWhy+'”','عرض '+TF.only.size+' منافسة وراء «'+TF.onlyWhy+'»'):t('Showing the '+TF.only.size+' tender(s) flagged since '+(NTF.when||'your last visit'),'عرض '+TF.only.size+' منافسة/منافسات مُعلَّمة منذ '+(NTF.when||'آخر زيارة'))}</b>
```

### 18. app — jumpTo(): a jump from the What's New strip clears the headline-number label

**Old**
```
TF.q='';TF.only=new Set(keys);renderTenders();}
```
**New**
```
TF.q='';TF.only=new Set(keys);TF.onlyWhy=null;renderTenders();}
```

### 19. app — Executive Summary: the three opening sentences are marked as the page's brief

**Old**
```
 return `<div class="excov" style="font-size:13.5px;line-height:1.7"><b>${t('In three sentences','في ثلاث جمل')}</b>
```
**New**
```
 return `<div class="excov" id="ex-opening" data-brief style="font-size:13.5px;line-height:1.7"><b>${t('In three sentences','في ثلاث جمل')}</b>
```

### 20. gen — Bid & Tender skin: clickable headline tiles (hover, focus, "See the N tenders" line)

**Old**
```
@media print{#nav .navgrp{display:none}#nav .navsub a:not(.on){display:none}}

```
**New**
```
@media print{#nav .navgrp{display:none}#nav .navsub a:not(.on){display:none}}
/* headline tiles that open their tenders (roadmap X5) */
.kc.kcd{cursor:pointer;transition:transform var(--eh-dur-1) var(--eh-ease),box-shadow var(--eh-dur-1) var(--eh-ease),border-color var(--eh-dur-1) var(--eh-ease)}
.kc.kcd:hover,.kc.kcd:focus-visible{transform:translateY(-2px);border-color:var(--eh-sea);box-shadow:0
```
