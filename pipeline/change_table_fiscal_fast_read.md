# Change table — Saudi Government Finances: Start here panel (2 Dec 2026)

Generated 2026-12-02 09:30 · 3 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | fis | exact | fast-read | Start here panel above Key figures | 1 | ✓ |
| 2 | fis | exact | fast-read | Arabic for the panel added to the page dictionary | 1 | ✓ |
| 3 | fis | exact | fast-read | Styles | 1 | ✓ |

## Edit detail

### 1. fis — Start here panel above Key figures

**Old**
```
<!-- ============ SECTION 2 — KPI CARDS ============ -->
<section id="kpis">
```
**New**
```
<!-- ============ START HERE (fast-read, 2 Dec 2026) ============ -->
<section id="starthere">
  <div class="wrap">
    <div class="sec-head"><h2>Start here: four things EH should do</h2></div>
    <p class="sec-sub"><b>Why:</b> the gap between government spending and income reached SAR 244.3 billion in January–September. That is the whole amount the Ministry expected for the year. Our year-end es
```

### 2. fis — Arabic for the panel added to the page dictionary

**Old**
```
<script type="application/json" id="ehArFull">{
```
**New**
```
<script type="application/json" id="ehArFull">{"Start here: four things EH should do": "ابدأ من هنا: أربعة أمور على آفاق البيئة فعلها", "<b>Why:<\/b> the gap between government spending and income reached SAR 244.3 billion in January–September. That is the whole amount the Ministry expected for the year. Our year-end estimate is SAR 300–350 billion.": "<b>السبب:<\/b> الفجوة بين إنفاق الحكومة ودخله
```

### 3. fis — Styles

**Old**
```
body.ar-mode .eh-en-only{display:none !important}
```
**New**
```
body.ar-mode .eh-en-only{display:none !important}
#starthere .sh-list{margin:6px 0 0;padding-inline-start:24px}#starthere .sh-list li{padding:10px 0;border-bottom:1px solid rgba(128,128,128,.25);font-size:15.5px;line-height:1.55}#starthere .sh-list li:last-child{border-bottom:0}#starthere .sh-foot{font-size:13px;margin-top:10px;opacity:.85}#starthere .sh-foot a{font-weight:700}
```
