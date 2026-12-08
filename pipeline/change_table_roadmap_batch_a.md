# Change table — roadmap batch A (hero tiles, four menus)

Generated 2026-12-08 13:02 · 4 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | app | exact | hero-tiles | rKPI(): win rate, total tendered value, open pipeline first, marked hero | 1 | ✓ |
| 2 | app | exact | four-menus | rNav(): four menus on the top row, the open menu's tabs on the second row | 1 | ✓ |
| 3 | app | exact | four-menus | go(): redraws the two-row nav (only the open menu's tabs exist in the page), sections toggle as before | 1 | ✓ |
| 4 | gen | exact | four-menus | Bid & Tender skin: styles for the menu row and the tab row (light, dark, phone scroll, print) | 1 | ✓ |

## Edit detail

### 1. app — rKPI(): win rate, total tendered value, open pipeline first, marked hero

**Old**
```
 kc(k.total,t('Tenders tracked','المنافسات المتتبَّعة'),exScopeLabel())+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'))+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'))+
 kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),
```
**New**
```
 kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),(k.win_rate>=50?'g':'r')+' hero')+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'),'hero')+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'),'hero')+
 kc(k.total,t('Tenders t
```

### 2. app — rNav(): four menus on the top row, the open menu's tabs on the second row

**Old**
```
function rNav(){$('nav').innerHTML=TABS.map(([id,en,ar])=>`<a id="t-${id}" class="${curTab==id?'on':''}" onclick="go('${id}')">${t(en,ar)}${ntfTab(id)?`<span class="ntf">${ntfTab(id)}</span>`:''}</a>`).join('');}
```
**New**
```
/* 8 Dec 2026 (roadmap N4): 12 tabs in 4 menus. The top row is the menus; the second row is the tabs of the open menu.
   A tab id that is in no menu still shows, in the last menu, so a new tab can never go missing. */
const TABGROUPS=[
 ['g-overview','Overview','نظرة عامة',['overview','executive','winloss']],
 ['g-pipeline','Pipeline & Pricing','المنافسات والتسعير',['pipeline','pricing','funnel',
```

### 3. app — go(): redraws the two-row nav (only the open menu's tabs exist in the page), sections toggle as before

**Old**
```
function go(id){if(ntfTab(id)){NTF.seen.add(id);setTimeout(rNav,50);}curTab=id;TABS.forEach(([tt])=>{$('t-'+tt).classList.toggle('on',tt==id);$('s-'+tt).classList.toggle('on',tt==id);});window.scrollTo(0,0);}
```
**New**
```
function go(id){if(ntfTab(id)){NTF.seen.add(id);setTimeout(rNav,50);}curTab=id;rNav();TABS.forEach(([tt])=>{$('s-'+tt).classList.toggle('on',tt==id);});window.scrollTo(0,0);}
```

### 4. gen — Bid & Tender skin: styles for the menu row and the tab row (light, dark, phone scroll, print)

**Old**
```
.ntf,.nsub .newb{background:var(--eh-leaf-ink)}

```
**New**
```
.ntf,.nsub .newb{background:var(--eh-leaf-ink)}
/* four menus (roadmap N4): menus on the first row, the open menu's tabs on the second */
#nav.navin{display:block;padding:0 10px}
#nav .navgrp,#nav .navsub{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#nav .navgrp::-webkit-scrollbar,#nav .navsub::-webkit-scrollbar{display:none}
#nav .navgrp a,#nav .navs
```
