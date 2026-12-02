# Change table — Saudi waste: Start here card (2 Dec 2026)

Generated 2026-12-02 09:31 · 3 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | w | exact | fast-read | Start here card under the headline tiles | 1 | ✓ |
| 2 | w | exact | fast-read | Render the card from the same computed points as section 6 | 1 | ✓ |
| 3 | w | exact | fast-read | Styles | 1 | ✓ |

## Edit detail

### 1. w — Start here card under the headline tiles

**Old**
```
 <div class="kstrip" id="kstrip"></div>

```
**New**
```
 <div class="kstrip" id="kstrip"></div>
 <div class="card" id="start"></div>

```

### 2. w — Render the card from the same computed points as section 6

**Old**
```
  $('opps').innerHTML=O.map(([s,a],i)=>
```
**New**
```
  $('start').innerHTML=`<h2>${L('Start here: what to do with these numbers','ابدأ من هنا: ماذا نفعل بهذه الأرقام')}<span class="eha">${L('EH analysis','تحليل آفاق البيئة')}</span></h2><div class="note">${L('The first five points from section 6, action first. The figures are computed from the GASTAT files.','أول خمس نقاط من القسم 6، والإجراء أولاً. الأرقام محسوبة من ملفات الهيئة.')}</div><ol class=
```

### 3. w — Styles

**Old**
```
.opp .n{font:600 20px var(--eh-display);color:var(--eh-leaf-ink);min-width:1.4em}
```
**New**
```
.opp .n{font:600 20px var(--eh-display);color:var(--eh-leaf-ink);min-width:1.4em}
.fr-start{margin:8px 0 0;padding-inline-start:22px}.fr-start li{padding:9px 0;border-bottom:1px solid var(--eh-line)}.fr-start li:last-child{border-bottom:0}
.fr-do{font-weight:700;font-size:15px;line-height:1.5}.fr-why{font-size:13px;color:var(--eh-ink-2);margin-top:3px;line-height:1.5}
```
