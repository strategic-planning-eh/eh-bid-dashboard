# Change table — PIF Strategy page: fast-read additions (1 Dec 2026)

Generated 2026-12-01 15:09 · 4 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | pif | exact | fast-read | New "Start here" panel above the overview | 1 | ✓ |
| 2 | pif | exact | fast-read | Render the Start here list (EN/AR, with page citations) | 1 | ✓ |
| 3 | pif | exact | fast-read | Opportunities and threats: first five shown, button opens the rest | 1 | ✓ |
| 4 | pif | exact | fast-read | Styles for Start here and the five-item cap | 1 | ✓ |

## Edit detail

### 1. pif — New "Start here" panel above the overview

**Old**
```
<section class="eh-panel" id="over">
```
**New**
```
<section class="eh-panel" id="start"><h2 id="start_h"></h2><p class="sub" id="start_p"></p><ol id="startl" class="startl"></ol></section>

<section class="eh-panel" id="over">
```

### 2. pif — Render the Start here list (EN/AR, with page citations)

**Old**
```
  // ---- T&O

```
**New**
```
  // ---- Start here (fast-read, 1 Dec 2026): five facts already on this page, each with a suggested next step
  const START=[
   {f:["Waste management is in PIF's plan for the first time. PIF does not say which kinds of waste.","إدارة النفايات في خطة الصندوق لأول مرة. الصندوق لا يحدد أي أنواع النفايات."],d:["Ask SIRC which kinds of waste its role covers.","اسأل «سرك» عن أنواع النفايات التي يشملها
```

### 3. pif — Opportunities and threats: first five shown, button opens the rest

**Old**
```
  document.getElementById('opps').innerHTML=to(S.opps);document.getElementById('threats').innerHTML=to(S.threats);
```
**New**
```
  document.getElementById('opps').innerHTML=to(S.opps);document.getElementById('threats').innerHTML=to(S.threats);
  ['opps','threats'].forEach(id=>{const ol=document.getElementById(id),n=ol.children.length;let b=document.getElementById(id+'_more');if(n<=5){if(b)b.remove();return;}
    if(!b){b=document.createElement('button');b.id=id+'_more';b.className='tomore';ol.after(b);b.onclick=()=>{ol.clas
```

### 4. pif — Styles for Start here and the five-item cap

**Old**
```
ol.to{padding-inline-start:20px;margin:0}
```
**New**
```
ol.to{padding-inline-start:20px;margin:0}.startl{margin:6px 0 0;padding-inline-start:22px}.startl li{padding:10px 0;border-bottom:1px solid var(--eh-line,#e3e8ee)}.startl li:last-child{border-bottom:0}.startl .sf{font-weight:600;font-size:15px;line-height:1.5}.startl .sd{margin-top:6px;padding:8px 10px;border-radius:8px;background:var(--eh-tint,#eef4f1);font-size:14px;line-height:1.5}.startl .sd b
```
