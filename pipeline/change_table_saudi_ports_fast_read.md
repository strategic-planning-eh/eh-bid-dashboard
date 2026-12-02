# Change table — Saudi ports map: Start here list (2 Dec 2026)

Generated 2026-12-02 09:33 · 3 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | p | exact | fast-read | Opening panel leads with the High-opportunity ports | 1 | ✓ |
| 2 | p | exact | fast-read | Each listed port opens its file | 1 | ✓ |
| 3 | p | exact | fast-read | Styles | 1 | ✓ |

## Edit detail

### 1. p — Opening panel leads with the High-opportunity ports

**Old**
```
railr.innerHTML=`<div class="intro"><h2>${t('welcome')}</h2>
```
**New**
```
railr.innerHTML=`<div class="intro">${(()=>{const first=x=>{x=String(x||'');let c=x.split(/[;؛]/)[0];if((c.match(/\(/g)||[]).length>(c.match(/\)/g)||[]).length){const j=x.indexOf(')',c.length);if(j>0)c=x.slice(0,j+1);}return c;};const hi=P.filter(p=>p.eh&&p.eh.opportunity&&p.eh.opportunity.score==='High').slice(0,5);if(!hi.length)return'';return `<h2>${lang==='ar'?'ابدأ من هنا: افتح هذه الموانئ أو
```

### 2. p — Each listed port opens its file

**Old**
```
railr.querySelector('#natbtn').onclick=renderNational }
```
**New**
```
railr.querySelector('#natbtn').onclick=renderNational; railr.querySelectorAll('.sh-port').forEach(b=>b.onclick=()=>open(b.dataset.id,true)) }
```

### 3. p — Styles

**Old**
```
.intro ul{padding-inline-start:18px;margin:8px 0}
```
**New**
```
.intro ul{padding-inline-start:18px;margin:8px 0}
.sh-ports{padding-inline-start:20px;margin:8px 0 4px}.sh-ports li{padding:7px 0;border-bottom:1px solid var(--line,rgba(128,128,128,.25))}.sh-ports li:last-child{border-bottom:0}.sh-port{font:700 14px inherit;color:var(--fg);background:none;border:0;padding:0;cursor:pointer;text-align:start;text-decoration:underline;text-underline-offset:3px}.sh-po
```
