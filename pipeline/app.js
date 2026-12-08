const BAD=JSON.parse(document.getElementById('BA').textContent);
const YRS=(function(){var ys={};(BAD.both.bidlist||[]).forEach(function(r){if(r.year)ys[r.year]=1;});var a=Object.keys(ys).sort();return a.length?a[0]+'\u2013'+a[a.length-1]:'';})();
window.EHXB={get K(){return BAD.both.kpi},get lang(){return L},get ntf(){return NTF.nw.size+NTF.dec.size+NTF.upd.size+NTF.px.size}};
let BA=BAD.both, SCOPE='both';
function setScope(s){SCOPE=s;BA=BAD[s]||BAD.both;['y2025','y2026','both'].forEach(function(x){var b=document.getElementById('sc-'+x);if(b)b.classList.toggle('on',x===s)});renderAll();}
const $=id=>document.getElementById(id);
const pct=v=>v==null?'—':v+'%';
const wrCol=v=>v==null?C.soft:(v>=50?C.green:v>=30?C.orange:C.red);
const wrCls=v=>v==null?'':(v>=50?'vt-good':v>=30?'vt-warn':'vt-bad');   // text colour classes: EH status tokens, AA in both themes (#31)
const RCAT={'Out of scope of EH':'#E8862E','Service not offered':'#7B6BA8','Missing licence / qualification':'#2A9D8F','Vendor / partner risk':'#D4A92E','Other / not specified':'#9AABB5'};
// ---------- i18n ----------
let L='en',curTab='overview';
const t=(en,ar)=>L==='ar'?ar:en;
const DOUT={'Won':'فوز','Lost':'خسارة','Not awarded':'لم تتم الترسية','Cancelled':'ملغاة','Pending':'قيد الدراسة','Submitted':'تم التقديم'};
function tOut(b){return (b.outcome=='Pending'&&tSub(b))?'Submitted':b.outcome;}   // 19 Oct 2026: shown outcome — a pending tender EH submitted reads Submitted
const DCAT={'Out of scope of EH':'خارج نطاق عمل EH','Service not offered':'خدمة غير مقدَّمة','Missing licence / qualification':'نقص ترخيص / تأهيل','Vendor / partner risk':'مخاطر مورّد / شريك','Other / not specified':'أخرى / غير محددة'};
const DSVC={'Environmental Studies / EIA (impact assessment)':'دراسات بيئية / تقييم الأثر البيئي','Environmental Studies / EIA':'دراسات بيئية / تقييم الأثر البيئي','Unclassified':'غير مصنّف','Environmental Services':'خدمات بيئية','Training':'تدريب','Env. Services':'خدمات بيئية','Env. Studies / EIA':'دراسات بيئية / تقييم الأثر'};
const DPLAT={'Etimad':'اعتماد','SEC-SAP / SAP Ariba':'SEC-SAP / ساب أريبا','SAP Ariba':'ساب أريبا','SEC-SAP':'SEC-SAP','Email / direct':'بريد / مباشر','Other / client portal':'أخرى / بوابة العميل','Email':'بريد','Other':'أخرى'};
const DDUR={'≤3 mo':'≤3 أشهر','4–6 mo':'4–6 أشهر','7–12 mo':'7–12 شهر','13–24 mo':'13–24 شهر','25+ mo':'+25 شهر'};
const dv=(m,v)=>L==='ar'?(m[v]||v):v;

// ---------- NAV ----------
const TABS=[['overview','Overview','نظرة عامة'],['pipeline','Pipeline & Timeline','المنافسات والجدول الزمني'],['winloss','Win / Loss','الفوز / الخسارة'],['pricing','Pricing Intelligence','تحليل الأسعار'],['competitors','Competitors','المنافسون'],['clients','Clients','العملاء'],['service','Service & Platform','الخدمات والمنصات'],['funnel','Bid Turnaround','مهلة التقديم'],['tenders','All Tenders','جميع المنافسات'],['executive','Executive Summary','الملخّص التنفيذي'],['watchlist','Watchlist','قائمة المتابعة'],['limitations','Notes & Limits','ملاحظات وحدود']];

// ---- "new since your last visit" engine (per-browser, localStorage) ----
const NTF={nw:new Set(),dec:new Set(),upd:new Set(),px:new Set(),seen:new Set(),when:null};
(function(){
 try{
  const key=b=>b.year+'-'+b.sn;
  const th={},ph={};
  BA.bidlist.forEach(b=>{th[key(b)]=[b.outcome,b.status||'',b.value||0,b.nbid||0,b.winner||'',b.lossreason||''].join('|');});
  BA.pricing.rows.forEach(r=>{ph[r.year+'-'+r.sn]=[r.n_priced,r.rank,r.won,r.undisc_count].join('|');});
  const raw=localStorage.getItem('ehb.snap');
  if(raw){
    const old=JSON.parse(raw);
    NTF.when=old.when||null;
    Object.keys(th).forEach(k=>{
      if(!((old.t||{}).hasOwnProperty(k))){NTF.nw.add(k);}
      else if(old.t[k]!==th[k]){
        const was=(old.t[k]||'').split('|')[0], now=th[k].split('|')[0];
        if(was!==now&&['Won','Lost','Not awarded','Cancelled'].indexOf(now)>-1) NTF.dec.add(k); else NTF.upd.add(k);
      }});
    Object.keys(ph).forEach(k=>{
      if(!((old.p||{}).hasOwnProperty(k))){ if(!NTF.nw.has(k)) NTF.px.add(k); }
      else if(old.p[k]!==ph[k]) NTF.px.add(k);
    });
    if(!old.v){ /* old-style snapshot (was overwritten on every load): recover tenders launched in the last 7 days, once */
      const cut=new Date(Date.now()-7*864e5).toISOString().slice(0,10);
      const base={t:Object.assign({},old.t||{}),p:Object.assign({},old.p||{}),when:cut,v:2};
      BA.bidlist.forEach(b=>{const k=key(b);
        if(String(b.date||'').slice(0,10)>=cut&&base.t.hasOwnProperty(k)){delete base.t[k];delete base.p[k];NTF.nw.add(k);NTF.upd.delete(k);NTF.dec.delete(k);NTF.px.delete(k);}});
      NTF.when=cut;
      localStorage.setItem('ehb.snap',JSON.stringify(base));
    }
  } else {
    localStorage.setItem('ehb.snap',JSON.stringify({t:th,p:ph,when:new Date().toISOString().slice(0,10),v:2}));
  }
  NTF.cur={t:th,p:ph};  /* the snapshot only moves forward in ntfAck() — "Mark as seen" */
 }catch(e){}
})();
function ntfTab(id){
 if(NTF.seen.has(id))return 0;
 if(id==='tenders')return NTF.nw.size+NTF.upd.size;
 if(id==='winloss')return NTF.dec.size;
 if(id==='pricing')return NTF.px.size;
 return 0;
}
function ntfChip(k){
 if(NTF.nw.has(k))return ' <span class="ntf" style="background:#2BAE68">'+t('NEW','جديد')+'</span>';
 if(NTF.dec.has(k)||NTF.upd.has(k)||NTF.px.has(k))return ' <span class="ntf">'+t('UPDATE','تحديث')+'</span>';
 return '';
}
function ntfNewLabel(){
 /* 18 Nov 2026: say how many of the new tenders the SAR figure covers; a price under SAR 100 is a per-unit rate, not a total */
 var n=NTF.nw.size, rows=BA.bidlist.filter(function(b){return NTF.nw.has(b.year+'-'+b.sn);});
 var withV=rows.filter(function(b){return (b.value||0)>=100;}), val=withV.reduce(function(a,b){return a+b.value;},0), k=withV.length, z=n-k;
 var head=n===1?t('1 new tender','منافسة جديدة واحدة'):n+t(' new tenders',' منافسات جديدة');
 if(!k) return head+t(' (no value recorded yet)',' (لم تُسجَّل قيمة بعد)');
 if(n===1) return head+' ('+fmtSAR(val)+')';
 if(!z) return head+' ('+fmtSAR(val)+t(' in total',' إجمالاً')+')';
 return head+' ('+k+t(' with a value: ',' بقيمة مسجّلة: ')+fmtSAR(val)+' \u00b7 '+z+t(' with no value yet',' بلا قيمة بعد')+')';
}
function rNtf(){
 var el=document.getElementById('ntfbar');
 if(!el){el=document.createElement('div');el.id='ntfbar';var nv=document.getElementById('nav');nv.parentNode.insertBefore(el,nv.nextSibling);}
 var tot=NTF.nw.size+NTF.dec.size+NTF.upd.size+NTF.px.size;
 if(!tot||!NTF.when){el.style.display='none';return;}
 const lbl=k=>{const p=k.split('-');return '#'+p[1]+'/'+String(p[0]).slice(2);};
 const lk='color:#1A5FAB;cursor:pointer;font-weight:700;text-decoration:underline';
 var parts=[];
 if(NTF.nw.size){
   parts.push('<a style="'+lk+'" onclick="jumpTo(\'tenders\',\'nw\')">'+ntfNewLabel()+'</a>');
 }
 NTF.dec.forEach(k=>{
   const b=BA.bidlist.find(x=>x.year+'-'+x.sn===k);
   if(b) parts.push('<a style="'+lk+'" onclick="jumpTo(\'tenders\',\''+k+'\')">'+lbl(k)+' \u2192 '+t(tOut(b),(typeof DOUT!=='undefined'&&DOUT[tOut(b)])||tOut(b))+'</a>');
 });
 if(NTF.px.size) parts.push('<a style="'+lk+'" onclick="jumpTo(\'pricing\',\'px\')">'+NTF.px.size+t(' pricing update(s)',' تحديث/تحديثات تسعير')+'</a>');
 if(NTF.upd.size) parts.push('<a style="'+lk+'" onclick="jumpTo(\'tenders\',\'upd\')">'+NTF.upd.size+t(' row update(s)',' تحديث/تحديثات صفوف')+'</a>');
 el.style.cssText='margin:10px 0 2px;background:#FFF8EC;border:1px solid #EAD9B0;border-radius:10px;padding:9px 14px;font-size:12px;color:#5C4A14;display:flex;gap:14px;flex-wrap:wrap;align-items:center';
 el.innerHTML='<b>'+t('Since ','منذ ')+NTF.when+':</b> '+parts.join(' <span style="color:#C9B98A">\u00b7</span> ')+
  '<button onclick="ntfAck()" title="'+t('Clears this strip. Until you press it, these items stay listed every time you open the page.','يمسح هذا الشريط. تبقى هذه العناصر ظاهرة في كل مرة تفتح الصفحة حتى تضغط عليه.')+'" style="border:1px solid #D9C88F;background:#fff;border-radius:7px;padding:3px 10px;cursor:pointer;font-weight:700;color:#5C4A14;margin-inline-start:auto">\u2713 '+t('Mark as seen','تمّت المشاهدة')+'</button>';
}
function ntfAck(){
 /* 18 Nov 2026: the only place the "last visit" snapshot moves forward */
 try{ if(NTF.cur) localStorage.setItem('ehb.snap',JSON.stringify({t:NTF.cur.t,p:NTF.cur.p,when:new Date().toISOString().slice(0,10),v:2})); }catch(e){}
 NTF.nw.clear();NTF.dec.clear();NTF.upd.clear();NTF.px.clear();
 var el=document.getElementById('ntfbar'); if(el) el.style.display='none';
 try{ rNav(); if(typeof TF!=='undefined'&&TF.only){TF.only=null;} if(typeof renderTenders==='function') renderTenders(); }catch(e){}
}
/* 8 Dec 2026 (roadmap N4): 12 tabs in 4 menus. The top row is the menus; the second row is the tabs of the open menu.
   A tab id that is in no menu still shows, in the last menu, so a new tab can never go missing. */
const TABGROUPS=[
 ['g-overview','Overview','نظرة عامة',['overview','executive','winloss']],
 ['g-pipeline','Pipeline & Pricing','المنافسات والتسعير',['pipeline','pricing','funnel','service']],
 ['g-rivals','Competitors & Clients','المنافسون والعملاء',['competitors','clients']],
 ['g-tenders','Tenders & Notes','القائمة والملاحظات',['tenders','watchlist','limitations']]];
(function(){var seen={};TABGROUPS.forEach(function(g){g[3].forEach(function(id){seen[id]=1;});});TABS.forEach(function(x){if(!seen[x[0]])TABGROUPS[TABGROUPS.length-1][3].push(x[0]);});})();
function tabGroup(id){for(var i=0;i<TABGROUPS.length;i++)if(TABGROUPS[i][3].indexOf(id)>-1)return TABGROUPS[i];return TABGROUPS[0];}
function goGroup(gid){var g=TABGROUPS.filter(function(x){return x[0]===gid;})[0];if(!g||tabGroup(curTab)===g)return;go(g[3][0]);}
function rNav(){
 var cur=tabGroup(curTab),byId={};TABS.forEach(function(x){byId[x[0]]=x;});
 var top=TABGROUPS.map(function(g){var n=0;g[3].forEach(function(id){n+=(ntfTab(id)||0);});
  return `<a id="${g[0]}" role="tab" aria-selected="${g===cur}" class="grp ${g===cur?'on':''}" onclick="goGroup('${g[0]}')">${t(g[1],g[2])}${n?`<span class="ntf">${n}</span>`:''}</a>`;}).join('');
 var sub=cur[3].filter(function(id){return byId[id];}).map(function(id){var x=byId[id];
  return `<a id="t-${id}" class="${curTab==id?'on':''}" onclick="go('${id}')">${t(x[1],x[2])}${ntfTab(id)?`<span class="ntf">${ntfTab(id)}</span>`:''}</a>`;}).join('');
 $('nav').innerHTML=`<div class="navgrp" role="tablist">${top}</div><div class="navsub">${sub}</div>`;}
function jumpTo(tab,which){
 var keys=(which==='nw'||which==='upd'||which==='px')?Array.from(NTF[which]):[which];
 if(!keys.length){go(tab);return;}
 if(tab==='tenders'){TF.year='all';TF.outcome='all';TF.platform='all';TF.svc='all';TF.q='';TF.only=new Set(keys);TF.onlyWhy=null;renderTenders();}
 if(tab==='pricing'){BA.pricing.rows.forEach(function(r,i){if(keys.indexOf(r.year+'-'+r.sn)>-1)pxExpand[i]=true;});renderPricing();}
 go(tab);
 if(!document.getElementById('bkflashcss')){var st=document.createElement('style');st.id='bkflashcss';st.textContent='@keyframes bkflash{0%,60%{background:#FFF1C9;box-shadow:inset 4px 0 0 #E8862E}100%{background:transparent;box-shadow:none}}.bkflash,.bkflash td{animation:bkflash 2.6s ease-out}';document.head.appendChild(st);}
 setTimeout(function(){var first=null;keys.forEach(function(k){document.querySelectorAll('[data-bk="'+k+'"]').forEach(function(el){if(!first)first=el;el.classList.remove('bkflash');void el.offsetWidth;el.classList.add('bkflash');});});
  if(first)first.scrollIntoView({behavior:'smooth',block:'center'});},120);
}
function go(id){if(ntfTab(id)){NTF.seen.add(id);setTimeout(rNav,50);}curTab=id;rNav();TABS.forEach(([tt])=>{$('s-'+tt).classList.toggle('on',tt==id);});window.scrollTo(0,0);}

// ---------- KPI STRIP ----------
let k=BA.kpi;
/* 8 Dec 2026 (roadmap X5): a tile with a `drill` key opens the tenders behind its number. The lists come from the
   pipeline (BA.kpi_rows); where a build has none, the tile is a plain tile. */
function kpiRows(key){var r=(BA.kpi_rows||{})[key];return (r&&r.length)?r:null;}
function kpiDrill(key,label){var r=kpiRows(key);if(!r)return;TF.year='all';TF.outcome='all';TF.platform='all';TF.svc='all';TF.q='';TF.flag='all';TF.bigx=false;TF.only=new Set(r);TF.onlyWhy=label;renderTenders();go('tenders');}
function kc(v,l,d,cls,drill){var r=drill&&kpiRows(drill),lab=String(l).replace(/<[^>]+>/g,'').replace(/'/g,'’').replace(/"/g,'');
 return `<div class="kc${r?' kcd':''}"${r?` role="button" tabindex="0" onclick="kpiDrill('${drill}','${lab}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();kpiDrill('${drill}','${lab}')}" title="${t('Open the '+r.length+' tenders behind this number','افتح '+r.length+' منافسة وراء هذا الرقم')}"`:''}><div class="v ${cls||''}">${v}</div><div class="l">${l}</div>${d?`<div class="d">${d}</div>`:''}${r?`<div class="kcgo">${t('See the '+r.length+' tenders','عرض '+r.length+' منافسة')} <span aria-hidden="true">${t('→','←')}</span></div>`:''}</div>`;}
function rKPI(){$('kstrip').innerHTML=
 kc(pct(k.win_rate),t('Win rate','نسبة الفوز'),k.eh_won+'/'+k.awarded+t(' awarded',' مُرساة'),(k.win_rate>=50?'g':'r')+' hero','awarded')+
 kc('SAR '+fmtM(k.pipeline),t('Total tendered value','إجمالي قيمة المنافسات'),k.with_value+t(' priced',' مُسعّرة'),'hero','with_value')+
 kc('SAR '+fmtM(k.open_pipeline),t('Open pipeline','المحفظة المفتوحة'),k.open_count+t(' pending',' قيد الانتظار'),'hero','open')+
 kc(k.total,t('Tenders tracked','المنافسات المتتبَّعة'),exScopeLabel(),'','total')+
 kc(k.competitors,t('Competitors faced','المنافسون المواجَهون'),t('head-to-head','مواجهة مباشرة'))+
 kc(k.avg_bidders,t('Avg participants / tender','متوسط المشاركين بالمنافسة'),t('max ','الأقصى ')+k.max_bidders,'','with_bidders')+
 kc(Math.round(100*k.committee_accept/k.committee_total)+'%',t('Bid selectivity','انتقائية التقديم'),k.committee_accept+'/'+k.committee_total+t(' accepted',' مقبولة'),'','committee')+
 kc('SAR '+fmtM(k.median_value),t('Median tender','وسيط قيمة المنافسة'),t('typical size','الحجم النموذجي'),'','with_value');}

// one tender, one slice (12 Oct 2026, audit bids-04): «لم تتم الترسية» rows are EH's losses, so they are not counted again
function wlSegs(wl){const pend=wl.pending!=null?wl.pending:(wl.in_progress||0)+(wl.no_status||0);
 return [{l:t('EH won','فاز EH'),v:wl.awarded_eh,c:C.green},{l:t('Lost','خسارة'),v:wl.awarded_other,c:C.red}]
  .concat(wl.pending!=null&&wl.not_awarded?[{l:t('Closed, nobody awarded','أُغلقت دون ترسية'),v:wl.not_awarded,c:C.orange}]:[])
  .concat([{l:t('Cancelled','ملغاة'),v:wl.cancelled,c:C.soft},{l:t('Pending / in progress','قيد الانتظار / التنفيذ'),v:pend,c:C.blue}]);}
// ===================== OVERVIEW =====================
function rOverview(){
 const wl=BA.winloss;
 const t2=BAD.both.trajectory; // year-on-year comparison always uses full data, independent of the scope filter
 const segs=wlSegs(wl);
 $('s-overview').innerHTML=
 `<div class="sech">${t('Executive overview','ملخّص تنفيذي')}</div><div class="secsub">${t('Headline performance across the tender pipeline, win/loss outcome, and the year-on-year trajectory.','الأداء العام عبر محفظة المنافسات، ونتائج الفوز/الخسارة، والمسار السنوي.')}</div>
 <div style="background:#FFF8EC;border:1px solid #F0DDB0;border-left:4px solid #E8862E;border-radius:9px;padding:11px 14px;margin-bottom:16px;font-size:12.5px;color:#5A4A2E">
 <b>${t('Read this dashboard as directional, not definitive.','اقرأ هذه اللوحة كمؤشرات توجيهية لا كأرقام قاطعة.')}</b> ${t('Win-rate and pricing figures rest on a small recorded sample (only a fraction of the '+k.total+' tenders have a recorded outcome; '+BA.pricing.summary.tenders+' have bidder pricing), and 2026 is a partial year. See the ','تعتمد أرقام نسبة الفوز والأسعار على عيّنة صغيرة مُسجّلة (نسبة يسيرة فقط من '+k.total+' منافسة لها نتيجة مُسجّلة؛ '+BA.pricing.summary.tenders+' منها لها أسعار متقدمين)، و2026 سنة جزئية. راجع ')}<a onclick="go('limitations')" style="color:#1A5FAB;cursor:pointer;font-weight:600;text-decoration:underline">${t('Notes & Limits','ملاحظات وحدود')}</a>${t(' tab for the full caveats.',' للاطّلاع على التحفّظات الكاملة.')}</div>
 <div class="grid g2">
   <div class="card"><h3>${t('Outcome of tracked tenders','نتائج المنافسات المتتبَّعة')}</h3><div class="note">${t('Of '+k.total+' tenders, '+k.awarded+' have a recorded award decision. The rest are in progress or pending in the tracker.','من أصل '+k.total+' منافسة، '+k.awarded+' لها قرار ترسية مُسجّل. والباقي قيد التنفيذ أو الانتظار في الجدول.')}</div>
     <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center">${donut(segs,{center:pct(k.win_rate),csub:t('WIN RATE','نسبة الفوز')})}<div>${legend(segs)}</div></div></div>
   <div class="card"><h3>${t('2025 → 2026 trajectory','مسار 2025 → 2026')}</h3><div class="note">${tTrend()}</div>
     ${cardRow([[t('Tenders','المنافسات'),t2[2025].bids+' → '+t2[2026].bids,''],[t('Win rate','نسبة الفوز'),pct(t2[2025].win_rate)+' → '+pct(t2[2026].win_rate),t2[2026].win_rate<t2[2025].win_rate?'down':''],[t('Tendered value','قيمة المنافسات'),'SAR '+fmtM(t2[2025].pipeline)+' → '+fmtM(t2[2026].pipeline),''],[t('Avg bidders','متوسط المتقدمين'),t2[2025].avg_bidders+' → '+t2[2026].avg_bidders,'']])}</div>
 </div>
 ${slopeSvc()}`;
}
// ===================== roadmap X4: slope chart — service-line share of tenders, 2025 → 2026 =====================
function slopeSvc(){
 const a=(BAD.y2025&&BAD.y2025.service_mix)||[], b=(BAD.y2026&&BAD.y2026.service_mix)||[];
 const ta=a.reduce((s,x)=>s+x.count,0), tb=b.reduce((s,x)=>s+x.count,0);
 if(!ta||!tb) return '';
 const names=Array.from(new Set(a.map(x=>x.name).concat(b.map(x=>x.name))));
 const rows=names.map(n=>{const x=a.find(r=>r.name===n),y=b.find(r=>r.name===n);return {n:n,c0:x?x.count:0,c1:y?y.count:0,p0:x?100*x.count/ta:0,p1:y?100*y.count/tb:0};});
 const rtl=L==='ar', W=760, top=46, bot=26, H=Math.max(300,top+bot+rows.length*30), x0=rtl?W-270:270, x1=rtl?270:W-270;
 const mx=Math.max.apply(null,rows.map(r=>Math.max(r.p0,r.p1)))||1, y=p=>top+(H-top-bot)*(1-p/mx);
 /* labels: keep at least 17px between neighbours on each side */
 function spread(key){const o=rows.map(r=>({r:r,y:y(r[key])})).sort((u,v)=>u.y-v.y);for(let i=1;i<o.length;i++)if(o[i].y-o[i-1].y<17)o[i].y=o[i-1].y+17;
  const over=o.length?o[o.length-1].y-(H-8):0;if(over>0)o.forEach(z=>{z.y-=over;});const m=new Map();o.forEach(z=>m.set(z.r,z.y));return m;}
 const l0=spread('p0'), l1=spread('p1'), r1=v=>Math.round(v);
 const col=r=>{const d=r.p1-r.p0;return Math.abs(d)<1.5?C.gray||'#7C8A99':(d>0?C.green:C.red);};
 let out=`<text x="${x0}" y="22" text-anchor="middle" style="font-weight:700;font-size:14px;fill:currentColor">2025</text><text x="${x1}" y="22" text-anchor="middle" style="font-weight:700;font-size:14px;fill:currentColor">2026</text>
  <line x1="${x0}" y1="${top-8}" x2="${x0}" y2="${H-bot+8}" stroke="currentColor" stroke-opacity=".18"/><line x1="${x1}" y1="${top-8}" x2="${x1}" y2="${H-bot+8}" stroke="currentColor" stroke-opacity=".18"/>`;
 rows.forEach(r=>{const c=col(r),nm=esc(dv(DSVC,r.n));
  out+=`<line x1="${x0}" y1="${y(r.p0)}" x2="${x1}" y2="${y(r.p1)}" stroke="${c}" stroke-width="2.6" stroke-linecap="round"><title>${nm}: ${r1(r.p0)}% (${r.c0}) → ${r1(r.p1)}% (${r.c1})</title></line>
   <circle cx="${x0}" cy="${y(r.p0)}" r="4" fill="${c}"/><circle cx="${x1}" cy="${y(r.p1)}" r="4" fill="${c}"/>
   <text x="${rtl?x0+12:x0-12}" y="${l0.get(r)+4}" text-anchor="${rtl?'start':'end'}" style="font-size:12px;fill:currentColor">${nm} · <tspan style="font-weight:700">${r1(r.p0)}%</tspan></text>
   <text x="${rtl?x1-12:x1+12}" y="${l1.get(r)+4}" text-anchor="${rtl?'end':'start'}" style="font-size:12px;fill:currentColor"><tspan style="font-weight:700">${r1(r.p1)}%</tspan> · ${nm}</text>`;});
 const named=rows.filter(r=>r.n!=='Unclassified'&&r.n!=='(unset)'), by=named.slice().sort((u,v)=>(v.p1-v.p0)-(u.p1-u.p0));
 const up=by[0], dn=by[by.length-1]; let cap='';
 if(up&&up.p1-up.p0>=1.5) cap+=t(`Biggest rise: ${dv(DSVC,up.n)}, from ${r1(up.p0)}% to ${r1(up.p1)}% of the year's tenders. `,`أكبر ارتفاع: ${dv(DSVC,up.n)}، من ${r1(up.p0)}% إلى ${r1(up.p1)}% من منافسات السنة. `);
 if(dn&&dn!==up&&dn.p0-dn.p1>=1.5) cap+=t(`Biggest fall: ${dv(DSVC,dn.n)}, from ${r1(dn.p0)}% to ${r1(dn.p1)}%. `,`أكبر انخفاض: ${dv(DSVC,dn.n)}، من ${r1(dn.p0)}% إلى ${r1(dn.p1)}%. `);
 if(!cap) cap=t('No service line moved by more than a point or two. ','لم يتحرك أي خط خدمة بأكثر من نقطة أو نقطتين. ');
 const un=rows.find(r=>r.n==='Unclassified');
 if(un&&Math.abs(un.p1-un.p0)>=5) cap+=t(`Read with care: tenders with no service line went from ${r1(un.p0)}% to ${r1(un.p1)}%, so part of any change is better tagging, not more bidding.`,`اقرأ بحذر: المنافسات بلا خط خدمة انتقلت من ${r1(un.p0)}% إلى ${r1(un.p1)}%، فجزء من أي تغيّر سببه تصنيف أفضل لا منافسات أكثر.`);
 return `<div class="card" data-guide="${esc(cap.trim())}"><h3>${t('Where our bidding moved, 2025 → 2026','أين تحرّكت منافساتنا، 2025 → 2026')} ${exBtn('svgSlopeSvc','service-lines-2025-2026')}</h3>
  <div class="note">${t(`Each line is a service line. Its height is that line's share of the tenders tracked in the year: ${ta} tenders in 2025, ${tb} so far in 2026. Shares are used, not counts, because 2026 is a part year. Green rose, red fell, grey barely moved.`,`كل خط يمثّل خط خدمة، وارتفاعه هو حصته من منافسات السنة: ${ta} منافسة في 2025 و${tb} حتى الآن في 2026. نستخدم الحصص لا الأعداد لأن 2026 سنة جزئية. الأخضر ارتفع والأحمر انخفض والرمادي شبه ثابت.`)}</div>
  <div style="overflow-x:auto"><svg id="svgSlopeSvc" viewBox="0 0 ${W} ${H}" style="width:100%;min-width:560px;max-width:${W}px;display:block;margin:0 auto" role="img" aria-label="${t('Slope chart: share of tenders by service line, 2025 and 2026','رسم انحدار: حصة المنافسات حسب خط الخدمة، 2025 و2026')}">${out}</svg></div>
  <div class="excov">${esc(cap.trim())}</div></div>`;
}

// ===================== roadmap L6: compare two competitors =====================
const CMP={a:null,b:null};
function cmpList(){return BA.competitors.slice().sort((x,y)=>y.encounters-x.encounters||String(x.name).localeCompare(String(y.name)));}
function cmpPick(w,i){const l=cmpList();if(l[+i]){CMP[w]=l[+i].name;renderCompetitors();}}
function cmpCard(){
 const l=cmpList(); if(l.length<2) return '';
 if(!l.some(c=>c.name===CMP.a)) CMP.a=l[0].name;
 if(!l.some(c=>c.name===CMP.b)||CMP.b===CMP.a) CMP.b=l.find(c=>c.name!==CMP.a).name;
 const A=l.find(c=>c.name===CMP.a), B=l.find(c=>c.name===CMP.b);
 const opts=sel=>l.map((c,i)=>`<option value="${i}" ${c.name===sel?'selected':''}>${esc(c.name)} · ${c.encounters}</option>`).join('');
 const none=t('none recorded','لا يوجد مسجَّل');
 const rowsDef=[
  [t('Tenders shared with EH','منافسات مشتركة مع EH'),c=>c.encounters,v=>v],
  [t('Tenders won against EH','منافسات فاز بها على EH'),c=>c.wins,v=>v],
  [t('Tenders where both were priced','منافسات سُعّر فيها الطرفان'),c=>c.priced_vs,v=>v],
  [t('Priced below EH','سعّر دون EH'),c=>c.priced_vs?c.undercut:null,(v,c)=>v+' / '+c.priced_vs+' ('+c.undercut_pct+'%)'],
  [t('Average price (SAR)','متوسط السعر (ريال)'),c=>c.avg_price||null,v=>fmtM(v)],
  [t('Times disqualified','مرات الاستبعاد'),c=>c.dq,v=>v]];
 const bar=(v,mx,c)=>`<div style="height:9px;border-radius:5px;background:${c};width:${v&&mx?Math.max(3,Math.round(100*v/mx)):0}%"></div>`;
 const body=rowsDef.map(([lab,get,f])=>{const va=get(A),vb=get(B),mx=Math.max(va||0,vb||0);
  const cell=(v,c,colr,side)=>`<td style="width:36%;text-align:${side};padding:9px 0 10px;vertical-align:middle"><div style="font-weight:700;margin-bottom:4px">${v==null?`<span style="font-weight:400;opacity:.7">${none}</span>`:f(v,c)}</div><div style="display:flex;justify-content:flex-${side}">${bar(v,mx,colr)}</div></td>`;
  return `<tr style="border-top:1px solid rgba(128,140,160,.28)">${cell(va,A,C.blue,'end')}<th scope="row" style="width:28%;text-align:center;font-weight:600;font-size:12.5px;padding:9px 10px;vertical-align:middle">${lab}</th>${cell(vb,B,C.green,'start')}</tr>`;}).join('');
 let cap;
 if(A.wins!==B.wins){const w=A.wins>B.wins?A:B,o=w===A?B:A;cap=t(`${w.name} has taken more tenders from EH: ${w.wins} against ${o.wins}.`,`${w.name} أخذ من EH منافسات أكثر: ${w.wins} مقابل ${o.wins}.`);}
 else if(A.priced_vs&&B.priced_vs&&A.undercut_pct!==B.undercut_pct){const w=A.undercut_pct>B.undercut_pct?A:B,o=w===A?B:A;cap=t(`Neither has won more against EH. ${w.name} prices below EH more often: ${w.undercut_pct}% of priced head-to-heads against ${o.undercut_pct}%.`,`لم يفز أحدهما على EH أكثر من الآخر. ${w.name} يسعّر دون EH أكثر: ${w.undercut_pct}% من المواجهات المسعّرة مقابل ${o.undercut_pct}%.`);}
 else cap=t('On the recorded tenders the two have the same record against EH.','في المنافسات المسجّلة للاثنين السجل نفسه أمام EH.');
 const selCss='max-width:100%;width:100%;padding:8px 10px;border:1px solid #D5DEE2;border-radius:8px;font:600 12.5px inherit;background:inherit;color:inherit';
 return `<div class="card" id="cmpcard" data-guide="${esc(cap)}"><h3>${t('Compare two competitors','قارن بين منافسَين')}</h3>
  <div class="note">${t('Pick any two companies that have bid against EH. The number after each name is how many tenders it shared with EH. Figures follow the year switch at the top.','اختر أي شركتين تقدّمتا ضد EH. الرقم بعد كل اسم هو عدد المنافسات المشتركة مع EH. الأرقام تتبع مبدّل السنة في الأعلى.')}</div>
  <table style="width:100%;border-collapse:collapse;table-layout:fixed"><thead><tr>
   <td style="width:36%"><select aria-label="${t('First competitor','المنافس الأول')}" onchange="cmpPick('a',this.value)" style="${selCss};border-top:3px solid ${C.blue}">${opts(CMP.a)}</select></td><td style="width:28%"></td>
   <td style="width:36%"><select aria-label="${t('Second competitor','المنافس الثاني')}" onchange="cmpPick('b',this.value)" style="${selCss};border-top:3px solid ${C.green}">${opts(CMP.b)}</select></td></tr></thead>
  <tbody>${body}</tbody></table>
  <div class="excov">${esc(cap)}</div></div>`;
}
function cardRow(items){return '<div class="cardrow">'+items.map(([l,v,f])=>`<div class="metric"><div class="mv" style="${f=='down'?'color:#C0504D':''}">${v}</div><div class="ml">${l}</div></div>`).join('')+'</div>';}

// ===================== PIPELINE & TIMELINE =====================
function rPipeline(){
 const vb=BA.value_bands;
 const wl=BA.winloss;
 const statusSeg=wlSegs(wl);
 $('s-pipeline').innerHTML=
 `<div class="sech">${t('Pipeline & timeline','المنافسات والجدول الزمني')}</div><div class="secsub">${t('When tenders arrive, how much value is in play, and what stage they are at.','متى تصل المنافسات، وحجم القيمة المطروحة، وفي أي مرحلة هي.')}</div>
 <div class="card"><h3>${t('Pipeline value launched per month','قيمة المنافسات المطروحة شهرياً')}</h3><div class="note">${t('Sum of EH offer/estimated value for tenders launched each month (partial — only '+k.with_value+' of '+k.total+' tenders carry a value).','مجموع قيمة عرض/تقدير EH للمنافسات المطروحة كل شهر (جزئي — '+k.with_value+' من '+k.total+' منافسة فقط لها قيمة).')}</div>
   ${barChart(BA.timeline,{val:d=>d.value,lab:d=>d.month.slice(2),fmt:v=>fmtM(v),color:C.green,h:240})}</div>
 <div class="grid g2">
  <div class="card"><h3>${t('Current status of all tenders','الحالة الحالية لجميع المنافسات')}</h3><div class="note">${SCOPE==='both'?t('Live state across the tracking years '+exScopeLabel()+'. Each tender is counted once.','الحالة الآنية عبر سنوات التتبّع '+exScopeLabel()+'. تُحتسب كل منافسة مرة واحدة.'):t('Live state of the '+exScopeLabel()+' tenders. Each tender is counted once.','الحالة الآنية لمنافسات '+exScopeLabel()+'. تُحتسب كل منافسة مرة واحدة.')}</div>
    <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center">${donut(statusSeg,{center:k.total,csub:t('TENDERS','منافسات')})}<div>${legend(statusSeg)}</div></div></div>
  <div class="card"><h3>${t('Tenders by value band','المنافسات حسب شريحة القيمة')}</h3><div class="note">${t('Distribution of tender sizes (where a value is recorded).','توزيع أحجام المنافسات (حيث سُجّلت قيمة).')}</div>
    ${barChart(vb,{val:d=>d.count,lab:d=>d.band,fmt:v=>v,color:d=>C.pal[vb.indexOf(d)%C.pal.length],h:210})}
    <table class="t" style="margin-top:12px"><thead><tr><th>${t('Band','الشريحة')}</th><th>${t('Tenders','المنافسات')}</th><th>${t('Total value','إجمالي القيمة')}</th><th>${t('EH win rate','نسبة فوز EH')}</th></tr></thead><tbody>
    ${vb.map(v=>`<tr><td><b>${v.band}</b></td><td>${v.count}</td><td>${fmtSAR(v.value)}</td><td class="${wrCls(v.awarded?Math.round(100*v.won/v.awarded):null)}" style="font-weight:700">${v.awarded?Math.round(100*v.won/v.awarded)+'%':'—'}</td></tr>`).join('')}</tbody></table></div>
 </div>`;
}

// ===================== WIN / LOSS =====================
function rWinloss(){
 const WR_MIN=10;   // same rule as All Tenders: fewer than 10 decided tenders is too few to give a rate (audit bids-27)
 const byDim=(arr,lab)=>arr.filter(x=>x.awarded>0).map(x=>({l:lab(x),v:Math.round(100*x.won/x.awarded),aw:x.awarded,n:x.count,few:x.awarded<WR_MIN}));
 const few=t(' · too few to rate',' · عدد أقل من أن يُعطي نسبة'), grey='#B9C4CB';
 const svc=byDim(BA.service_mix,x=>dv(DSVC,x.name));
 const plat=byDim(BA.platform_mix,x=>dv(DPLAT,x.name));
 const vb=byDim(BA.value_bands,x=>x.band);
 const bdr=BA.bidder_dist.filter(x=>x.awarded>0).map(x=>({l:(x.n==='0'?t('No rivals','بدون منافسين'):x.n+t(' rivals',' منافسًا')),v:Math.round(100*x.won/x.awarded),aw:x.awarded,few:x.awarded<WR_MIN}));
 const wl=BA.winloss;
 const segs=[{l:t('EH won','فاز EH'),v:wl.awarded_eh,c:C.green},{l:t('Competitor won','فاز منافس'),v:wl.awarded_other,c:C.red}];
 $('s-winloss').innerHTML=
 `<div class="sech">${t('Win / loss performance','أداء الفوز / الخسارة')}</div><div class="secsub">${t('Where EH converts and where it does not. Win rates are over tenders with a recorded outcome — a small but telling sample ('+k.awarded+' awarded).','أين يفوز EH وأين لا. نِسب الفوز محسوبة على المنافسات ذات النتيجة المُسجّلة — عيّنة صغيرة لكنها دالّة ('+k.awarded+' مُرساة).')}</div>
 <div class="grid g2">
  <div class="card"><h3>${t('Head-to-head outcome','النتيجة المباشرة')}</h3><div class="note">${t('Among decided tenders, EH vs the field.','بين المنافسات المحسومة، EH مقابل المنافسين.')}</div>
   <div style="display:flex;align-items:center;gap:18px;justify-content:center;flex-wrap:wrap">${donut(segs,{center:pct(k.win_rate),csub:t('WIN RATE','نسبة الفوز')})}<div>${legend(segs)}</div></div>
   <div style="margin-top:12px;font-size:12px;color:#6B7C86;text-align:center">${t('EH won ','فاز EH ب ')}<b style="color:#2E7D46">${wl.awarded_eh}</b>${t(' · lost ',' · وخسر ')}<b style="color:#C0504D">${wl.awarded_other}</b>${t(' of '+k.awarded+' decided tenders.',' من '+k.awarded+' منافسة محسومة.')}</div></div>
  <div class="card"><h3>${t('Win rate vs competition intensity','نسبة الفوز مقابل حدّة المنافسة')}</h3><div class="note">${t('Rival counts exclude EH itself — the tracker\'s bidder count includes EH, so intensity = bidders − 1, grouped into bands. Each bar = win rate among decided tenders in that band; grey bars rest on fewer than '+WR_MIN+' decided tenders, too few to give a rate.','عدد المنافسين لا يشمل EH — عدد الشركات في الجدول يشمل EH، لذا حدّة المنافسة = عدد المتقدمين − 1، مجمّعة في نطاقات. كل عمود = نسبة الفوز بين المنافسات المحسومة في ذلك النطاق؛ والأعمدة الرمادية تستند إلى أقل من '+WR_MIN+' منافسات محسومة، وهو عدد أقل من أن يُعطي نسبة.')}</div>
   ${bdr.length?hbar(bdr,{val:d=>d.v,lab:d=>d.l,fmt:v=>v+'%',sub:d=>'('+d.aw+(d.few?few:'')+')',color:d=>d.few?grey:wrCol(d.v),rh:34,W:520,labw:110,vr:190}):'<div class="note">'+t('Not enough decided tenders with bidder counts.','لا توجد منافسات محسومة كافية بأعداد المتقدمين.')+'</div>'}</div>
 </div>
 <div class="card"><h3>${t('Win rate by service line','نسبة الفوز حسب مجال الخدمة')}</h3><div class="note">${t('Which capabilities convert best.','أي القدرات تحقّق أعلى معدّل فوز.')}</div>
   ${hbar(svc,{val:d=>d.v,lab:d=>d.l,fmt:v=>v+'%',sub:d=>'('+d.aw+t(' decided',' محسومة')+(d.few?few:'')+')',color:d=>d.few?grey:wrCol(d.v),maxlab:38,rh:54})}</div>
 <div class="card"><h3>${t('Win rate by platform','نسبة الفوز حسب المنصة')}</h3><div class="note">${t('Conversion by procurement channel.','معدّل الفوز حسب قناة الشراء.')}</div>
   ${plat.length?hbar(plat,{val:d=>d.v,lab:d=>d.l,fmt:v=>v+'%',sub:d=>'('+d.aw+t(' decided',' محسومة')+(d.few?few:'')+')',color:d=>d.few?grey:wrCol(d.v),maxlab:30,rh:54}):'<div class="note">'+t('Insufficient data.','بيانات غير كافية.')+'</div>'}</div>`;
}

// ===================== PRICING =====================
// one verdict on EH's price for the read-out, the chat and the Notes (12 Oct 2026, audit bids-16): a single 20% threshold,
// the same one that colours the "Median gap to lowest" figure. Prices include VAT (audit bids-03).
const PX_HIGH=20;
function pxVerdict(s){const hi=(s.median_gap||0)>PX_HIGH;
 return {hi:hi,en:hi?'EH usually prices well above the lowest bid, a pricing exposure worth reviewing':'EH usually prices close to the lowest bid',
  ar:hi?'يسعّر EH عادةً أعلى بكثير من أدنى عرض، وهو انكشاف سعري يستحق المراجعة':'يسعّر EH عادةً قريباً من أدنى عرض'};}
function pxCaveat(){const lost=(BA.bidlist||[]).filter(b=>b.outcome=='Lost'), why=lost.filter(b=>(b.lossreason||'').trim()).length, tn=(BA.pricing.rows||[]).filter(r=>r.tech_n).length;
 return t('Price is one lever, not the whole story: Saudi tenders also score technical merit, compliance and delivery capability, so a high price alone does not prove why a tender was lost. The tracker records a reason for '+why+' of '+lost.length+' lost tenders (grouped on the Executive Summary)'+(tn?', and bid sheets give technical scores for '+tn+' tender'+(tn==1?'':'s'):'; the bid sheets do not yet give technical scores')+'.',
  'السعر عامل واحد وليس القصة كلها: تُقيَّم المنافسات السعودية أيضاً على الجدارة الفنية والامتثال وقدرة التنفيذ، فالسعر المرتفع وحده لا يثبت سبب الخسارة. يسجّل الملف سبب الخسارة في '+why+' من '+lost.length+' منافسة خاسرة (مجمّعة في الملخّص التنفيذي)'+(tn?'، وتذكر كشوف المتقدمين درجات فنية في '+tn+' منافسة':'؛ ولا تذكر كشوف المتقدمين درجات فنية بعد')+'.');}
function pxGap(s){return (s.median_gap>0?'+':'')+s.median_gap+'%';}
function pxReadout(s){const v=pxVerdict(s);
 return t('Across the '+s.full+' tenders where EH and at least one rival are priced (all prices include VAT), EH was the lowest bidder '+s.cheapest_pct+'% of the time and sat at the '+s.avg_percentile+'th price percentile on average. The median gap to the cheapest bid is '+pxGap(s)+': '+v.en+'. ',
  'عبر '+s.full+' منافسة فيها سعر EH وسعر منافس واحد على الأقل (الأسعار كلها شاملة الضريبة)، كان EH صاحب العرض الأدنى في '+s.cheapest_pct+'% من الحالات، وجاء عند المئوي السعري '+s.avg_percentile+' في المتوسط. وسيط الفارق عن أرخص عرض '+pxGap(s)+': '+v.ar+'. ')+pxCaveat();}
function pxNote(){const s=BA.pricing.summary, v=pxVerdict(s);
 return t('On the '+s.full+' tenders where EH and at least one rival are priced (prices include VAT), the median gap to the lowest bid is '+pxGap(s)+': '+v.en+'. ','على '+s.full+' منافسة فيها سعر EH وسعر منافس واحد على الأقل (الأسعار شاملة الضريبة)، وسيط الفارق عن أدنى عرض '+pxGap(s)+': '+v.ar+'. ')+pxCaveat();}
let pxExpand={};
function togglePx(id){pxExpand[id]=!pxExpand[id];renderPricing();const el=document.querySelector('[onclick="togglePx('+id+')"]');if(el)el.focus();}   // keyboard focus stays on the card (#28)
function pxAll(v){BA.pricing.rows.forEach((r,i)=>pxExpand[i]=v);renderPricing();}
function pxSubmitted(r){const b=BA.bidlist.find(x=>x.year==r.year&&x.sn==r.sn);return b?tSub(b):r.bidders.some(b=>b.eh&&b.price);}   // 19 Oct 2026: tracker submission state (tSub) decides; a priced EH roster row is the fallback
function renderPricing(){
 const p=BA.pricing, s=p.summary, rows=p.rows;
 const cards=rows.map((r,i)=>{
   const open=!!pxExpand[i];
   const maxp=Math.max(...r.bidders.filter(b=>b.price).map(b=>b.price),1);
   const gapcls=r.gap>50?'vt-bad':r.gap>5?'vt-warn':'vt-good';
   const oc=r.status=='Cancelled'?'<span class="tag" style="background:#8A99A3;color:#10171C">'+t('CANCELLED','ملغاة')+'</span>':(r.won==null?(pxSubmitted(r)?'<span class="tag" style="background:#0B7F76">'+t('SUBMITTED','تم التقديم')+'</span>':'<span style="color:#5F7078;font-weight:700">'+t('PENDING','قيد الدراسة')+'</span>'):(r.won?'<span class="tag" style="background:#2E7D46">'+t('EH WON','فاز EH')+'</span>':'<span class="tag" style="background:#C0504D">'+t('LOST','خسارة')+'</span>'));
   // full bidder bars (shown when open)
   const tch=b=>b.tech!=null?` <span title="${esc(t('Technical score','الدرجة الفنية'))}" style="font-size:10.5px;font-weight:600;color:${b.tech>=(r.tech_best||101)?'#2E7D46':'#5F7078'};white-space:nowrap">${t('tech ','فني ')}<span dir="ltr">${b.tech}%</span></span>`:'';
   const bars=r.bidders.map(b=>{
     if(b.dq){return `<div style="display:flex;align-items:center;gap:8px;margin:3px 0;opacity:.6"><div style="width:230px;font-size:10.5px;color:#8A99A3;text-align:right" dir="auto">${esc(b.name)}</div>${r.tech_n?`<div style="min-width:58px">${tch(b)}</div>`:''}<div style="flex:1;height:15px;background:repeating-linear-gradient(45deg,#EEE,#EEE 4px,#E0E0E0 4px,#E0E0E0 8px);border-radius:3px;max-width:60px"></div><div style="font-size:10px;color:#B23A3A;font-weight:700">${t('DQ — non-compliant','مستبعد — غير مطابق')}</div></div>`;}
     if(b.undisclosed){return `<div style="display:flex;align-items:center;gap:8px;margin:3px 0;opacity:.85"><div style="width:230px;font-size:10.5px;color:${b.eh?'#1A5FAB':'#5A6A72'};font-weight:${b.eh?'700':'500'};text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" dir="auto">${esc(b.name)}</div>${r.tech_n?`<div style="min-width:58px">${tch(b)}</div>`:''}<div style="flex:1;height:15px;background:repeating-linear-gradient(90deg,#EFF2F4,#EFF2F4 6px,#E4E8EB 6px,#E4E8EB 12px);border-radius:3px;max-width:80px"></div><div style="font-size:10px;color:#5F7078;font-style:italic;white-space:nowrap">${t('undisclosed value','قيمة غير معلنة')}${b.won?' <span style="color:#2E7D46;font-weight:700;font-style:normal">★ '+t('won','فائز')+'</span>':''}</div></div>`;}
     const w=Math.max(b.price/maxp*100,2);
     const col=b.eh?'#1A5FAB':(b.won?'#2E7D46':'#9AABB5');
     const isWin=b.won;
     return `<div style="display:flex;align-items:center;gap:8px;margin:3px 0">
       <div style="width:230px;font-size:10.5px;color:${b.eh?'#1A5FAB':'#3A4A52'};font-weight:${b.eh?'700':'500'};text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" dir="auto">${b.lowest?'\u25bc ':''}${esc(b.name)}</div>${b.tech!=null?`<div style="min-width:58px">${tch(b)}</div>`:(r.tech_n?'<div style="min-width:58px"></div>':'')}
       <div style="flex:1"><div style="width:${w}%;height:15px;background:${col};border-radius:3px;min-width:3px"></div></div>
       <div style="font-size:10.5px;color:#1C2B33;font-weight:${b.eh?'700':'500'};white-space:nowrap;min-width:150px;text-align:left">${fmtSAR(b.price)}${isWin?' <span style="color:#2E7D46;font-weight:700">★ '+t('won','فائز')+'</span>':''}</div></div>`;
   }).join('');
   return `<div class="card" data-bk="${r.year}-${r.sn}" style="margin-bottom:10px;padding:0;overflow:hidden">
     <div tabindex="0" role="button" onkeydown="if(event.keyCode===13){this.click()}" onclick="togglePx(${i})" style="cursor:pointer;padding:12px 16px;display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:${open?'#F7FAFC':'#fff'}">
       <div style="min-width:70px"><b style="font-size:13px">#${r.sn}/${String(r.year).slice(2)}</b>${ntfChip(r.year+"-"+r.sn)}<div style="font-size:9px;color:#5F7078">${r.n!=null?r.n+' '+t('bidders','متقدمين'):t('bidder count unknown','عدد المتقدمين غير معروف')}${r.undisc_count?' · '+r.undisc_count+' '+t('undisclosed','غير معلنة'):''}${r.dq_count?' · '+r.dq_count+' '+t('DQ','مستبعد'):''}</div></div>
       <div style="flex:1;min-width:200px"><div dir="auto" style="font-size:11.5px;color:#1C2B33;font-weight:600;line-height:1.3">${esc(r.title)||'<span style=\'color:#aaa\'>'+t('(untitled tender)','(منافسة بلا عنوان)')+'</span>'}</div><div dir="auto" style="font-size:10px;color:#5F7078;margin-top:1px">${esc(r.client)}</div></div>
       <div style="text-align:right"><div style="font-size:9px;color:#5F7078;text-transform:uppercase;letter-spacing:.3px">${t('EH bid','عرض EH')}</div><div style="font-weight:700;font-size:12.5px;color:#1A5FAB">${r.eh!=null?fmtSAR(r.eh):((r.bidders&&r.bidders.some(b=>b.eh))||r.ehin?'<span style="color:#7A93B5;font-weight:600;font-size:10px;font-style:italic">'+t('bid submitted — undisclosed','عرض مقدَّم — غير معلن')+'</span>':'<span style="color:#6E7A82;font-weight:600;font-size:10px">'+t('no EH bid','لا عرض من EH')+'</span>')}</div></div>
       <div style="text-align:center"><div style="font-size:9px;color:#5F7078;text-transform:uppercase">${t('Rank','الترتيب')}</div><div style="font-weight:700;font-size:12.5px">${r.rank!=null?r.rank+'/'+r.n_priced:'\u2014'}</div></div>
       ${r.tech_n?`<div style="text-align:center" title="${esc(t('EH technical score and place among the '+r.tech_n+' scored bidders; best score '+r.tech_best+'%','الدرجة الفنية ل EH وترتيبها بين '+r.tech_n+' متقدمين لهم درجة؛ أعلى درجة '+r.tech_best+'%'))}"><div style="font-size:9px;color:#5F7078;text-transform:uppercase">${t('Technical','الفني')}</div><div style="font-weight:700;font-size:12.5px">${r.tech_eh!=null?'<span dir="ltr">'+r.tech_eh+'%</span>':'\u2014'}${r.tech_rank!=null?` <span style="font-weight:500;color:#5F7078">· ${r.tech_rank}/${r.tech_n}</span>`:''}</div></div>`:''}
       <div style="text-align:center"><div style="font-size:9px;color:#5F7078;text-transform:uppercase">${t('vs Low','مقابل الأدنى')}</div><div class="${r.gap!=null?gapcls:''}" style="font-weight:700;font-size:12.5px">${r.gap!=null?(r.gap>0?'+'+r.gap+'%':r.gap+'%'):'\u2014'}</div></div>
       <div style="min-width:78px;text-align:center">${oc}</div>
       <div style="font-size:13px;color:#5F7078;transform:rotate(${open?'90':'0'}deg);transition:.15s">\u25b8</div>
     </div>
     ${open?`<div style="padding:10px 16px 14px;border-top:1px solid #EEF2F0;background:#FBFCFD">
       <div style="font-size:10.5px;color:#8A99A3;margin-bottom:8px">${r.undisc_count?'<span style="color:#B07A2E;font-weight:600">'+t(r.undisc_count+' of '+(r.n!=null?r.n:r.bidders.length)+' bidders had no disclosed value (shown as undisclosed).',r.undisc_count+' من '+(r.n!=null?r.n:r.bidders.length)+' متقدمين بلا قيمة معلنة (تظهر كغير معلنة).')+'</span><br>':''}${t(r.n_priced+' priced bid'+(r.n_priced==1?'':'s')+' shown, lowest first — ',r.n_priced+' عرض مُسعّر مرتّبة من الأدنى — ')}<span style="color:#1A5FAB;font-weight:700">${t('EH in blue','EH بالأزرق')}</span>${r.n_priced>1?', <span style="color:#2E7D46;font-weight:700">▼ '+t('lowest','الأدنى')+'</span>':''}${r.win_price?', ★ = '+t('winning bid','العرض الفائز'):''}.</div>
       ${bars}${r.reason&&r.won!==true?`<div dir="auto" style="margin-top:9px;padding:7px 11px;border-inline-start:3px solid ${/Cancel/i.test(r.status||'')?'#8A99A3':'#C0504D'};background:${/Cancel/i.test(r.status||'')?'#F4F6F7':'#FBF3F2'};border-radius:4px;font-size:11px;color:#4A3836;line-height:1.55"><b style="color:${/Cancel/i.test(r.status||'')?'#5A6A72':'#A03A36'}">${t('Reason — not awarded / cancelled','\u0633\u0628\u0628 \u0639\u062f\u0645 \u0627\u0644\u062a\u0631\u0633\u064a\u0629 / \u0627\u0644\u0625\u0644\u063a\u0627\u0621')}:</b> ${esc(r.reason)}</div>`:''}</div>`:''}</div>`;
 }).join('');
 $('s-pricing').innerHTML=
 `<div class="sech">${t('Pricing intelligence','تحليل الأسعار')}</div><div class="secsub">${t('Every tender with a recorded bidder list — '+s.tenders+' in all. '+s.full+' have EH\'s price and at least one rival\'s (the ranking figures below are drawn from these, so they compare EH with the rivals whose price is known, not always the whole field); the rest list the bidders with prices where disclosed and “undisclosed value” otherwise. All prices include 15% VAT, as published on Etimad; EH\'s own offer is taken from the tracker\'s with-VAT column. '+s.total_bidders+' disclosed bids across '+s.total_names+' bidder entries. Select any tender for the full list.','كل منافسة لها قائمة متقدمين مُسجّلة — '+s.tenders+' إجمالاً. '+s.full+' منها فيها سعر EH وسعر منافس واحد على الأقل (وتُشتق أرقام الترتيب أدناه منها، فهي تقارن EH بالمنافسين المعروفة أسعارهم لا بكامل المتقدمين دائماً)؛ والباقي يسرد المتقدمين بالأسعار حيث أُعلنت وب«قيمة غير معلنة» فيما عدا ذلك. الأسعار كلها شاملة ضريبة القيمة المضافة 15% كما تُنشر في اعتماد، ويُؤخذ عرض EH من عمود السعر شاملاً الضريبة في ملف المتابعة. '+s.total_bidders+' عرضاً مُعلناً عبر '+s.total_names+' مُدخل متقدم. اختر أي منافسة لعرض القائمة الكاملة.')}</div>
 <div class="kstrip">
   ${kc(s.cheapest_pct+'%',t('Tenders where EH was cheapest','منافسات كان EH الأرخص فيها'),s.cheapest+t(' of ',' من ')+s.full+t(' with a rival priced',' فيها سعر منافس'),s.cheapest_pct>=40?'g':'r')}
   ${kc(s.avg_percentile+t('th',''),t('Avg price percentile','متوسط المئوي السعري'),t('1st=cheapest','1 = الأرخص'),s.avg_percentile<=40?'g':'r')}
   ${kc((s.median_gap>0?'+':'')+s.median_gap+'%',t('Median gap to lowest','وسيط الفارق عن الأدنى'),t('typical EH vs cheapest','EH نموذجياً مقابل الأرخص'),s.median_gap>20?'r':'g')}
   ${kc(s.median_win_gap==null?'\u2014':(s.median_win_gap>0?'+':'')+s.median_win_gap+'%',t('Median gap to winning bid','وسيط الفارق عن العرض الفائز'),s.median_win_gap==null?t('no competitor-won tenders with both prices','لا منافسات فاز بها منافس مع توفّر السعرين'):t('typical EH vs the bid that beat it \u00b7 '+s.win_gap_n+' tenders','EH نموذجياً مقابل العرض الذي تغلّب عليه \u00b7 '+s.win_gap_n+' منافسة'),s.median_win_gap!=null&&s.median_win_gap>20?'r':'g')}
   ${kc(s.tenders,t('Tenders with bidders','منافسات بها متقدمون'),s.full+t(' with a rival priced',' فيها سعر منافس'))}
 </div>
 <div style="display:flex;gap:8px;margin-bottom:12px"><button onclick="pxAll(true)" style="padding:6px 13px;border:1px solid #1A5FAB;background:#1A5FAB;color:#fff;border-radius:7px;font-size:11.5px;font-weight:600;cursor:pointer">${t('Expand all','توسيع الكل')}</button><button onclick="pxAll(false)" style="padding:6px 13px;border:1px solid #D5DEE2;background:#fff;color:#6B7C86;border-radius:7px;font-size:11.5px;font-weight:600;cursor:pointer">${t('Collapse all','طيّ الكل')}</button></div>
 ${cards}
 <div style="margin-top:14px;font-size:12px;color:#6B7C86;background:#FCF5F4;border:1px solid #F0D9D6;border-radius:8px;padding:11px 13px">
 <b>${t('Read-out:','الخلاصة:')}</b> ${pxReadout(s)}</div>`;
}

// ===================== COMPETITORS =====================
let showOneOff=false;
function toggleOneOff(){showOneOff=!showOneOff;renderCompetitors();}
function renderCompetitors(){
 const all=BA.competitors;
 const recurring=all.filter(c=>c.encounters>=2);
 const oneoff=all.filter(c=>c.encounters<2);
 const shown=showOneOff?all:recurring;
 const freq=recurring.slice().sort((a,b)=>b.encounters-a.encounters).slice(0,14);
 $('s-competitors').innerHTML=
 `<div class="sech">${t('Competitive landscape','المشهد التنافسي')}</div><div class="secsub">${t('Every company that has bid against EH, rebuilt directly from the detailed bidder sheets — '+all.length+' distinct competitors across the '+(BA.pricing.summary.eh_rosters!=null?BA.pricing.summary.eh_rosters:BA.pricing.summary.tenders)+' bid sheets that list EH.','كل شركة تقدّمت بعرض ضد EH، مُعاد بناؤها مباشرة من كشوف المتقدمين التفصيلية — '+all.length+' منافساً متمايزاً عبر '+(BA.pricing.summary.eh_rosters!=null?BA.pricing.summary.eh_rosters:BA.pricing.summary.tenders)+' كشف متقدمين يرد فيه EH.')}</div>
 <div class="card"><h3>${t('Most frequent competitors (shared tenders with EH)','المنافسون الأكثر تكراراً (منافسات مشتركة مع EH)')}</h3><div class="note">${t('How many tenders each competitor has bid in alongside EH. Red bars are competitors that have actually beaten EH to an award.','عدد المنافسات التي تقدّم فيها كل منافس إلى جانب EH. الأعمدة الحمراء منافسون تغلّبوا فعلاً على EH في الترسية.')}</div>
   ${hbar(freq,{val:d=>d.encounters,lab:d=>d.name,fmt:v=>v,sub:d=>d.wins?'· '+d.wins+t(' win vs EH',' فوز على EH'):'',color:d=>d.wins?C.red:C.blue,maxlab:40,rh:24})}</div>
 ${cmpCard()}
 <div class="card"><h3>${t('Competitor scorecard — head-to-head vs EH','بطاقة أداء المنافسين — مواجهة مباشرة مع EH')}</h3>
   <div class="note">${t('Encounters = shared tenders. Undercut = of the tenders where both were priced, the share where the competitor bid below EH. Won = tenders this competitor actually won.','المواجهات = المنافسات المشتركة. الخفض = من المنافسات التي سُعّر فيها الطرفان، نسبة تقديم المنافس بأقل من EH. الفوز = المنافسات التي فاز بها هذا المنافس فعلاً.')}</div>
   <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px;padding:10px 13px;background:#F4F8F5;border:1px solid #E3EAE5;border-radius:9px">
     <label style="display:flex;align-items:center;gap:7px;cursor:pointer;font-size:12.5px;font-weight:600;color:#3A4A52"><input type="checkbox" ${showOneOff?'checked':''} onchange="toggleOneOff()" style="width:15px;height:15px;cursor:pointer"> ${t('Show one-off bidders','عرض المتقدمين لمرة واحدة')}</label>
     <span style="font-size:11.5px;color:#8A99A3;flex:1;min-width:240px">${showOneOff?`${t('Showing all ','عرض جميع ')}<b>${all.length}</b>${t(' competitors.',' منافساً.')}`:`${t('Showing ','عرض ')}<b>${recurring.length}</b>${t(' recurring competitors. ',' منافساً متكرراً. ')}<b>${oneoff.length}</b>${t(' one-off bidders are hidden — a company that bid against EH only once is noise, not a pattern, and is not a recurring competitive threat. Tick the box to include them.',' متقدماً لمرة واحدة مخفيون — الشركة التي تقدّمت ضد EH مرة واحدة فقط ضجيج لا نمط، وليست تهديداً تنافسياً متكرراً. فعّل الخانة لتضمينهم.')}`}</span>
   </div>
 <table class="t"><thead><tr><th>#</th><th>${t('Competitor','المنافس')}</th><th>${t('Encounters','المواجهات')}</th><th>${t('Won vs field','فاز على الآخرين')}</th><th>${t('Times DQ\'d','مرات الاستبعاد')}</th><th>${t('Undercut EH','خفض عن EH')}</th><th>${t('Avg bid','متوسط العرض')}</th></tr></thead><tbody>
 ${shown.map((c,i)=>`<tr><td style="color:#5F7078">${i+1}</td><td><b dir="auto">${esc(c.name)}</b></td><td>${c.encounters}</td><td>${c.wins?`<b style="color:#C0504D">${c.wins}</b>`:'0'}</td><td>${c.dq||0}</td><td class="${c.undercut_pct>=67?'vt-bad':c.undercut_pct>=34?'vt-warn':''}" style="font-weight:700">${c.undercut_pct==null?'\u2014':c.undercut_pct+'%'}</td><td>${c.avg_price?fmtSAR(c.avg_price):'\u2014'}</td></tr>`).join('')}
 </tbody></table>
 <div style="font-size:11px;color:#5F7078;margin-top:10px">${t('Names are taken verbatim from the bidder sheets (mostly Arabic) and grouped by normalized spelling; very close name variants of the same firm may still appear as separate rows.','الأسماء مأخوذة حرفياً من كشوف المتقدمين (عربية غالباً) ومجمّعة حسب التهجئة المُوحّدة؛ وقد تظهر تنويعات قريبة جداً لاسم الشركة نفسها كصفوف منفصلة.')}</div></div>`;
}

// ===================== CLIENTS =====================
let clientValMode='all';
function setClientVal(m){clientValMode=m;rClients();}
function rClients(){
 const cl=BA.clients;
 const wonMode=clientValMode==='won';
 const byVal=cl.filter(c=>(wonMode?c.won_value:c.value)>0).sort((x,y)=>(wonMode?y.won_value-x.won_value:y.value-x.value)).slice(0,12);
 const totVal=cl.reduce((a,c)=>a+c.value,0);
 const top3=cl.slice(0,3).reduce((a,c)=>a+c.value,0);
 const lapsed=cl.filter(c=>c.lapsed).length, fresh=cl.filter(c=>c.isnew).length;
 $('s-clients').innerHTML=
 `<div class="sech">${t('Client intelligence','تحليل العملاء')}</div><div class="secsub">${t('Who EH bids to, the value each represents, and how the book is shifting between 2025 and 2026.','لمن يتقدّم EH، وقيمة كل عميل، وكيف تتغيّر المحفظة بين 2025 و2026.')}</div>
 <div class="kstrip">
   ${kc(k.clients,t('Distinct clients','عملاء متمايزون'),t('sending tenders','يطرحون منافسات'))}
   ${kc(Math.round(100*top3/totVal)+'%',t('Top-3 concentration','تركّز أعلى 3'),t('of tracked value','من القيمة المتتبَّعة'),top3/totVal>0.5?'r':'')}
   ${kc(lapsed,t('Lapsed clients','عملاء متوقّفون'),t('2025 only, no 2026','2025 فقط، بلا 2026'),'r')}
   ${kc(fresh,t('New in 2026','جدد في 2026'),t('first appeared','ظهروا حديثاً'),'g')}
 </div>
 <div class="card"><div class="cardhd"><div><h3>${wonMode?t('Top clients by value won by EH','أبرز العملاء حسب القيمة التي فاز بها EH'):t('Top clients by tracked value','أبرز العملاء حسب القيمة المتتبَّعة')}</h3></div>
   <div class="vtog" role="group" aria-label="${t('Value shown','القيمة المعروضة')}"><button class="vtb ${wonMode?'':'on'}" aria-pressed="${!wonMode}" onclick="setClientVal('all')">${t('All tracked offers','جميع العروض المتتبَّعة')}</button><button class="vtb ${wonMode?'on':''}" aria-pressed="${wonMode}" onclick="setClientVal('won')">${t('Won by EH','ما فاز به EH')}</button></div></div>
   <div class="note">${wonMode
     ?t('Sum of EH offer values on tenders EH won, per client. Clients where EH has not won a tender yet are not shown.'+(byVal.length?' '+byVal[0].name+' is the largest client by value won.':''),'مجموع قيم عروض EH في المنافسات التي فاز بها EH لكل عميل. لا تظهر العملاء الذين لم يفز EH بأي منافسة لديهم بعد.'+(byVal.length?' '+byVal[0].name+' أكبر عميل من حيث القيمة المكتسبة.':''))
     :t('Sum of EH offer values per client (partial where the tracker is not filled). '+(k.biggest_client?k.biggest_client+' is the largest client by value.':'')+'','مجموع قيم عروض EH لكل عميل (جزئي حيث لم يُملأ الجدول). '+(k.biggest_client?k.biggest_client+' أكبر عميل من حيث القيمة.':''))}</div>
   ${byVal.length?hbar(byVal,{val:d=>wonMode?d.won_value:d.value,lab:d=>d.name,fmt:v=>'SAR '+fmtM(v),color:d=>C.pal[byVal.indexOf(d)%C.pal.length],maxlab:38,rh:24}):'<div class="note">'+t('No won tenders with a recorded value in this period.','لا توجد منافسات مكتسبة بقيمة مسجّلة في هذه الفترة.')+'</div>'}</div>
 <div class="card"><h3>${t('Client value tiering — 2025 vs 2026','تدرّج قيمة العملاء — 2025 مقابل 2026')}</h3><div class="note">${t('Per-client split by year, with status. \"Lapsed\" = active in 2025 but silent in 2026 (re-engagement targets).','تقسيم كل عميل حسب السنة مع الحالة. «متوقّف» = نشط في 2025 وصامت في 2026 (أهداف إعادة تفعيل).')}</div>
 <table class="t"><thead><tr><th>${t('Client','العميل')}</th><th>${t('\'25 tenders','منافسات 25')}</th><th>${t('\'25 value','قيمة 25')}</th><th>${t('\'26 tenders','منافسات 26')}</th><th>${t('\'26 value','قيمة 26')}</th><th>${t('EH win','فوز EH')}</th><th>${t('Status','الحالة')}</th></tr></thead><tbody>
 ${cl.slice(0,20).map(c=>`<tr><td><b dir="auto">${esc(c.name)}</b></td><td>${c.bids25||'—'}</td><td>${c.value25?fmtSAR(c.value25):'—'}</td><td>${c.bids26||'—'}</td><td>${c.value26?fmtSAR(c.value26):'—'}</td><td class="${wrCls(c.win_rate)}" style="font-weight:700">${c.win_rate==null?'—':c.win_rate+'%'}</td><td>${c.lapsed?'<span style="color:#C0504D">'+t('Lapsed','متوقّف')+'</span>':(c.isnew?'<span style="color:#2E7D46">'+t('New 2026','جديد 2026')+'</span>':t('Active','نشط'))}</td></tr>`).join('')}
 </tbody></table></div>`;
}

// ===================== SERVICE & PLATFORM =====================
function rService(){
 const sm=BA.service_mix, pm=BA.platform_mix, du=BA.duration, ds=BA.dur_stats;
 const smSeg=sm.map((x,i)=>({l:dv(DSVC,x.name),v:x.count,c:C.pal[i%C.pal.length]}));
 $('s-service').innerHTML=
 `<div class="sech">${t('Service mix & channels','مزيج الخدمات والقنوات')}</div><div class="secsub">${t('What kind of work EH bids for, through which platforms, and at what project scale.','نوع الأعمال التي يتقدّم لها EH، وعبر أي منصات، وبأي حجم مشروع.')}</div>
 <div class="card"><h3>${t('Tenders by service line','المنافسات حسب مجال الخدمة')}</h3><div class="note">${t('From the assigned technical department (where recorded).','من الإدارة الفنية المُسندة (حيث سُجّلت).')}</div>
   <div style="display:flex;align-items:center;gap:16px;justify-content:center;flex-wrap:wrap">${donut(smSeg,{center:sm.reduce((a,x)=>a+x.count,0),csub:t('TENDERS','منافسات')})}<div>${legend(smSeg)}</div></div>
   <table class="t" style="margin-top:12px"><thead><tr><th>${t('Service line','مجال الخدمة')}</th><th>${t('Tenders','المنافسات')}</th><th>${t('Value','القيمة')}</th><th>${t('Win rate','نسبة الفوز')}</th></tr></thead><tbody>
   ${sm.map(x=>`<tr><td><b>${esc(dv(DSVC,x.name))}</b></td><td>${x.count}</td><td>${fmtSAR(x.value)}</td><td class="${wrCls(x.win_rate)}" style="font-weight:700">${x.win_rate==null?'—':x.win_rate+'%'}</td></tr>`).join('')}</tbody></table></div>
 <div class="card"><h3>${t('Tenders by platform','المنافسات حسب المنصة')}</h3><div class="note">${t('Procurement channels — Etimad is the Saudi government e-tendering portal.','قنوات الشراء — «اعتماد» منصة المنافسات الحكومية السعودية.')}</div>
   ${hbar(pm,{val:d=>d.count,lab:d=>dv(DPLAT,d.name),fmt:v=>v+t(' tenders',' منافسة'),sub:d=>d.win_rate!=null?'· '+t('win ','فوز ')+d.win_rate+'%':'',color:d=>C.pal[pm.indexOf(d)%C.pal.length],maxlab:30,rh:56})}</div>
 <div class="card"><h3>${t('Project duration distribution','توزيع مدة المشاريع')}</h3><div class="note">${t('Contract length of tenders (months), where recorded. Median '+ds.median+' months · mean '+ds.mean+' · longest '+ds.max+'.','مدة عقود المنافسات (بالأشهر) حيث سُجّلت. الوسيط '+ds.median+' شهراً · المتوسط '+ds.mean+' · الأطول '+ds.max+'.')}</div>
   ${barChart(du,{val:d=>d.count,lab:d=>dv(DDUR,d.band),fmt:v=>v,color:C.purple,h:200})}</div>`;
}

// ===================== TURNAROUND / DECISION DURATION =====================
function rFunnel(){
 const tu=BA.turnaround, f=BA.funnel, com=BA.committee, k2=BA.kpi;
 // categorize the decision/review window into clear named buckets
 const LBL={'≤7 days':t('Under 1 week','أقل من أسبوع'),'8–14 days':t('1 – 2 weeks','1 – 2 أسبوع'),'15–30 days':t('2 – 4 weeks','2 – 4 أسابيع'),'31–45 days':t('4 – 6 weeks','4 – 6 أسابيع'),'46+ days':t('Over 6 weeks','أكثر من 6 أسابيع')};
 const cats=tu.bands.map((b,i)=>({l:LBL[b.band]||b.band, v:b.count, i}));
 const comSeg=[{l:t('Accepted (decided to bid)','مقبولة (قرار التقديم)'),v:com.accept,c:C.green},{l:t('Rejected (decided to pass)','مرفوضة (قرار الاعتذار)'),v:com.reject,c:C.red}];
 const guarFmt='SAR '+fmtM(k2.total_guarantee);
 $('s-funnel').innerHTML=
 `<div class="sech">${t('Time allowed to bid','مهلة التقديم')}</div><div class="secsub">${t('How long clients give bidders to respond — the time from a tender being launched to its submission deadline. The client sets this window; EH\'s committee review, pricing and proposal all have to fit inside it.','المهلة التي يمنحها العملاء للمتقدمين — الزمن من طرح المنافسة حتى الموعد النهائي للتقديم. يحدّد العميل هذه المهلة، ويجب أن تتّسع لمراجعة لجنة EH والتسعير وإعداد العرض.')}</div>
 <div class="kstrip">
   ${kc(tu.mean+t(' days',' يوم'),t('Average time to bid','متوسط مهلة التقديم'),t('launch → deadline','الطرح → الموعد النهائي'))}
   ${kc(tu.median+t(' days',' يوم'),t('Median time to bid','وسيط مهلة التقديم'),t('typical tender','منافسة نموذجية'))}
   ${kc(tu.minv+'–'+tu.maxv,t('Range (days)','المدى (أيام)'),t('fastest → slowest','الأسرع → الأبطأ'))}
   ${kc(tu.n,t('Tenders measured','منافسات مقيسة'),t('with both dates','لها التاريخان'))}
 </div>
 <div class="card"><h3>${t('Time the client allows to bid (launch → deadline)','المهلة التي يتيحها العميل للتقديم (الطرح ← الموعد النهائي)')}</h3><div class="note">${t('Each tender placed into a band by the length of the window from launch to submission deadline. The client sets this window: it is not a measure of how fast EH works, and it is not win rate.','تُصنَّف كل منافسة في شريحة حسب طول المهلة من الطرح حتى الموعد النهائي للتقديم. يحدّد العميل هذه المهلة: فهي ليست مقياساً لسرعة عمل EH، وليست نسبة الفوز.')}</div>
   ${hbar(cats,{val:d=>d.v,lab:d=>d.l,fmt:v=>v+t(' tender'+(v==1?'':'s'),' منافسة'),color:d=>[C.red,C.orange,C.green,C.teal,C.blue][d.i]||C.blue,rh:34,maxlab:18})}
   <div style="margin-top:12px;font-size:12px;color:#6B7C86;background:#F2F7FC;border:1px solid #D6E4F2;border-radius:8px;padding:11px 13px">
   <b>${t('Read-out:','الخلاصة:')}</b> ${t('Clients allow ','يمنح العملاء ')}<b>${t(tu.mean+' days on average',tu.mean+' يوماً في المتوسط')}</b>${t(' from launch to deadline (median '+tu.median+'). The spread matters more: ',' من الطرح حتى الموعد النهائي (الوسيط '+tu.median+'). والتشتّت أهم: ')}<b>${t(tu.tight14+' of '+tu.n,tu.tight14+' من '+tu.n)}</b>${t(' tenders leave two weeks or less, and '+tu.tight7+' a week or less, for EH\'s committee review and a considered technical and pricing response. ',' منافسة تترك أسبوعين أو أقل، و'+tu.tight7+' أسبوعاً أو أقل، لمراجعة لجنة EH ولاستجابة فنية وسعرية متأنّية. ')}<i>${t('Caveat: windows use the deadline recorded in the tracker; where the client extended the deadline, the real window was longer.','تنبيه: تُحسب المهل من الموعد المسجّل في الملف؛ وحيث مدّد العميل الموعد كانت المهلة الفعلية أطول.')}</i></div></div>
 <div class="grid g2">
  <div class="card"><h3>${t('The bid / no-bid decision','قرار التقديم / عدم التقديم')}</h3><div class="note">${t('Once reviewed, how often the committee decides to pursue a tender versus pass on it.','بعد المراجعة، كم مرة تقرّر اللجنة متابعة منافسة مقابل الاعتذار عنها.')}</div>
   <div style="display:flex;align-items:center;gap:16px;justify-content:center;flex-wrap:wrap">${donut(comSeg,{center:Math.round(100*com.accept/(com.accept+com.reject))+'%',csub:t('PURSUED','متابعة')})}<div>${legend(comSeg)}</div></div></div>
  <div class="card"><h3>${t('Bank-guarantee exposure','انكشاف الضمان البنكي')}</h3><div class="note">${t('What \"guarantee exposure\" means.','ماذا يعني «انكشاف الضمان».')}</div>
   <div style="text-align:center;padding:6px 0 10px"><div style="font-size:34px;font-weight:800;color:#7B6BA8;line-height:1">${guarFmt}</div><div style="font-size:11px;color:#5F7078;text-transform:uppercase;letter-spacing:.5px;margin-top:4px">${t('total bid-bond value issued','إجمالي قيمة سندات العطاء المُصدرة')}</div></div>
   <div style="font-size:12px;color:#5A4A62;line-height:1.6;background:#F6F3FB;border:1px solid #E0D8F0;border-radius:8px;padding:11px 13px">${t('A ','')}<b>${t('bank guarantee','الضمان البنكي')}</b>${t(' (bid bond) is security a bidder must post to enter many government tenders. This figure is the cumulative value of the guarantees EH has issued across the tracked tenders — i.e. capital tied up as bid security. It is returned when EH is not awarded, or released on contract signing, so it represents committed-but-recoverable exposure, not a sunk cost. Only ',' (سند العطاء) تأمين يجب على المتقدّم تقديمه لدخول كثير من المنافسات الحكومية. هذا الرقم هو القيمة التراكمية للضمانات التي أصدرها EH عبر المنافسات المتتبَّعة — أي رأس مال مُجمّد كتأمين عطاء. يُعاد عند عدم ترسية EH، أو يُفرَج عنه عند توقيع العقد، فيمثّل انكشافاً ملتزَماً لكنه قابل للاسترداد لا تكلفة غارقة. فقط ')}${(k2.guarantee_n||0)<k2.total/2?t('a minority of','أقلية من'):t('some','بعض')}${t(' tenders in the tracker record a guarantee value, so the true figure is higher.',' منافسات في الجدول تسجّل قيمة ضمان، فالرقم الحقيقي أعلى.')}</div></div>
 </div>
 <div class="card"><h3>${t('Why bids were declined — '+BA.refused.length+' recorded no-bid decisions','لماذا اعتُذر عن المنافسات — '+BA.refused.length+' قرار عدم تقديم مُسجّل')}</h3>
   <div class="note">${t('When the committee decides to pass on a tender, the reason is logged in the comments column. These are the declined bids and exactly why; capturing this is how EH learns where to stop spending effort. ','عندما تقرّر اللجنة الاعتذار عن منافسة، يُسجَّل السبب في عمود الملاحظات. هذه هي العروض المرفوضة وأسبابها بدقّة؛ ورصد ذلك هو كيف يتعلّم EH أين يتوقّف عن بذل الجهد. ')}${(function(){const rc=BA.refusal_cats||[], n=(BA.refused||[]).length, top=rc.slice(0,2);if(!top.length)return '';
   return t('The most common recorded reasons: '+top.map(c=>c.cat+' ('+c.n+')').join(' and ')+', of '+n+' declines.','أكثر الأسباب المسجّلة: '+top.map(c=>dv(DCAT,c.cat)+' ('+c.n+')').join(' و')+'، من أصل '+n+' اعتذاراً.');})()}</div>
   <div style="display:flex;flex-wrap:wrap;gap:9px;margin-bottom:15px">
   ${BA.refusal_cats.map(rc=>{const cc=RCAT[rc.cat]||'#9AABB5';return `<div style="display:flex;align-items:center;gap:8px;background:${cc}14;border:1px solid ${cc}55;border-radius:9px;padding:8px 13px"><span style="font-size:17px;font-weight:800;color:${cc}">${rc.n}</span><span style="font-size:11.5px;color:#3A4A52;font-weight:600">${dv(DCAT,rc.cat)}</span></div>`;}).join('')}
   </div>
   <table class="t"><thead><tr><th>${t('Tender','المنافسة')}</th><th>${t('Project','المشروع')}</th><th>${t('Client','العميل')}</th><th>${t('Reason category','فئة السبب')}</th><th>${t('Recorded reason','السبب المُسجّل')}</th></tr></thead><tbody>
   ${BA.refused.map(r=>{const cc=RCAT[r.cat]||'#9AABB5';return `<tr><td><b>#${r.sn}/${String(r.year).slice(2)}</b>${ntfChip(r.year+"-"+r.sn)}</td><td dir="auto" style="max-width:180px;font-size:11px;line-height:1.35">${esc(r.title)||'\u2014'}</td><td dir="auto" style="max-width:120px;font-size:10.5px;color:#7B8A92">${esc(r.client)||'\u2014'}</td><td><span class="tag" style="background:${cc};white-space:nowrap">${dv(DCAT,r.cat)}</span></td><td dir="auto" style="max-width:330px;font-size:12px;color:#44525C;line-height:1.55">${esc(r.reason)}</td></tr>`;}).join('')}
   </tbody></table></div>`;
}

// ===================== ALL TENDERS (list view) =====================
// ===================== TENDER ANALYTICS (11 Oct 2026 — every rule below was challenged in the agent arena) =====================
// Everything is computed live from BA.bidlist; no figure on the page is typed in.
const TODAY=new Date(Date.now()+3*36e5).toISOString().slice(0,10);   // today in KSA
function dDays(a,b){return Math.round((Date.parse(b)-Date.parse(a))/864e5);}
function wilson(k,n){if(!n)return null;const z=1.959964,p=k/n,den=1+z*z/n,c=(p+z*z/(2*n))/den,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/den;return [Math.max(0,Math.round(100*(c-h))),Math.min(100,Math.round(100*(c+h)))];}
function tMed(a){a=a.filter(x=>x!=null).sort((x,y)=>x-y);if(!a.length)return null;const m=a.length>>1;return a.length%2?a[m]:Math.round((a[m-1]+a[m])/2);}
function tSub(b){return b.submitted!=null?!!b.submitted:(b.sub=='date'||b.sub=='yes');}
function tRej(b){return /reject|رفض/i.test(b.committee||'');}
function tAcc(b){return /accept|موافق/i.test(b.committee||'');}
// the day a result could first be expected: the deadline, or EH's submission date when the client extended the deadline
function tRef(b){return (b.subdate&&b.deadline&&b.subdate>b.deadline)?b.subdate:b.deadline;}
function tDaysPast(b){return b.deadline?dDays(tRef(b),TODAY):null;}
// Needs a result = pending, EH submitted, not declined by the committee, past the deadline
function tNeeds(b){const d=tDaysPast(b);return b.outcome=='Pending'&&tSub(b)&&!tRej(b)&&d!=null&&d>0;}
function tAhead(b){return b.outcome=='Pending'&&!!b.deadline&&b.deadline>=TODAY&&!tRej(b);}
function tAccNoSub(b){return tAcc(b)&&(b.sub=='none'||b.sub=='no')&&b.outcome=='Pending'&&(tDaysPast(b)||0)>0;}
function tLostNoBid(b){return b.outcome=='Lost'&&(['no','none','rejected'].indexOf(b.sub)>=0||!!b.sub_conflict);}
// on a lost tender with a named winner the tracker's value is the winner's price, not EH's offer
function tWinPrice(b){return b.outcome=='Lost'&&!!b.winner&&b.winner!='EH'&&!!b.value;}
function tRate(Lst){const d=Lst.filter(b=>b.outcome=='Won'||b.outcome=='Lost');const w=d.filter(b=>b.outcome=='Won').length;
 return {w:w,n:d.length,p:d.length?Math.round(100*w/d.length):null,ci:d.length>=10?wilson(w,d.length):null,nobid:d.filter(tLostNoBid)};}
function tYearsWith(f){const s={};(BAD.both.bidlist||[]).forEach(b=>{if(b[f])s[b.year]=1;});return s;}
const YR_AWD=tYearsWith('awarddate'), YR_SUBD=tYearsWith('subdate');
function tUnknownYrs(Lst){return [...new Set(Lst.filter(b=>!YR_SUBD[b.year]).map(b=>b.year))].sort();}
function tBadges(b){const B=[];const add=(l,en,ar)=>B.push({l:l,en:en,ar:ar});
 if(tLostNoBid(b))add('r','Counted as lost, but EH did not submit','محسوبة خسارة رغم أن EH لم تقدّم');
 if(b.deadline&&b.date&&b.deadline<b.date)add('r','Deadline is before the launch date','الموعد النهائي قبل تاريخ الطرح');
 if(b.subgap&&Math.abs(b.subgap.days)>=30)add('r','Submission dates disagree ('+Math.abs(b.subgap.days)+' days apart)','تواريخ التقديم متعارضة (فارق '+Math.abs(b.subgap.days)+' يوماً)');
 if(tSub(b)&&!b.subdate&&YR_SUBD[b.year]&&b.outcome!='Cancelled')add('a','Submitted, no date recorded','قُدِّم دون تاريخ مسجّل');
 if(b.outcome=='Lost'&&!b.winner&&!tLostNoBid(b)&&(lossCat(b.lossreason)||{}).k!=='tech')add('a','Lost, no winner recorded','خسارة دون فائز مسجّل');
 if((b.outcome=='Won'||b.outcome=='Lost')&&!b.awarddate&&YR_AWD[b.year]&&!tLostNoBid(b))add('a','Result, no award date','نتيجة دون تاريخ ترسية');
 if((b.outcome=='Won'||b.outcome=='Lost')&&b.nbid==null&&!tLostNoBid(b))add('a','Result, no bidder count','نتيجة دون عدد المتقدمين');
 if(tAccNoSub(b))add('a','Committee accepted, no submission recorded','قبلتها اللجنة دون تقديم مسجّل');
 if(b.deadline_stale)add('g','Deadline probably extended — tracker shows the original','الموعد مُدّد على الأرجح — الملف يُظهر الأصلي');
 return B;}
function tGap(b){return tBadges(b).some(x=>x.l!='g');}
function tChips(b){return tBadges(b).map(x=>`<span class="tchip tc-${x.l}" title="${esc(t(x.en,x.ar))}">${esc(t(x.en,x.ar))}</span>`).join('');}
// tracked value for a set of rows: EH offers and EH wins only (winner prices left out); very large = ≥20% of the total
function tValue(Lst,dropBig){const rows=Lst.filter(b=>b.value&&!tWinPrice(b));const tot=rows.reduce((a,b)=>a+b.value,0);
 const big=new Set(rows.length>=3?rows.filter(b=>b.value>=0.2*tot).map(b=>b.year+'-'+b.sn):[]);
 const kept=dropBig?rows.filter(b=>!big.has(b.year+'-'+b.sn)):rows;
 return {total:kept.reduce((a,b)=>a+b.value,0),n:kept.length,all:rows.length,big:big,dropped:dropBig?big.size:0};}
function tRateTxt(r){if(!r.n)return t('no tender with a result','لا منافسة لها نتيجة');
 if(!r.ci)return t(r.w+' won of '+r.n+' with a result — too few to give a rate',r.w+' فوز من '+r.n+' لها نتيجة — عدد أقل من أن يُعطي نسبة');
 return t(r.p+'% ('+r.w+' of '+r.n+'; likely between '+r.ci[0]+'% and '+r.ci[1]+'%)',r.p+'% ('+r.w+' من '+r.n+'؛ على الأرجح بين '+r.ci[0]+'% و'+r.ci[1]+'%)');}
// year-on-year sentence — replaces the typed "win rate fell sharply"
function tTrend(){const Lst=BAD.both.bidlist||[];const ys=[...new Set(Lst.map(b=>b.year))].sort();if(ys.length<2)return '';
 const y0=ys[ys.length-2],y1=ys[ys.length-1];const A=Lst.filter(b=>b.year==y0),B=Lst.filter(b=>b.year==y1);
 const r0=tRate(A),r1=tRate(B);const md=TODAY.slice(5);
 const sameA=A.filter(b=>b.date&&b.date.slice(5)<=md).length;
 let s=t(B.length+' tenders tracked in '+y1+' so far, against '+sameA+' by the same date in '+y0+' ('+A.length+' in the whole year) — part of any rise may be fuller tracking. ',
   B.length+' منافسة متتبَّعة في '+y1+' حتى الآن، مقابل '+sameA+' حتى التاريخ نفسه في '+y0+' ('+A.length+' في العام كاملاً) — وقد يعود جزء من أي ارتفاع إلى تتبّع أكمل. ');
 if(!r0.ci||!r1.ci)return s+t('Too few tenders have a result to compare win rates.','عدد المنافسات ذات النتيجة أقل من أن تُقارن نسب الفوز.');
 const ov=r0.ci[0]<=r1.ci[1]&&r1.ci[0]<=r0.ci[1];
 if(ov)return s+t('Win rate '+r0.p+'% → '+r1.p+'%, but with only '+r0.n+' and '+r1.n+' results the likely ranges ('+r0.ci[0]+'–'+r0.ci[1]+'% and '+r1.ci[0]+'–'+r1.ci[1]+'%) overlap, so there is no clear change.',
   'نسبة الفوز '+r0.p+'% ← '+r1.p+'%، لكن مع '+r0.n+' و'+r1.n+' نتيجة فقط تتداخل النطاقات المرجّحة ('+r0.ci[0]+'–'+r0.ci[1]+'% و'+r1.ci[0]+'–'+r1.ci[1]+'%)، فلا تغيّر واضح.');
 const up=r1.p>r0.p;return s+t('Win rate '+r0.p+'% → '+r1.p+'% — clearly '+(up?'higher':'lower')+' (likely ranges '+r0.ci[0]+'–'+r0.ci[1]+'% and '+r1.ci[0]+'–'+r1.ci[1]+'% do not overlap).',
   'نسبة الفوز '+r0.p+'% ← '+r1.p+'% — '+(up?'أعلى':'أدنى')+' بوضوح (النطاقان '+r0.ci[0]+'–'+r0.ci[1]+'% و'+r1.ci[0]+'–'+r1.ci[1]+'% لا يتداخلان).');}
function tLossSplit(Lst){const L2=Lst.filter(b=>b.outcome=='Lost'&&!tLostNoBid(b));let p=0,te=0,o=0;L2.forEach(b=>{const c=lossCat(b.lossreason);if(c&&c.k=='price')p++;else if(c&&c.k=='tech')te++;else o++;});return {n:L2.length,price:p,tech:te,other:o};}
function tTopClient(Lst){const W=Lst.filter(b=>b.outcome=='Won'&&b.value);const tot=W.reduce((a,b)=>a+b.value,0);if(W.length<3||!tot)return null;
 const g={};W.forEach(b=>{const k=(b.client||'').split('\n').pop().trim()||'—';g[k]=(g[k]||0)+b.value;});
 const top=Object.entries(g).sort((a,b)=>b[1]-a[1])[0];const nT=Lst.filter(b=>(b.client||'').indexOf(top[0])>=0).length;
 const big=W.slice().sort((a,b)=>b.value-a.value)[0];
 return {name:top[0],share:Math.round(100*top[1]/tot),ntend:nT,nall:Lst.length,big:big.year+'-'+big.sn,bigshare:Math.round(100*big.value/tot)};}
function tAwardLag(Lst){const d=Lst.filter(b=>b.awarddate&&b.deadline&&(b.outcome=='Won'||b.outcome=='Lost')).map(b=>dDays(tRef(b),b.awarddate)).filter(x=>x>=0);return {n:d.length,m:tMed(d)};}
function tHeadline(){const Lst=BA.bidlist||[];const ls=tLossSplit(Lst),tc=tTopClient(Lst),r=tRate(Lst);const parts=[];
 parts.push(t('win rate '+tRateTxt(r),'نسبة الفوز '+tRateTxt(r)));
 if(ls.n)parts.push(t(ls.price+' of '+ls.n+' lost bids were lost on price and '+ls.tech+' on technical rejection',ls.price+' من '+ls.n+' عرضاً خاسراً خسرت بسبب السعر و'+ls.tech+' برفض فني'));
 if(tc)parts.push(t('<bdi>'+esc(tc.name)+'</bdi> accounts for '+tc.share+'% of won value','<bdi>'+esc(tc.name)+'</bdi> يمثّل '+tc.share+'% من قيمة ما فاز به EH'));
 return t('On today\'s data: ','على بيانات اليوم: ')+parts.join(t('; ','؛ '))+t('. ','. ');}

const TF={year:'all',outcome:'all',platform:'all',svc:'all',q:'',flag:'all',bigx:false};
function setTF(kk,v){TF[kk]=v;TF.only=null;renderTenders();}
function platN(p){p=(p||'').toLowerCase();if(p.includes('etimad'))return 'Etimad';if(p.includes('ariba')||p.includes('sec')||p.includes('sap'))return 'SEC-SAP / SAP Ariba';if(p.includes('mail'))return 'Email';return p?'Other':'—';}
function uniqVals(fn){return [...new Set(BA.bidlist.map(fn).filter(x=>x&&x!=='—'))].sort();}
const SUBW={yes:['Submitted — date not recorded','قُدِّم العرض — التاريخ غير مسجّل'],
 no:['EH did not submit','لم تقدّم EH عرضاً'],
 rejected:['EH did not submit — the bid committee said no','لم تقدّم EH عرضاً — رفضت لجنة المنافسات المشاركة'],
 cancelled:['EH did not submit — the tender was cancelled','لم تقدّم EH عرضاً — أُلغيت المنافسة'],
 open:['Not submitted yet — the deadline is still open','لم يُقدَّم بعد — الموعد ما زال مفتوحاً'],
 none:['EH did not submit — no offer recorded','لم تقدّم EH عرضاً — لا عرض مسجّل'],
 unrecorded:['No submission recorded in the tracker','لا تقديم مسجّل في ملف المتابعة']};
function subCell(b){if(b.subdate)return `<span style="font-size:10.5px;color:#1A5FAB;font-weight:600;white-space:nowrap">${b.subdate}</span>${b.subsrc=='proposal'?`<div class="tnote">${t('from the proposal dates','من تواريخ العرضين')}</div>`:''}${b.subgap?`<div class="tnote">${t('proposals dated '+b.subgap.proposal,'العرضان بتاريخ '+b.subgap.proposal)}</div>`:''}`;
 const w=SUBW[b.sub]||SUBW.unrecorded, col=b.sub=='yes'?'#1A5FAB':(b.sub=='open'?'#3E86C8':'#77868F');
 return `<div dir="auto" style="font-size:10px;color:${col};max-width:150px;line-height:1.35;white-space:normal">${t(w[0],w[1])}</div>`;}
function dlCell(b){if(!b.deadline)return `<span style="color:#77868F;font-size:10px;white-space:normal">${t('No deadline recorded','لا موعد مسجّل')}</span>`;
 let s=`<span style="white-space:nowrap">${b.deadline}</span>`;
 if(tAhead(b)){const d=dDays(TODAY,b.deadline);const hot=d<=3&&!tSub(b);s+=`<div class="tnote" style="color:${hot?'#A03A36':'#3E86C8'};font-weight:${hot?700:600}">${d==0?t('closes today','يُغلق اليوم'):t('closes in '+d+' day'+(d==1?'':'s'),'يُغلق خلال '+d+' يوم')}</div>`;}
 else if(tNeeds(b)){const d=tDaysPast(b);const c=d>90?'#A03A36':(d>60?'#B5651D':'#6B7C86');s+=`<div class="tnote" style="color:${c};font-weight:${d>60?700:500}">${t(d+' days, no result',d+' يوماً دون نتيجة')}</div>`;}
 if(b.deadline_stale)s+=`<div class="tnote">${t('probably extended','مُدّد على الأرجح')}</div>`;
 return s;}
function tCSV(list){const H=['Ref','Year','Title','Client','Platform','Submission deadline','EH submitted','Days past deadline, no result','Outcome','Value (SAR, indicative)','Value note','Checks'];
 const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/\s+/g,' ').trim()+'"';
 const rows=list.map(b=>[b.year+'-'+b.sn,b.year,b.title,b.client,platN(b.platform),b.deadline||'',b.subdate||(tSub(b)?'submitted, no date':''),tNeeds(b)?tDaysPast(b):'',tOut(b),b.value||'',tWinPrice(b)?"winner's price, not EH's offer":'',tBadges(b).map(x=>x.en).join('; ')].map(q).join(','));
 const blob=new Blob(['﻿'+[H.map(q).join(',')].concat(rows).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='EH_tenders_'+(TF.flag=='all'?'list':TF.flag)+'_'+TODAY+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);}
let _tLast=[];
function tFlagOK(b){switch(TF.flag){case 'needs':return tNeeds(b);case 'ahead':return tAhead(b);case 'accnosub':return tAccNoSub(b);case 'gaps':return tGap(b);case 'stale':return !!b.deadline_stale;default:return true;}}
function renderTenders(){
 const _q=(document.activeElement&&document.activeElement.id==='tq')?[document.activeElement.selectionStart,document.activeElement.selectionEnd]:null;   // keep typing in the search box (audit bids-05)
 const OC={'Won':'#2E7A37','Lost':'#B23F2B','Not awarded':'#C98A1B','Cancelled':'#5E6B80','Pending':'#0072BB','Submitted':'#0B7F76'};   // EH status set (eh-shared.css v2)
 const list=BA.bidlist.filter(b=>
   (TF.year=='all'||b.year==TF.year)&&
   (TF.outcome=='all'||tOut(b)==TF.outcome)&&
   (TF.platform=='all'||platN(b.platform)==TF.platform)&&
   (TF.svc=='all'||b.svc==TF.svc)&&
   (!TF.q||((b.title+' '+b.client+' #'+b.sn).toLowerCase().includes(TF.q.toLowerCase())))&&
   tFlagOK(b)&&
   (!TF.only||TF.only.has(b.year+'-'+b.sn)));
 _tLast=list;
 const ss='padding:7px 10px;border:1px solid #CBD6DC;border-radius:7px;font-size:12px;color:#3A4A52;background:#fff;cursor:pointer';
 const sel=(kk,opts,lab,disp)=>`<div style="display:flex;flex-direction:column;gap:3px"><label style="font-size:10px;color:#8A99A3;text-transform:uppercase;letter-spacing:.4px;font-weight:600">${lab}</label><select onchange="setTF('${kk}',this.value)" style="${ss}">${['all',...opts].map(o=>`<option value="${o}" ${TF[kk]==o?'selected':''}>${o=='all'?t('All','الكل'):(disp?disp(o):o)}</option>`).join('')}</select></div>`;
 const outcomes=['Won','Lost','Not awarded','Cancelled','Submitted','Pending'].filter(o=>BA.bidlist.some(b=>tOut(b)==o));
 const FL={needs:[t('Needs a result','بانتظار نتيجة'),BA.bidlist.filter(tNeeds).length],ahead:[t('Deadline still open','الموعد ما زال مفتوحاً'),BA.bidlist.filter(tAhead).length],accnosub:[t('Accepted, no submission recorded','مقبولة دون تقديم مسجّل'),BA.bidlist.filter(tAccNoSub).length],gaps:[t('Data gaps to fix','ثغرات بيانات للتصحيح'),BA.bidlist.filter(tGap).length],stale:[t('Deadline probably extended','الموعد مُدّد على الأرجح'),BA.bidlist.filter(b=>b.deadline_stale).length]};
 const years=[...new Set(BA.bidlist.map(b=>String(b.year)))].sort();
 const ctrls=`<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px;background:#fff;border:1px solid #E3EAE5;border-radius:11px;padding:13px 15px" class="tctl">
   ${sel('year',years,t('Year','السنة'))}
   ${sel('outcome',outcomes,t('Outcome','النتيجة'),o=>dv(DOUT,o))}
   ${sel('platform',uniqVals(b=>platN(b.platform)),t('Platform','المنصة'),o=>dv(DPLAT,o))}
   ${sel('svc',uniqVals(b=>b.svc),t('Service line','مجال الخدمة'),o=>dv(DSVC,o))}
   ${sel('flag',Object.keys(FL).filter(k=>FL[k][1]>0||TF.flag==k),t('Show','عرض'),o=>FL[o][0]+' ('+FL[o][1]+')')}
   <div style="display:flex;flex-direction:column;gap:3px;flex:1;min-width:180px"><label style="font-size:10px;color:#8A99A3;text-transform:uppercase;letter-spacing:.4px;font-weight:600">${t('Search title / client / ref','البحث في العنوان / العميل / المرجع')}</label>
     <input id="tq" oninput="setTF('q',this.value)" value="${esc(TF.q)}" placeholder="${t('Type to filter…','للتصفية اكتب…')}" style="${ss};width:100%;cursor:text"></div>
   <button onclick="TF.year='all';TF.outcome='all';TF.platform='all';TF.svc='all';TF.q='';TF.flag='all';TF.bigx=false;TF.only=null;renderTenders()" style="padding:8px 14px;border:1px solid #D5DEE2;background:#F4F8F5;color:#6B7C86;border-radius:7px;font-size:12px;font-weight:600;cursor:pointer">${t('Reset','إعادة تعيين')}</button>
   <button onclick="tCSV(_tLast)" title="${t('Download the rows shown as a CSV file (opens in Excel)','تنزيل الصفوف المعروضة كملف CSV (يُفتح في Excel)')}" style="padding:8px 14px;border:1px solid #BFD3E6;background:#EEF5FB;color:#1A5FAB;border-radius:7px;font-size:12px;font-weight:700;cursor:pointer">${t('Export this list (CSV)','تصدير هذه القائمة (CSV)')}</button></div>`;
 // ---- summary strip for the rows shown
 const r=tRate(list), V=tValue(list,TF.bigx), nb=list.filter(b=>b.nbid!=null), need=list.filter(tNeeds), n90=need.filter(b=>tDaysPast(b)>90).length;
 const strip=`<div class="kstrip tstrip">
   ${kc(list.length,t('Tenders shown','المنافسات المعروضة'),t('of '+BA.bidlist.length,'من '+BA.bidlist.length))}
   ${kc(r.n,t('With a result','لها نتيجة'),t(r.w+' won · '+(r.n-r.w)+' lost',r.w+' فوز · '+(r.n-r.w)+' خسارة'))}
   ${kc(r.ci?r.p+'%':'—',t('Win rate','نسبة الفوز'),r.ci?t('likely '+r.ci[0]+'–'+r.ci[1]+'%','على الأرجح '+r.ci[0]+'–'+r.ci[1]+'%'):t(r.n?'too few results ('+r.n+')':'no results','نتائج أقل من الكافي ('+r.n+')'))}
   ${kc('SAR '+fmtM(V.total),t('Tracked value (indicative)','القيمة المتتبَّعة (تقريبية)'),t(V.n+' of '+list.length+' have a value'+(V.dropped?' · very large left out':''),V.n+' من '+list.length+' لها قيمة'+(V.dropped?' · دون الكبيرة جداً':'')))}
   ${kc(nb.length?tMed(nb.map(b=>b.nbid)):'—',t('Typical bidders','المتقدمون عادةً'),t('median of '+nb.length+' with a count','الوسيط من '+nb.length+' لها عدد'))}
   ${kc(need.length,t('Needs a result','بانتظار نتيجة'),n90?t(n90+' over 90 days',n90+' تجاوزت 90 يوماً'):t('submitted, past deadline','مقدَّمة وتجاوزت الموعد'),need.length?'r':'')}
 </div>`;
 // ---- what this view says (live sentences)
const ls=tLossSplit(list), tc=tTopClient(list), lag=tAwardLag(list);
 const S=[];
 if(r.n)S.push(t('EH won ','فاز EH ب')+'<b>'+tRateTxt(r)+'</b>'+(r.nobid.length?t(' — includes '+r.nobid.map(b=>b.year+'-'+b.sn).join(', ')+', counted as lost although EH did not submit; correct it in the tracker',' — يشمل '+r.nobid.map(b=>b.year+'-'+b.sn).join('، ')+' المحسوبة خسارة رغم عدم التقديم؛ صحّحها في الملف'):'')+'.');
 const KL=list.filter(b=>YR_SUBD[b.year]), uk=tUnknownYrs(list);
 if(TF.flag!='needs'&&KL.some(tSub)){const sb=KL.filter(tSub), ns=KL.filter(b=>b.outcome=='Pending'&&!tSub(b)&&!tAhead(b)).length, op=KL.filter(b=>b.outcome=='Pending'&&!tSub(b)&&tAhead(b)).length;
  S.push(t('Of the <b>'+sb.length+'</b> bids EH submitted, '+sb.filter(b=>b.outcome=='Won').length+' were won, '+sb.filter(b=>b.outcome=='Lost').length+' lost, '+sb.filter(b=>b.outcome=='Pending').length+' are awaiting a result and '+sb.filter(b=>b.outcome=='Cancelled').length+' were cancelled.'+(ns?' '+ns+' more pending tenders were not submitted, so no result will come for them.':'')+(op?' '+op+' are still open and not yet submitted.':'')+(uk.length?' (No submission records for '+uk.join(', ')+'.)':''),
   'من <b>'+sb.length+'</b> عرضاً قدّمه EH: '+sb.filter(b=>b.outcome=='Won').length+' فوز، و'+sb.filter(b=>b.outcome=='Lost').length+' خسارة، و'+sb.filter(b=>b.outcome=='Pending').length+' بانتظار النتيجة، و'+sb.filter(b=>b.outcome=='Cancelled').length+' ملغاة.'+(ns?' و'+ns+' منافسة معلّقة أخرى لم تُقدَّم، فلن تأتي لها نتيجة.':'')+(op?' و'+op+' ما زالت مفتوحة ولم تُقدَّم بعد.':'')+(uk.length?' (لا سجلات تقديم لعام '+uk.join('، ')+'.)':'')));}
 if(need.length)S.push(t('<b>'+need.length+'</b> submitted bids are past their deadline with no result recorded'+(n90?'; <b>'+n90+'</b> of them by more than 90 days':'')+(lag.n>=10?'. Results usually arrive about '+lag.m+' days after the deadline (median of '+lag.n+')':'')+'. Use <i>Show → Needs a result</i> to list them.',
   '<b>'+need.length+'</b> عرضاً مقدَّماً تجاوز موعده دون نتيجة مسجّلة'+(n90?'؛ منها <b>'+n90+'</b> تجاوزت 90 يوماً':'')+(lag.n>=10?'. تصل النتائج عادةً بعد نحو '+lag.m+' يوماً من الموعد (الوسيط من '+lag.n+')':'')+'. استخدم <i>عرض ← بانتظار نتيجة</i> لإظهارها.'));
 if(ls.n)S.push(t('Of '+ls.n+' lost bids, '+ls.price+' were lost on price and '+ls.tech+' on technical rejection; '+ls.other+' give no clear reason.','من '+ls.n+' عرضاً خاسراً، '+ls.price+' بسبب السعر و'+ls.tech+' برفض فني؛ و'+ls.other+' بلا سبب واضح.'));
 if(tc)S.push(t('<bdi>'+esc(tc.name)+'</bdi> is '+tc.ntend+' of the '+tc.nall+' tenders shown but '+tc.share+'% of won value; the largest single win ('+tc.big+') alone is '+tc.bigshare+'%.','<bdi>'+esc(tc.name)+'</bdi> يمثّل '+tc.ntend+' من '+tc.nall+' منافسة معروضة لكن '+tc.share+'% من قيمة ما فاز به EH؛ وأكبر فوز منفرد ('+tc.big+') وحده '+tc.bigshare+'%.'));
 const says=S.length?`<div class="card tsays"><h3>${t('What this view says','ما تقوله هذه القائمة')}</h3><ul>${S.map(x=>'<li>'+x+'</li>').join('')}</ul>
   <div class="tnote" style="margin-top:6px">${t('Values are indicative: on lost tenders with a named winner the tracker holds the winner\'s price, so those are left out of totals; some values include VAT. ','القيم تقريبية: في المنافسات الخاسرة ذات الفائز المسمّى يحمل الملف سعر الفائز، فتُستبعد من المجاميع؛ وبعض القيم تشمل الضريبة. ')}
   ${V.big.size?`<label style="cursor:pointer;white-space:nowrap"><input type="checkbox" ${TF.bigx?'checked':''} onchange="TF.bigx=this.checked;renderTenders()"> ${t('Leave very large tenders ('+[...V.big].join(', ')+') out of the value total','استبعاد المنافسات الكبيرة جداً ('+[...V.big].join('، ')+') من مجموع القيمة')}</label>`:''}</div></div>`:'';
 const rows=list.map(b=>`<tr data-bk="${b.year}-${b.sn}">
   <td><b>#${b.sn}</b>${ntfChip(b.year+"-"+b.sn)}<div style="font-size:9.5px;color:#5F7078">${b.year}</div>${tChips(b)}</td>
   <td style="font-size:10.5px;color:#7B8A92;white-space:nowrap">${b.date||'—'}</td>
   <td style="font-size:10.5px;color:#3A4A52">${dlCell(b)}</td>
   <td>${subCell(b)}</td>
   <td style="max-width:280px"><div dir="auto" style="font-size:11.5px;line-height:1.35">${esc(b.title)||'<span style="color:#bbb">—</span>'}</div></td>
   <td style="max-width:150px"><div dir="auto" style="font-size:11px;color:#3A4A52">${esc(b.client)||'—'}</div></td>
   <td style="font-size:11px;white-space:nowrap">${esc(dv(DPLAT,platN(b.platform)))}</td>
   <td style="font-size:10.5px;color:#6B7C86">${b.svc?dv(DSVC,b.svc):'—'}</td>
   <td style="text-align:right;font-size:11px;white-space:nowrap">${b.value?(tWinPrice(b)?`<span style="color:#8A99A3">${fmtSAR(b.value)}</span><div class="tnote">${t('winner\'s price','سعر الفائز')}</div>`:fmtSAR(b.value)+(V.big.has(b.year+'-'+b.sn)?`<div class="tnote" style="color:#8A5A12;font-weight:700">${t('very large','كبيرة جداً')}</div>`:'')):'—'}</td>
   <td style="text-align:center">${b.nbid!=null?b.nbid:'—'}</td>
   <td><span class="tag" style="background:${OC[tOut(b)]}">${t(tOut(b).toUpperCase(),DOUT[tOut(b)]||tOut(b))}</span>${b.lossreason&&b.outcome!='Won'?`<div dir="auto" style="font-size:9.5px;color:${b.outcome=='Cancelled'?'#77868F':'#A03A36'};margin-top:3px;max-width:175px;line-height:1.35">${esc(b.lossreason)}</div>`:''}</td>
   <td style="max-width:130px"><div dir="auto" style="font-size:10.5px;color:#6B7C86">${b.winner=='EH'?'<b style="color:#2E7D46">EH</b>':(esc(b.winner)||'—')}</div></td>
 </tr>`).join('');
 $('s-tenders').innerHTML=
 `<div class="sech">${t('All tracked tenders','جميع المنافسات المتتبَّعة')}</div><div class="secsub">${t('Every real tender in the workbooks (empty placeholder rows excluded). Filter by any column or search; the figures and sentences below follow the filters. ','كل منافسة فعلية في الملفات (بلا صفوف فارغة). صفِّ بأي عمود أو ابحث؛ الأرقام والجمل أدناه تتبع التصفية. ')}<b>${list.length}</b>${t(' of '+BA.bidlist.length+' shown.',' من '+BA.bidlist.length+' معروضة.')}</div>
 ${ctrls}
 ${TF.only?`<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:-4px 0 12px;background:#FFF8EC;border:1px solid #EAD9B0;border-radius:9px;padding:8px 13px;font-size:12px;color:#5C4A14"><b>${TF.onlyWhy?t('Showing the '+TF.only.size+' tenders behind “'+TF.onlyWhy+'”','عرض '+TF.only.size+' منافسة وراء «'+TF.onlyWhy+'»'):t('Showing the '+TF.only.size+' tender(s) flagged since '+(NTF.when||'your last visit'),'عرض '+TF.only.size+' منافسة/منافسات مُعلَّمة منذ '+(NTF.when||'آخر زيارة'))}</b><button onclick="TF.only=null;renderTenders()" style="margin-inline-start:auto;border:1px solid #D9C48E;background:#fff;color:#8A6D2E;border-radius:7px;padding:5px 11px;font-size:11.5px;font-weight:700;cursor:pointer">${t('Show all tenders','عرض كل المنافسات')}</button></div>`:''}
 ${strip}
 ${says}
 <div class="card" style="padding:6px 10px">
 <table class="t"><thead><tr><th>${t('Ref','المرجع')}</th><th>${t('Launched','الطرح')}</th><th>${t('Submission deadline','آجال تقديم العروض')}</th><th>${t('EH submitted','تاريخ تقديم EH')}</th><th>${t('Title','العنوان')}</th><th>${t('Client','العميل')}</th><th>${t('Platform','المنصة')}</th><th>${t('Service','الخدمة')}</th><th style="text-align:right">${t('Value (SAR, indicative)','القيمة (ريال، تقريبية)')}</th><th style="text-align:center">${t('Bidders','المتقدمون')}</th><th>${t('Outcome','النتيجة')}</th><th>${t('Winner','الفائز')}</th></tr></thead>
 <tbody>${rows||'<tr><td colspan="12" style="text-align:center;padding:30px;color:#5F7078">'+t('No tenders match these filters.','لا توجد منافسات مطابقة لهذه الفلاتر.')+'</td></tr>'}</tbody></table></div>`;
 if(_q){const i=$('tq');if(i){i.focus();try{i.setSelectionRange(_q[0],_q[1]);}catch(e){}}}
}
// ---- submission timing (shown on the Bid Turnaround tab)
function rTiming(){const el=$('s-funnel');if(!el)return;
 const R=(BA.bidlist||[]).filter(b=>b.subdate&&b.deadline&&!b.deadline_stale&&!b.sub_conflict&&!(b.subgap&&b.subgap.days<0)).map(b=>dDays(b.subdate,b.deadline)).filter(d=>d>=0);
 if(R.length<10)return;
 const bk=[[t('Deadline day','يوم الموعد'),d=>d==0],[t('1 day before','قبل يوم'),d=>d==1],[t('2–3 days before','قبل 2–3 أيام'),d=>d>=2&&d<=3],[t('4–7 days before','قبل 4–7 أيام'),d=>d>=4&&d<=7],[t('More than 7 days before','قبل أكثر من 7 أيام'),d=>d>7]].map(([l,f])=>({l:l,v:R.filter(f).length}));
 const close=R.filter(d=>d<=1).length, stale=(BA.bidlist||[]).filter(b=>b.deadline_stale).length;
 el.insertAdjacentHTML('beforeend',`<div class="card"><h3>${t('How close to the deadline EH submits','مدى قرب تقديم EH من الموعد النهائي')}</h3><div class="note">${t('EH submits a median of '+tMed(R)+(tMed(R)==1?' day':' days')+' before the deadline; '+close+' of '+R.length+' bids went in on the deadline day or the day before. Bids where the client extended the deadline without the tracker being updated are left out ('+stale+'). This shows timing only — it says nothing about whether late submissions win or lose.','يقدّم EH بوسيط '+tMed(R)+' يوم قبل الموعد؛ '+close+' من '+R.length+' عرضاً قُدّمت يوم الموعد أو قبله بيوم. تُستبعد العروض التي مدّد العميل موعدها دون تحديث الملف ('+stale+'). يُظهر هذا التوقيت فقط ولا يقول شيئاً عن أثره في الفوز أو الخسارة.')}</div>
 ${hbar(bk,{val:d=>d.v,lab:d=>d.l,fmt:v=>v+t(' bids',' عرض'),color:d=>d===bk[0]||d===bk[1]?C.orange:C.blue,maxlab:30,rh:40})}</div>`);}
(function(){try{document.head.insertAdjacentHTML('beforeend','<style>.tchip{display:inline-block;font-size:9.5px;font-weight:700;padding:1px 6px;border-radius:9px;margin:3px 3px 0 0;line-height:1.4;max-width:170px;white-space:normal}.tc-r{background:#FBE9E8;color:#A03A36}.tc-a{background:#FFF3DF;color:#8A5A12}.tc-g{background:#EEF2F4;color:#5F7078}.tnote{font-size:9.5px;color:#77868F;line-height:1.35;margin-top:2px;white-space:normal}.tsays ul{margin:6px 0 0;padding-inline-start:18px;font-size:12.5px;line-height:1.6;color:#3A4A52}.tsays li{margin-bottom:3px}.tstrip{margin-bottom:12px}body.dark .tc-r{background:#3A2223;color:#F2B8B5}body.dark .tc-a{background:#3A3020;color:#F0D19A}body.dark .tc-g{background:#24303A;color:#B7C5CE}body.dark .tsays ul{color:#DCE5EA}body.dark .tnote{color:#9FB3BE}body.dark .tctl{background:#151C21!important;border-color:#2C3A43!important}.vt-good{color:var(--eh-good)!important}.vt-warn{color:var(--eh-warn)!important}.vt-bad{color:var(--eh-bad)!important}</style>');}catch(e){}})();
// ---- live text for two Notes & Limits cards (replace typed text, 11 Oct 2026)
function tPipeNote(){const Lst=(BA.bidlist||[]).filter(b=>YR_SUBD[b.year]);const uk=tUnknownYrs(BA.bidlist||[]);if(!Lst.length)return t('The tracker has no submission records yet, so pending tenders cannot be split into submitted and not submitted.','لا سجلات تقديم في الملف بعد، فيتعذّر فصل المعلّقة إلى مقدَّمة وغير مقدَّمة.');const P=Lst.filter(b=>b.outcome=='Pending');const s=P.filter(tSub);const need=Lst.filter(tNeeds);const n90=need.filter(b=>tDaysPast(b)>90).length;const lag=tAwardLag(Lst);
 return t('Of the '+P.length+' tenders still marked pending, EH submitted '+s.length+'. The other '+(P.length-s.length)+' were declined by the bid committee, have no submission recorded or are not yet due, so most will never produce a result. Of the submitted ones, '+need.length+' are past their deadline with no result recorded ('+n90+' by more than 90 days) — the "Needs a result" view on All Tenders lists them for chasing.'+(lag.n>=10?' Results usually arrive about '+lag.m+' days after the deadline (median of '+lag.n+' tenders with an award date).':'')+' Open value counts only what EH actually offered.'+(uk.length?' '+uk.join(', ')+' has no submission records, so it is left out of these counts.':''),
  'من '+P.length+' منافسة ما زالت معلّقة، قدّم EH عروضاً في '+s.length+'. أما الـ'+(P.length-s.length)+' الأخرى فرفضتها لجنة المنافسات أو لا تقديم مسجّل لها أو لم يحن موعدها، فمعظمها لن تأتي له نتيجة. ومن المقدَّمة، '+need.length+' تجاوزت موعدها دون نتيجة مسجّلة ('+n90+' تجاوزت 90 يوماً) — وتعرضها قائمة «بانتظار نتيجة» في «جميع المنافسات» للمتابعة.'+(lag.n>=10?' تصل النتائج عادةً بعد نحو '+lag.m+' يوماً من الموعد (الوسيط من '+lag.n+' منافسة لها تاريخ ترسية).':'')+' والقيمة المفتوحة تحسب ما عرضه EH فعلاً فقط.'+(uk.length?' لا سجلات تقديم لعام '+uk.join('، ')+'، فاستُبعد من هذه الأعداد.':''));}
function tYearNote(){const Lst=BAD.both.bidlist||[];const ys=[...new Set(Lst.map(b=>b.year))].sort();
 const per=ys.map(y=>{const A=Lst.filter(b=>b.year==y);return {y:y,n:A.length,r:A.filter(b=>b.outcome=='Won'||b.outcome=='Lost').length};});
 const lst=per.map(p=>p.r+t(' of ',' من ')+p.n+t(' in ',' في ')+p.y).join(t(' and ',' و'));
 return t('Both years are mostly without a recorded result: '+lst+' have one. The current year is still running and outcomes lag the deadline by weeks to months, so recent months look emptier than they will. '+tTrend(),'معظم منافسات العامين بلا نتيجة مسجّلة: '+lst+' لها نتيجة. والعام الحالي ما زال جارياً وتتأخّر النتائج عن الموعد أسابيع إلى أشهر، فتبدو الأشهر الأخيرة أقل مما ستكون. '+tTrend());}

// ===================== NOTES & LIMITATIONS =====================
function rLimitations(){
 const lim=[
  [t('Activity flags are per-browser','إشعارات النشاط خاصة بكل متصفح'),t('The NEW/UPD chips, tab badges and the \"since your last visit\" strip compare the current data against a snapshot saved in this browser the last time you opened the dashboard. They are personal to this device and browser: a colleague sees their own flags, clearing browser data resets them, and the first visit shows none. Visiting a tab marks its items as seen.','رقائق جديد/تحديث وشارات التبويبات وشريط «منذ آخر زيارة» تقارن البيانات الحالية بلقطة محفوظة في هذا المتصفح منذ آخر فتح للوحة. وهي خاصة بهذا الجهاز والمتصفح: يرى الزميل إشعاراته الخاصة، ومسح بيانات المتصفح يعيد ضبطها، والزيارة الأولى لا تُظهر شيئاً. وزيارة التبويب تُعلّم عناصره كمقروءة.')],
  [t('Open pipeline is mostly not live','معظم المنافسات المفتوحة ليست قائمة فعلاً'),tPipeNote()],
  [t('Small outcome sample','عيّنة نتائج صغيرة'),t('Only '+BA.kpi.awarded+' of '+BA.kpi.total+' tenders in this view have a recorded decision and '+BA.pricing.summary.full+' have EH\'s price and at least one rival\'s. Every win-rate figure — overall and especially the slices by service line, platform, value band and rival count — is computed off those '+BA.kpi.awarded+', so most breakdowns rest on a handful of tenders. Read them as anecdotes, not statistics.',BA.kpi.awarded+' فقط من '+BA.kpi.total+' منافسة في هذا النطاق لها قرار مُسجّل و'+BA.pricing.summary.full+' فيها سعر EH وسعر منافس واحد على الأقل. كل رقم لنسبة الفوز — إجمالاً وخاصة التقسيمات حسب مجال الخدمة والمنصة وشريحة القيمة وعدد المنافسين — محسوب من تلك ال'+BA.kpi.awarded+'، فمعظم التفصيلات تستند إلى عدد قليل من المنافسات. اقرأها كحكايات لا كإحصاءات.')],
  [t('Pricing ≠ full picture','التسعير ≠ الصورة الكاملة'),pxNote()],
  [t('Year-on-year comparisons are fragile','المقارنات السنوية هشّة'),tYearNote()],
  [t('Recording is not random','التسجيل ليس عشوائياً'),t('Tenders with a logged outcome or pricing are likely those that progressed furthest or that someone chose to complete. If wins or painful losses get logged more diligently, the recorded win rate is biased in an unknown direction. "Win rate among tenders with an outcome" is not the same as the true win rate.','المنافسات ذات النتيجة أو التسعير المُسجّل غالباً هي التي تقدّمت أكثر أو اختار أحدهم إكمالها. وإذا سُجّلت الانتصارات أو الخسائر المؤلمة بعناية أكبر، فنسبة الفوز المُسجّلة منحازة باتجاه مجهول. «نسبة الفوز بين المنافسات ذات النتيجة» ليست كنسبة الفوز الحقيقية.')],
  [t('Competitor / client counts undercount','أعداد المنافسين / العملاء أقل من الحقيقة'),t('The Arabic↔English name reconciliation matches the major recurring rivals and big clients well, but many one-off Arabic-named SMEs go unmatched. "Competitors faced" counts matched competitors only; the real field is larger, and some small clients may be split across name variants.','مطابقة الأسماء عربي↔إنجليزي تُطابق المنافسين المتكررين الكبار والعملاء الكبار جيداً، لكن كثيراً من المنشآت الصغيرة بأسماء عربية لمرة واحدة تبقى دون مطابقة. «المنافسون المواجَهون» يعدّ المطابقين فقط؛ فالميدان الحقيقي أكبر، وقد ينقسم بعض العملاء الصغار عبر تنويعات الاسم.')],
  [t('No market denominator','لا مقام سوقي'),t('The dashboard only sees tenders EH tracked — not the tenders EH never bid on or never saw. It therefore cannot measure true market share or bid/no-bid quality. Win rate here is conditional on having bid.','ترى اللوحة فقط المنافسات التي تتبّعها EH — لا التي لم يتقدّم لها EH أو لم يرها قط. لذا يتعذّر قياس الحصة السوقية الحقيقية أو جودة قرار التقديم. ونسبة الفوز هنا مشروطة بالتقديم.')],
  [t('Turnaround is a proxy','مدة القرار مؤشر تقريبي'),t('The workbook records department sign-off as accept/reject but not the date of each review, so true per-department cycle time cannot be measured. The launch-to-deadline window is the closest available stand-in.','يسجّل الملف اعتماد الإدارة كقبول/رفض دون تاريخ كل مراجعة، فيتعذّر قياس زمن الدورة الحقيقي لكل إدارة. ونافذة الطرح-إلى-الموعد النهائي أقرب بديل متاح.')],
  [t('Single self-reported source','مصدر واحد ذاتي التقرير'),t('All figures come from EH\'s own tracking workbooks, a snapshot auto-refreshed hourly from the live tracker by the publishing workflow, yet still self-reported with no cross-check against official Etimad award records. Value fields also mix offered and awarded bases and should be read as proxies.','كل الأرقام من ملفات تتبّع EH الخاصة، وهي تُحدَّث تلقائياً كل ساعة من المتتبّع المباشر عبر منظومة النشر، لكنها تبقى ذاتية التقرير دون مطابقة مع سجلات ترسية اعتماد الرسمية. كما تخلط حقول القيمة بين أسس العرض والترسية وينبغي قراءتها كمؤشرات تقريبية.')],
 ];
 $('s-limitations').innerHTML=
 `<div class="sech">${t('Notes & limitations','ملاحظات وحدود')}</div><div class="secsub">${t('An honest analyst read on what this dashboard can and cannot tell you. The analytics are only ever as strong as the completeness of the tracking data behind them.','قراءة محلّل صادقة لما تستطيع هذه اللوحة إخبارك به وما لا تستطيع. فالتحليلات قوية بقدر اكتمال بيانات التتبّع خلفها فقط.')}</div>
 <div class="card" style="background:#FFF8EC;border-color:#F0DDB0"><h3 style="color:#8A6D2E">${t('Bottom line','الخلاصة')}</h3><div style="font-size:13px;color:#5A4A2E;line-height:1.6">${t('Use this dashboard to ','استخدم هذه اللوحة ل')}<b>${t('spot patterns and frame questions','رصد الأنماط وصياغة الأسئلة')}</b>${t(' — where EH may be losing, which clients are slipping, where pricing looks exposed — not to settle them with precision. ',' — أين قد يخسر EH، وأي العملاء يتراجعون، وأين يبدو التسعير مكشوفاً — لا لحسمها بدقّة. ')}${tHeadline()}${t('Treat the exact percentages as indicative. The single highest-leverage fix is upstream: ','تعامل مع النسب الدقيقة كمؤشرات. وأعلى إصلاح أثراً يقع في المنبع: ')}<b>${t('record an outcome and a loss reason for every closed tender, capture the technical score alongside price, and keep a bid/no-bid log.','سجّل نتيجة وسبب خسارة لكل منافسة مُغلقة، والتقط الدرجة الفنية إلى جانب السعر، واحتفظ بسجل تقديم/عدم تقديم.')}</b>${t(' Do that and most caveats below shrink on their own.',' افعل ذلك وستتقلّص معظم التحفّظات أدناه تلقائياً.')}</div></div>
 ${lim.map(([h,b])=>`<div class="card"><h3>${h}</h3><div style="font-size:12.5px;color:#4A5A62;line-height:1.6">${b}</div></div>`).join('')}`;
}

// ===================== WATCHLIST =====================
function rWatchlist(){
 const SEVC={high:'#B23A3A',med:'#E8862E',low:'#2E7D46'};
 $('s-watchlist').innerHTML=
 `<div class="sech">${t('Watchlist — prioritised alerts','قائمة المتابعة — تنبيهات مُرتّبة')}</div><div class="secsub">${t('Auto-flagged signals from the bid data that warrant attention, ranked by severity.','إشارات مُبرزة تلقائياً من بيانات المنافسات تستحق الانتباه، مُرتّبة حسب الأهمية.')}</div>
 <div class="wl">${BA.watchlist.map(f=>`<div class="wli ${f.sev}"><span class="wlk" style="background:${SEVC[f.sev]}">${esc(L==='ar'?(f.kind_ar||f.kind):f.kind)}</span><span>${esc(L==='ar'?(f.text_ar||f.text):f.text)}</span></div>`).join('')}</div>`;
}

function rChrome(){var el;
 if(el=$('h-title'))el.textContent=t('Bid & Tender Intelligence','تحليلات المنافسات والعطاءات');
 if(el=$('h-sub'))el.textContent=t('Environmental Horizons (Afaq Al-Biah) — competitive bid analytics, '+(SCOPE==='both'?'tracking years ':'tracking year ')+exScopeLabel(),'آفاق البيئة (Afaq Al-Biah) — تحليلات تنافسية للمنافسات، '+(SCOPE==='both'?'سنوات التتبّع':'سنة التتبّع')+' \u2066'+exScopeLabel()+'\u2069');
 if(el=$('h-pill'))el.innerHTML=t(k.total+' tenders tracked<br>SAR '+Math.round(k.pipeline/1e6)+'M tracked · '+Math.round(k.open_pipeline/1e6)+'M open',k.total+' منافسة متتبَّعة<br>'+Math.round(k.pipeline/1e6)+'م متتبَّعة · '+Math.round(k.open_pipeline/1e6)+'م مفتوحة');
 if(el=$('sc-both'))el.textContent=t('Both','الكل');
 if(el=$('h-foot'))el.textContent=t('Generated for Environmental Horizons · figures reflect the bid-tracking workbooks and are partial where the live trackers are still being filled · self-contained dashboard.','أُعدّت لصالح آفاق البيئة · تعكس الأرقام جداول تتبّع المنافسات وهي جزئية حيثما لا تزال قيد التعبئة · لوحة مستقلة.');}
function renderAll(){k=BA.kpi;rNtf();rKPI();rOverview();rPipeline();rWinloss();renderPricing();renderCompetitors();rClients();rService();rFunnel();rTiming();renderTenders();rExecutive();rLimitations();rWatchlist();rChrome();}

// ===================== EXECUTIVE SUMMARY (Sep 2026) =====================
// Everything here is computed from the BA block of the active scope at render time — no stored numbers.
// Fields added by bid_analytics2.py in Sep 2026 (value_won, open_stale90, won_value …) are used when present and
// derived from bidlist / competitors when a build predates them, so the tab never shows a blank.
const EXC={won:'#2E7A37',lost:'#B23F2B',pend:'#0072BB',stale:'#C98A1B',grey:'#9DABC5',ink:'#15224D'};   // EH status set (eh-shared.css v2)
function exAge(b){ if(b.age_days!=null)return b.age_days; if(!b.date)return null; return Math.round((Date.now()-new Date(b.date).getTime())/864e5); }
function exData(B){
 const bl=B.bidlist||[], k=B.kpi||{}, f=B.funnel||{};
 const won=bl.filter(b=>b.outcome==='Won'), lost=bl.filter(b=>b.outcome==='Lost'), open=bl.filter(b=>b.outcome==='Pending');
 const decided=won.length+lost.length;
 const sum=(A,fn)=>A.reduce((s,b)=>s+(fn(b)||0),0);
 const stale90=open.filter(b=>(exAge(b)||0)>90), stale180=open.filter(b=>(exAge(b)||0)>180);
 const accepted=f.committee_accept!=null?f.committee_accept:(k.committee_accept||0), submitted=f.submitted!=null?f.submitted:(k.submitted||0);
 return {
  total:k.total||bl.length, reviewed:k.committee_total||0, accepted, submitted, decided, wonN:won.length, lostN:lost.length,
  winRate:decided?Math.round(100*won.length/decided):null,
  valueWon:k.value_won!=null?k.value_won:sum(won,b=>b.value), valueLost:k.value_lost!=null?k.value_lost:sum(lost,b=>b.value),
  openN:open.length, openValue:k.open_pipeline!=null?k.open_pipeline:sum(open,b=>b.value),
  stale90N:k.open_stale90!=null?k.open_stale90:stale90.length, stale90V:k.open_stale90_value!=null?k.open_stale90_value:sum(stale90,b=>b.value),
  stale180N:k.open_stale180!=null?k.open_stale180:stale180.length,
  avgBidders:k.avg_bidders, maxBidders:k.max_bidders, guarantee:k.total_guarantee||0, guaranteeN:k.guarantee_n,
  acceptedNotSubmitted:k.accepted_not_submitted!=null?k.accepted_not_submitted:Math.max(0,accepted-submitted),
  lostNoWinner:k.lost_no_winner!=null?k.lost_no_winner:lost.filter(b=>!b.winner).length,
  lostNoReason:k.lost_no_reason!=null?k.lost_no_reason:lost.filter(b=>!(b.lossreason||'').trim()).length,
  unclassified:k.unclassified!=null?k.unclassified:bl.filter(b=>!b.svc).length,
  compWinsMatched:(B.competitors||[]).reduce((s,c)=>s+(c.wins||0),0),
  open, lost, won
 };
}
// win-rate change: grey and "not significant" when the likely ranges of the two years overlap (12 Oct 2026, audit bids-22)
function exDeltaWR(cur,prev){ if(!cur||!prev||cur.winRate==null||prev.winRate==null)return ''; const a=wilson(cur.wonN,cur.decided), b=wilson(prev.wonN,prev.decided);
 if(a&&b&&(a[1]<b[0]||b[1]<a[0]))return exDelta(cur.winRate,prev.winRate,'pt',true); const dd=cur.winRate-prev.winRate; if(!dd)return exDelta(0,0,'pt',true);
 return `<span class="exd">${dd>0?'▲':'▼'} ${Math.abs(dd)} ${t('pts vs prior year · not significant','نقطة عن العام السابق · فرق غير دالّ')}</span>`; }
function exDelta(cur,prev,unit,goodUp){ if(cur==null||prev==null)return ''; const d=cur-prev; if(!d)return `<span class="exd">${t('unchanged vs prior year','دون تغيير عن العام السابق')}</span>`;
 const good=goodUp?d>0:d<0; return `<span class="exd ${good?'up':'down'}">${d>0?'▲':'▼'} ${unit==='pt'?Math.abs(d)+' '+t('pts','نقطة'):unit==='M'?'SAR '+fmtM(Math.abs(d)):Math.round(Math.abs(d)*10)/10} ${t('vs prior year','عن العام السابق')}</span>`; }
// Arabic: mirror x positions and swap text anchors (12 Oct 2026)
function exRTL(W){const R=document.documentElement.dir==='rtl';return {R:R,X:x=>R?W-x:x,A:a=>R?(a==='end'?'start':a==='start'?'end':a):a,B:(x,w)=>R?W-x-w:x};}
function exSvgHead(W,title,sub){ const m=exRTL(W); return `<text x="${m.X(14)}" y="20" ${exTA(m,'start')} class="exT">${esc(title)}</text>${sub?`<text x="${m.X(14)}" y="36" ${exTA(m,'start')} class="exS">${esc(sub)}</text>`:''}`; }
function exTA(m,a){return m.R?`text-anchor="${a}" direction="rtl"`:`text-anchor="${a}"`;}   // Arabic SVG text: right-to-left run; the anchor is read in that direction (audit bids-20)
function exScopeLabel(){ return SCOPE==='both'?YRS:SCOPE.slice(1); }
function exBtn(id,name){ return `<button class="png" onclick="exPNG('${id}','${name}')" title="${t('Download this chart as a PNG image','تنزيل هذا الرسم كصورة PNG')}">${t('Export PNG','تصدير PNG')}</button>`; }
function exGo(tab,filters){ if(filters){Object.keys(filters).forEach(kk=>{TF[kk]=filters[kk];}); renderTenders();} go(tab); }

// ---- 1. funnel
function exFunnel(d){
 const stages=[[t('Tracked','متتبَّعة'),d.total],[t('Committee reviewed','راجعتها اللجنة'),d.reviewed],[t('Committee accepted','قبلتها اللجنة'),d.accepted],[t('Submitted','قُدّمت'),d.submitted],[t('Decided','حُسمت'),d.decided],[t('Won','فاز EH'),d.wonN]];
 const W=wd,H=56+stages.length*40,x0=230,iw=W-x0-140,max=Math.max(stages[0][1],1);
 let leak=null,leakI=-1; const m=exRTL(W);
 let s=`<svg id="ex-funnel" viewBox="0 0 ${W} ${H}" class="ch exsvg">${exSvgHead(W,t('From tracked to won','من المتابعة إلى الفوز'),t('Scope','النطاق')+': '+exScopeLabel())}`;
 stages.forEach(([l,v],i)=>{const y=52+i*40,w=Math.max(v/max*iw,2);const prev=i?stages[i-1][1]:null;const drop=prev?Math.round(100*(prev-v)/prev):null;
  if(prev&&(prev-v)>(leak||0)){leak=prev-v;leakI=i;}
  const col=i===stages.length-1?EXC.won:(i===stages.length-2?EXC.pend:C.blue);
  s+=`<text x="${m.X(x0-10)}" y="${y+20}" text-anchor="${m.A('end')}" class="chl">${esc(l)}</text><rect x="${m.B(x0,w).toFixed(1)}" y="${y+4}" width="${w.toFixed(1)}" height="26" rx="4" fill="${col}" fill-opacity="${0.55+0.45*(i/(stages.length-1))}"><title>${esc(l)}: ${v}</title></rect>`;
  s+=`<text x="${m.X(x0+w+8)}" y="${y+22}" text-anchor="${m.A('start')}" class="chv">${v}</text>${drop!=null?`<text x="${m.X(x0+w+8+String(v).length*9+10)}" y="${y+22}" text-anchor="${m.A('start')}" class="chs" direction="ltr">−${drop}%</text>`:''}`;});
 s+='</svg>';
 const leakTxt=leakI>0?t(`Largest leak: ${stages[leakI-1][0]} → ${stages[leakI][0]}, ${leak} tenders`,`أكبر تسرّب: ${stages[leakI-1][0]} ← ${stages[leakI][0]}، ${leak} منافسة`):'';
 return `<div class="card exc"><div class="exh"><h3>${t('Tender funnel — from tracked to won','قمع المنافسات — من المتابعة إلى الفوز')}</h3>${exBtn('ex-funnel','funnel')}</div>
  <div class="note">${t('Each stage shows the count and the share lost from the stage before.','كل مرحلة تُظهر العدد ونسبة المفقود من المرحلة السابقة.')}</div>${s}
  <div class="exfoot"><b>${leakTxt}</b> · <a onclick="exGo('tenders',{outcome:'Pending',year:'all',platform:'all',svc:'all',q:''})">${t('Open tenders','المنافسات المفتوحة')} →</a> · <a onclick="exGo('tenders',{outcome:'Lost',year:'all',platform:'all',svc:'all',q:''})">${t('Lost tenders','المنافسات المفقودة')} →</a></div></div>`;
}
// ---- 3. where we win (decided vs won by band / service)
function exWinBars(id,rows,lab,title,sub,note){
 const W=620,rh=34,H=52+rows.length*rh+8,x0=190,iw=W-x0-150,max=Math.max(...rows.map(r=>r.awarded||0),1);
 const m=exRTL(W);
 let s=`<svg id="${id}" viewBox="0 0 ${W} ${H}" class="ch exsvg">${exSvgHead(W,title,t('Scope','النطاق')+': '+exScopeLabel())}`;
 rows.forEach((r,i)=>{const y=50+i*rh,wa=Math.max((r.awarded||0)/max*iw,2),ww=(r.won||0)/max*iw;const wr=r.awarded?Math.round(100*r.won/r.awarded):null;
  s+=`<text x="${m.X(x0-10)}" y="${y+19}" text-anchor="${m.A('end')}" class="chl">${esc(lab(r))}</text><rect x="${m.B(x0,wa).toFixed(1)}" y="${y+5}" width="${wa.toFixed(1)}" height="22" rx="3" fill="${r.grey?EXC.grey:C.line}" ${r.grey?'fill-opacity=".5"':''}/><rect x="${m.B(x0,ww).toFixed(1)}" y="${y+5}" width="${ww.toFixed(1)}" height="22" rx="3" fill="${r.grey?EXC.grey:EXC.won}"><title>${esc(lab(r))}: ${r.won}/${r.awarded}</title></rect>`;
  s+=`<text x="${m.X(x0+wa+8)}" y="${y+21}" text-anchor="${m.A('start')}" class="chv" direction="ltr">${r.won||0}/${r.awarded||0}</text><text x="${m.X(x0+wa+8+String((r.won||0)+'/'+(r.awarded||0)).length*9+8)}" y="${y+21}" text-anchor="${m.A('start')}" class="chs">${wr==null?'—':wr+'%'} · ${r.count} ${t('bid','منافسة')}</text>`;});
 s+='</svg>';
 return `<div class="card exc"><div class="exh"><h3>${title}</h3>${exBtn(id,id.replace('ex-',''))}</div><div class="note">${note}</div>${s}<div class="exfoot">${sub}</div></div>`;
}
function exWhere(B){
 const vb=(B.value_bands||[]).filter(r=>r.count);
 const best=vb.filter(r=>r.awarded>=2).sort((a,b)=>(b.won/b.awarded)-(a.won/a.awarded)||b.awarded-a.awarded)[0], worst=vb.filter(r=>r.awarded>=2).sort((a,b)=>(a.won/a.awarded)-(b.won/b.awarded)||b.awarded-a.awarded)[0];
 const subV=(best&&worst)?t(`Strongest band: ${best.band} (${best.won} of ${best.awarded}). Weakest: ${worst.band} (${worst.won} of ${worst.awarded}).`,`أقوى فئة: ${best.band} (${best.won} من ${best.awarded}). أضعفها: ${worst.band} (${worst.won} من ${worst.awarded}).`):'';
 const sm=(B.service_mix||[]).map(r=>({...r,grey:r.name==='Unclassified'})).sort((a,b)=>(b.awarded||0)-(a.awarded||0));
 const unc=sm.find(r=>r.grey);
 const subS=unc?t(`${unc.count} tenders carry no service tag in the tracker — their outcomes are not attributable to a line of business.`,`${unc.count} منافسة بلا تصنيف خدمة في الجدول — لا يمكن نسب نتائجها إلى خط أعمال.`):'';
 return `<div class="grid g2">${exWinBars('ex-bands',vb,r=>t(r.band,r.band.replace('M',' م')),t('Win rate by deal size (SAR)','نسبة الفوز حسب حجم الصفقة (ريال)'),subV,t('Grey bar = decided tenders in the band; green = won by EH. Deal size is the submitted or awarded value.','الشريط الرمادي = المنافسات المحسومة في الفئة؛ الأخضر = ما فاز به EH. حجم الصفقة هو القيمة المقدَّمة أو المُرساة.'))}
 ${exWinBars('ex-svc',sm,r=>dv(DSVC,r.name),t('Win rate by service line','نسبة الفوز حسب خط الخدمة'),subS,t('Same reading as the deal-size chart. "Unclassified" is drawn grey: it is a data gap, not a service.','القراءة كما في رسم حجم الصفقة. «غير مصنّف» مرسوم بالرمادي: فجوة بيانات لا خدمة.'))}</div>`;
}
// ---- 4. threat matrix
// Loss reasons grouped by meaning (rule set by Youssef, 02/10/2026). The recorded wording is never altered.
function lossNorm(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();}
function lossCat(r){const s=lossNorm(r); if(!s)return null;
 if(/فني|technical/.test(s)||/غير مطابق/.test(s)&&!/سعر|مالي/.test(s))return {k:'tech',en:'Technical offer rejected',ar:'تم رفض العرض الفني'};
 if(/سعر|مالي|اقل|الاعلي|اعلي|ارخص|price|financial|cheaper|lower bid|higher bid/.test(s))return {k:'price',en:'Rejected on price',ar:'رُفض بسبب السعر'};
 return {k:'raw:'+String(r).trim(),en:String(r).trim(),ar:String(r).trim()};}
function exThreat(B,d){
 const all=(B.competitors||[]).filter(c=>c.encounters>0);
 const priced=all.filter(c=>c.undercut_pct!=null&&(c.priced_vs||0)>=1), unpriced=all.length-priced.length;
 const nBelow=c=>c.undercut_pct==null?null:Math.round(c.undercut_pct*(c.priced_vs||0)/100);
 const beatEH=all.filter(c=>(c.wins||0)>0).sort((a,b)=>(b.wins||0)-(a.wins||0)||(nBelow(b)||0)-(nBelow(a)||0)||b.encounters-a.encounters);
 const cheapNoWin=priced.filter(c=>!(c.wins>0)&&(c.priced_vs||0)>=2).sort((a,b)=>(nBelow(b)||0)-(nBelow(a)||0)||b.undercut_pct-a.undercut_pct||b.encounters-a.encounters);
 const topW=beatEH.slice(0,6), topC=cheapNoWin.slice(0,Math.max(3,9-topW.length));
 const W=wd,H=340,P={t:46,r:24,b:44,l:56},iw=W-P.l-P.r,ih=H-P.t-P.b;
 const xmax=Math.max(...priced.map(c=>c.encounters),1)+1;
 const rad=c=>4+3*Math.min(c.wins||0,3);
 const col=c=>c.undercut_pct>=67?EXC.lost:c.undercut_pct>=34?EXC.stale:C.blue;
 const xm=P.l+iw*0.5, ym=P.t+ih*0.5, m=exRTL(W);
 let s=`<svg id="ex-threat" viewBox="0 0 ${W} ${H}" class="ch exsvg">${exSvgHead(W,t('Who we meet most, and who prices below us','من نواجهه أكثر، ومن يسعّر دوننا'),t('x: shared tenders with EH · y: share of shared priced tenders where the competitor bid below EH · ring = has beaten EH','س: منافسات مشتركة مع EH · ع: نسبة المنافسات المُسعَّرة المشتركة التي سعّر فيها المنافس دون EH · الحلقة = تغلّب على EH'))}`;
 s+=`<rect x="${m.B(xm,iw/2)}" y="${P.t}" width="${iw/2}" height="${ih/2}" fill="${EXC.lost}" fill-opacity=".06"/><line x1="${m.X(xm)}" y1="${P.t}" x2="${m.X(xm)}" y2="${P.t+ih}" stroke="${C.line}" stroke-dasharray="4 4"/><line x1="${m.X(P.l)}" y1="${ym}" x2="${m.X(W-P.r)}" y2="${ym}" stroke="${C.line}" stroke-dasharray="4 4"/>`;
 s+=`<text x="${m.X(W-P.r-6)}" y="${P.t+ih*0.5-6}" ${exTA(m,'end')} class="exq">${esc(t('Frequent and cheaper than us — sustained price pressure','متكرّر وأرخص منّا — ضغط سعري مستمر'))}</text><text x="${m.X(P.l+6)}" y="${P.t+ih*0.5-6}" ${exTA(m,'start')} class="exq">${esc(t('Rarely met, usually cheaper','نادر اللقاء، غالباً أرخص'))}</text><text x="${m.X(W-P.r-6)}" y="${P.t+ih-8}" ${exTA(m,'end')} class="exq">${esc(t('Frequent, priced above us','متكرّر ويسعّر فوقنا'))}</text>`;
 const YS=112; for(let i=0;i<=4;i++){const y=P.t+ih-ih*(i*25)/YS;s+=`<line x1="${m.X(P.l)}" y1="${y}" x2="${m.X(W-P.r)}" y2="${y}" stroke="${C.line}" stroke-opacity=".6"/><text x="${m.X(P.l-8)}" y="${y+3}" text-anchor="${m.A('end')}" class="cax">${i*25}%</text>`;}
 for(let i=0;i<=xmax;i+=Math.max(1,Math.round(xmax/8))){const x=m.X(P.l+i/xmax*iw);s+=`<text x="${x}" y="${H-P.b+16}" text-anchor="middle" class="cax2">${i}</text>`;}
 const dupe={}; const pos=c=>{const key=c.encounters+'/'+c.undercut_pct;const i=(dupe[key]=(dupe[key]||0)+1)-1;const j=i?((i%2?1:-1)*Math.ceil(i/2)*12):0;return [m.X(P.l+c.encounters/xmax*iw+j),P.t+ih-c.undercut_pct/YS*ih];};
 const XY=new Map(); priced.forEach(c=>XY.set(c,pos(c)));
 priced.forEach(c=>{const [x,y]=XY.get(c);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad(c)}" fill="${col(c)}" fill-opacity="${(c.priced_vs||0)>=2?0.8:0.35}" stroke="${c.wins?EXC.lost:'#fff'}" stroke-width="${c.wins?2.5:1}" style="cursor:pointer" onclick="exGo('competitors')"><title>${esc(c.name)} · ${c.encounters} ${esc(t('encounters','مواجهة'))} · ${esc(t('below EH in','دون EH في'))} ${c.undercut_pct}% ${esc(t('of','من'))} ${c.priced_vs} ${esc(t('priced','مُسعَّرة'))} · ${c.wins||0} ${esc(t('wins vs EH','فوز على EH'))}</title></circle>`;});
 const lab=priced.filter(c=>c.wins).sort((a,b)=>XY.get(a)[0]-XY.get(b)[0]).slice(0,6);   // only competitors who have actually beaten EH are named on the chart; the table names the rest
 lab.forEach((c,i)=>{const [x,y]=XY.get(c);const below=y<P.t+ih*0.35;const dy=(below?1:-1)*[20,36,52][Math.floor(i/2)%3]*(i%2?1:1)+(i%2?(below?14:-14):0);s+=`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y+dy-(dy>0?4:-4)).toFixed(1)}" stroke="${EXC.grey}" stroke-width=".8"/><text x="${x.toFixed(1)}" y="${(y+dy).toFixed(1)}" ${exTA(m,'middle')} class="chs">${esc(String(c.name).slice(0,26))}</text>`;});
 s+=`<text x="${m.X(P.l+iw/2)}" y="${H-4}" ${exTA(m,'middle')} class="caxt">${esc(t('Shared tenders with EH','منافسات مشتركة مع EH'))}</text></svg>`;
 const row=(c,i)=>`<tr style="cursor:pointer" onclick="exGo('competitors')"><td style="color:#5F7078">${i+1}</td><td><b dir="auto">${esc(c.name)}</b></td><td style="text-align:center">${c.encounters}</td><td style="text-align:center">${c.wins?`<b class="vt-bad">${c.wins}</b>`:'<span style="color:#8A99A3">0</span>'}</td><td style="text-align:center;white-space:nowrap">${nBelow(c)==null?'<span style="color:#8A99A3">'+t('no price','بلا سعر')+'</span>':`<b>${nBelow(c)}</b> <span style="color:#8A99A3">${t('of','من')} ${c.priced_vs}</span>`}</td><td class="${c.undercut_pct==null?'':c.undercut_pct>=67?'vt-bad':c.undercut_pct>=34?'vt-warn':''}" style="text-align:center;${c.undercut_pct==null?'color:#8A99A3;':''}font-weight:700">${c.undercut_pct==null?'\u2014':c.undercut_pct+'%'}</td></tr>`;
 const grp=(lbl,col2)=>`<tr><td colspan="6" class="${col2===EXC.lost?'vt-bad':''}" style="background:${col2}12;color:${col2};font-size:10.5px;font-weight:800;letter-spacing:.3px;text-transform:uppercase;padding:6px 10px">${lbl}</td></tr>`;
 const rows=(topW.length?grp(t('Have beaten EH','تغلّبوا على EH'),EXC.lost)+topW.map(row).join(''):'')+(topC.length?grp(t('Priced below EH, no win yet','سعّروا دون EH ولم يفوزوا بعد'),'#5F7078')+topC.map((c,i)=>row(c,i+topW.length)).join(''):'');
 const cover=t(`${priced.length} of ${all.length} competitors have at least one tender priced against EH (${unpriced} with no price known against EH's) · winner identified in ${d.lostN-d.lostNoWinner} of ${d.lostN} lost tenders`,`${priced.length} من ${all.length} منافساً لديهم منافسة واحدة على الأقل مُسعَّرة مقابل EH (${unpriced} بلا سعر معروف مقابل سعر EH) · الفائز مُحدَّد في ${d.lostN-d.lostNoWinner} من ${d.lostN} منافسة مفقودة`);
 return `<div class="card exc"><div class="exh"><h3>${t('Threat matrix — frequency and price pressure','مصفوفة التهديد — التكرار والضغط السعري')}</h3>${exBtn('ex-threat','threat_matrix')}</div>
  <div class="excov">${cover} · <a onclick="exGo('tenders',{outcome:'Lost',year:'all',platform:'all',svc:'all',q:''})">${t('lost tenders','المنافسات المفقودة')} →</a></div>
  <div class="grid g3 exg3"><div>${s}</div>
  <div><table class="t ext"><thead><tr><th>#</th><th>${t('Competitor','المنافس')}</th><th>${t('Met','مواجهات')}</th><th>${t('Won vs EH','فاز على EH')}</th><th>${t('Priced below EH','سعّر دون EH')}</th><th>${t('Share','النسبة')}</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="exfoot">${t('Rivals who have actually won against EH come first, ranked by wins and then by how many times they priced below us. Below them are rivals who priced below EH but have not won yet. A lower price does not decide a tender on its own: Saudi tenders also score technical merit, compliance and capability, which is why many rivals priced below EH and still lost. "Priced below EH" counts only tenders where both prices are known ("3 of 3"). Top-right of the chart is where sustained price pressure comes from; a red ring marks a rival who has beaten EH. Click a row for the full record.','يأتي أولاً المنافسون الذين فازوا فعلاً على EH، مرتَّبين حسب عدد مرات الفوز ثم عدد مرات التسعير دوننا. ويليهم من سعّروا دون EH ولم يفوزوا بعد. السعر الأقل لا يحسم المنافسة وحده: تُقيَّم المنافسات السعودية أيضاً على الجدارة الفنية والالتزام والقدرة، ولهذا سعّر كثيرون دون EH وخسروا. «سعّر دون EH» يحتسب فقط المنافسات المعروف فيها السعران («3 من 3»). أعلى يمين الرسم مصدر الضغط السعري المستمر؛ الحلقة الحمراء تعني منافساً تغلّب على EH. انقر السطر للسجل الكامل.')}</div></div></div></div>`;
}
// ---- 5. price position
function exPrice(B,d){
 const rows=(B.pricing&&B.pricing.rows||[]).filter(r=>r.eh&&r.n_priced>1&&r.gap!=null).sort((a,b)=>a.gap-b.gap);
 const sm=B.pricing&&B.pricing.summary||{};
 // computed verdict (12 Oct 2026, audit bids-02): wins where EH was / was not the lowest priced bidder, decided tenders only
 const dec=r=>r.won===true||r.won===false, low=rows.filter(r=>r.rank===1&&dec(r)), notLow=rows.filter(r=>r.rank!==1&&dec(r));
 const lowest=rows.filter(r=>r.rank===1).length, lowWon=low.filter(r=>r.won).length, notLowWon=notLow.filter(r=>r.won).length;
 const gs=rows.map(r=>r.gap).sort((a,b)=>a-b), medGap=gs.length?(gs.length%2?gs[gs.length>>1]:(gs[gs.length/2-1]+gs[gs.length/2])/2):null;   // median of the bars drawn
 const CAP=300, W=wd, bh=14, H=64+rows.length*bh+34, x0=64, iw=W-x0-90, m=exRTL(W);
 let s=`<svg id="ex-price" viewBox="0 0 ${W} ${H}" class="ch exsvg">${exSvgHead(W,t('How far above the lowest bid EH priced, tender by tender','كم كان سعر EH فوق أدنى عرض، منافسة بمنافسة'),t('one bar per tender with two or more disclosed prices · prices include VAT · 0% = EH was the lowest bidder · green = EH won','شريط لكل منافسة فيها سعران مُفصَحان أو أكثر · الأسعار شاملة الضريبة · 0% = EH الأدنى سعراً · الأخضر = فاز EH'))}`;
 [0,50,100,150,200,250,300].forEach(v=>{const x=m.X(x0+iw*v/CAP);s+=`<line x1="${x}" y1="${52}" x2="${x}" y2="${56+rows.length*bh}" stroke="${C.line}"/><text x="${x}" y="${56+rows.length*bh+14}" text-anchor="middle" class="cax2" direction="ltr">${v===CAP?'≥':''}${v}%</text>`;});
 rows.forEach((r,i)=>{const y=54+i*bh, g=Math.max(0,r.gap), w=Math.max(2,Math.min(g,CAP)/CAP*iw);const c=r.won?EXC.won:(r.status==='Awarded'||r.has_winner)?EXC.lost:EXC.pend;
  s+=`<text x="${m.X(x0-6)}" y="${y+10}" text-anchor="${m.A('end')}" class="cax" direction="ltr">#${r.sn}/${String(r.year).slice(2)}</text><rect x="${m.B(x0,w).toFixed(1)}" y="${y+2}" width="${w.toFixed(1)}" height="${bh-4}" rx="2" fill="${c}" fill-opacity="${r.level==='full'?0.9:0.45}"><title>#${r.sn}/${String(r.year).slice(2)} ${esc(r.title||'')} · EH +${Math.round(g)}% ${esc(t('above the lowest bid','فوق أدنى عرض'))} · ${r.rank}/${r.n_priced} ${esc(t('by price','بالسعر'))}${r.won?' · '+esc(t('EH won','فاز EH')):''}</title></rect>`;
  s+=`<text x="${m.X(x0+w+5).toFixed(1)}" y="${y+10}" text-anchor="${m.A('start')}" class="chs" direction="ltr">+${Math.round(g)}%${r.won?' ✓':''}</text>`;});
 s+=`<text x="${m.X(x0)}" y="${H-6}" ${exTA(m,'start')} class="chs">${esc(t('Faded bar = only part of the field disclosed a price','الشريط الباهت = جزء من المتنافسين فقط أفصح عن سعره'))}</text></svg>`;
 const mg=medGap!=null?Math.round(medGap):'—', mw=sm.median_win_gap!=null?Math.round(sm.median_win_gap):'—';
 const head=t(`Of ${sm.tenders||rows.length} tenders with price data, ${rows.length} have two or more disclosed prices (all prices include VAT). EH was the lowest bidder in ${lowest} of them. Where the result is known, EH won ${lowWon} of the ${low.length} tenders in which it was the lowest bidder and ${notLowWon} of the ${notLow.length} in which it was not. Typically EH priced ${mg}% above the lowest bid (median of the bars below); where EH lost to a known winner, its price was a median ${mw}% above the winning bid (n = ${sm.win_gap_n||0}).`,`من ${sm.tenders||rows.length} منافسة ببيانات أسعار، ${rows.length} فيها سعران مُفصَحان أو أكثر (الأسعار كلها شاملة الضريبة). كان EH الأدنى سعراً في ${lowest} منها. وحيث عُرفت النتيجة، فاز EH ب ${lowWon} من ${low.length} منافسة كان فيها الأدنى سعراً، و${notLowWon} من ${notLow.length} لم يكن فيها الأدنى. عادةً سعّر EH ${mg}% فوق أدنى عرض (وسيط الأشرطة أدناه)؛ وحيث خسر EH أمام فائز معروف كان سعره بوسيط ${mw}% فوق العرض الفائز (ن = ${sm.win_gap_n||0}).`);
 const reasons={}; d.lost.forEach(b=>{const r=(b.lossreason||'').trim();const c=lossCat(r);if(!c)return;const g=reasons[c.k]||(reasons[c.k]={c,n:0,w:{}});g.n++;g.w[r]=(g.w[r]||0)+1;});
 const rr=Object.values(reasons).sort((a,b)=>b.n-a.n).map(g=>{const grouped=g.c.k==='tech'||g.c.k==='price';const words=Object.keys(g.w);return `<tr><td dir="auto">${grouped?`<b>${esc(t(g.c.en,g.c.ar))}</b>`:esc(g.c.en)}${grouped&&(words.length>1||words[0]!==g.c.ar)?`<div dir="auto" style="font-size:10.5px;color:#8A99A3;line-height:1.45;margin-top:3px">${words.map(w=>esc(w)+(g.w[w]>1?' ×'+g.w[w]:'')).join(' · ')}</div>`:''}</td><td style="text-align:end;vertical-align:top"><b>${g.n}</b></td></tr>`;}).join('')+`<tr style="color:#8A99A3"><td>${t('No reason recorded','لا سبب مُسجَّل')}</td><td style="text-align:end"><b>${d.lostNoReason}</b></td></tr>`;
 return `<div class="card exc"><div class="exh"><h3>${t('Price position — EH won '+lowWon+' of '+low.length+' decided tenders where it was the lowest bidder, '+notLowWon+' of '+notLow.length+' where it was not','موقع السعر — فاز EH ب '+lowWon+' من '+low.length+' منافسة محسومة كان فيها الأدنى سعراً، و'+notLowWon+' من '+notLow.length+' لم يكن فيها الأدنى')}</h3>${exBtn('ex-price','price_position')}</div>
  <div class="excov">${head}</div>
  <div class="grid g3 exg3"><div>${s}</div><div><div class="note" style="margin-bottom:6px"><b>${t('Recorded loss reasons','أسباب الخسارة المُسجَّلة')}</b> · ${d.lostN} ${t('lost','مفقودة')}</div><table class="t ext"><tbody>${rr}</tbody></table></div></div></div>`;
}
// ---- 6. decisions + watchlist
function exDecisions(B,d){
 const wl=(B.watchlist||[]).slice().sort((a,b)=>({high:0,med:1,medium:1,low:2}[a.sev]||3)-({high:0,med:1,medium:1,low:2}[b.sev]||3)).slice(0,3);
 return `<div class="card exc"><h3>${t('Watch items','عناصر المتابعة')}</h3><div class="note">${t('Top three by severity, from the Watchlist tab.','الأعلى ثلاثة حسب الخطورة، من تبويب قائمة المتابعة.')}</div>
  ${wl.map(w=>`<div class="exw ${w.sev}"><span class="tag" style="background:${w.sev==='high'?EXC.lost:EXC.stale}">${esc(t(w.kind,w.kind_ar||w.kind))}</span><div dir="auto">${esc(t(w.text,w.text_ar||w.text))}</div></div>`).join('')||`<div class="note">${t('No watch items.','لا عناصر متابعة.')}</div>`}
  <div class="exfoot"><a onclick="go('watchlist')">${t('See all','عرض الكل')} →</a></div></div>`;
}
// ---- the tab
function rExecutive(){
 const B=BA, d=exData(B);
 const other=SCOPE==='y2025'?null:(BAD.y2025?exData(BAD.y2025):null), cur=SCOPE==='both'?(BAD.y2026?exData(BAD.y2026):d):d;   // deltas: 2026 vs 2025 (Both), or the scope year vs the other year
 const delta=(a,b,u,g)=>other&&cur?exDelta(a(cur),a(other),u,g):'';
 const asof=(B.kpi&&B.kpi.as_of)||(window.BUILT||'').slice(0,10);
 $('s-executive').innerHTML=
 `<div class="sech">${t('Executive summary','الملخّص التنفيذي')}</div><div class="secsub">${t('What a director needs to know before the Sunday meeting — computed from the bid tracker on every rebuild','ما يحتاج المدير معرفته قبل اجتماع الأحد — يُحسب من جدول العطاءات عند كل إعادة بناء')}${asof?' · '+t('as of','حتى')+' <b dir="ltr">'+esc(asof)+'</b>':''} · ${t('scope','النطاق')} <b dir="ltr">${exScopeLabel()}</b></div>
 ${exOpening(B,d)}
 <div class="kstrip exk">
  ${exUnknown(d)}
  ${kc(d.winRate==null?'—':d.winRate+'%',t('Win rate on decided tenders','نسبة الفوز في المنافسات المحسومة'),`${d.wonN} ${t('of','من')} ${d.decided} ${t('decided','محسومة')} ${other&&cur?exDeltaWR(cur,other):''}`,d.winRate>=50?'g':'r')}
  ${kc('SAR '+fmtM(d.valueWon),t('Value won','القيمة المكسوبة'),`${t('vs','مقابل')} SAR ${fmtM(d.valueLost)} ${t('lost to others','مفقودة لآخرين')} ${delta(x=>x.valueWon,null,'M',true)}`,'g')}
  ${kc('SAR '+fmtM(d.openValue),t('Open pipeline','المحفظة المفتوحة'),`${d.openN} ${t('open','مفتوحة')} · <span class="vt-warn" style="font-weight:700">SAR ${fmtM(d.stale90V)} ${t('older than 90 days','أقدم من 90 يوماً')}</span> (${d.stale90N})`)}
  ${kc(d.total?Math.round(100*d.submitted/d.total)+'%':'—',t('Submission conversion','نسبة التقديم'),`${d.submitted} ${t('submitted of','قُدّمت من')} ${d.total} · ${t('committee accepted','قبول اللجنة')} ${d.reviewed?Math.round(100*d.accepted/d.reviewed)+'%':'—'}`)}
  ${kc(d.avgBidders!=null?d.avgBidders:'—',t('Bidders per tender','متنافسون لكل منافسة'),`${t('max','الأقصى')} ${d.maxBidders||'—'} · ${t('competitive intensity','شدّة التنافس')} ${delta(x=>x.avgBidders,null,'',false)}`)}
  ${kc('SAR '+fmtM(d.guarantee),t('Bonds tied up','ضمانات مقيَّدة'),`${d.guaranteeN!=null?d.guaranteeN+' '+t('bid bonds recorded','سند عطاء مُسجَّل'):t('bid-bond value recorded','قيمة سندات العطاء المُسجَّلة')}`)}
 </div>
 <div class="grid g2">${exLosePrice(B)}${exGapYear()}</div>
 ${exBuyers(B)}
 ${exFunnel(d)}
 ${exWhere(B)}
 ${exField(B)}
 ${exThreat(B,d)}
 ${exPrice(B,d)}
 ${exDecisions(B,d)}`;
}
// ---- analyst review cards (1 Nov 2026): E-12, opening lines, E-1, E-5, E-10, E-2 — see pipeline/analysis/out/map_analyst_report_2026-11.md
function exMedian(a){const s=a.slice().sort((x,y)=>x-y);return s.length?(s.length%2?s[s.length>>1]:(s[s.length/2-1]+s[s.length/2])/2):null;}
function exPct(v){return v==null?'—':Math.round(v)+'%';}
function exBuyer(b){return (b&&b.buyer)||'company';}
function exBuyerL(k){return k==='government'?t('government buyers','جهات حكومية'):t('companies','شركات');}
// E-12 — results still unknown
function exUnknown(d){
 const n=d.total, un=n-d.decided-(d.lost.length?0:0); const noRes=(BA.bidlist||[]).filter(b=>b.outcome==='Pending').length, canc=(BA.bidlist||[]).filter(b=>b.outcome==='Cancelled').length;
 return kc(n?Math.round(100*noRes/n)+'%':'—',t('Results still unknown','نتائج غير مسجّلة'),`${noRes} ${t('of','من')} ${n} ${t('tenders have no result recorded','منافسة بلا نتيجة مسجّلة')} · ${t('every rate here is computed on','كل نسبة هنا محسوبة على')} ${d.decided} ${t('decided','محسومة')} · <a onclick="exGo('tenders',{outcome:'Pending',year:'all',platform:'all',svc:'all',q:''})">${t('open the list','افتح القائمة')} →</a>`, noRes/n>0.5?'r':'');
}
// E-1 — where we lose on price: below-EH prices by service line × buyer type
function exLoseRows(B){
 const bl=new Map((B.bidlist||[]).map(b=>[b.year+'-'+b.sn,b])); const out={};
 (B.pricing&&B.pricing.rows||[]).filter(r=>r.eh&&r.n_priced>1).forEach(r=>{const b=bl.get(r.year+'-'+r.sn); const svc=(b&&b.svc)||''; const by=exBuyer(b);
  r.bidders.forEach(x=>{ if(!x.price||x.eh||/Environmental Horizons/.test(x.name))return; if(x.price<r.eh){const k=svc||'(unset)'; out[k]=out[k]||{government:0,company:0}; out[k][by]++;} });});
 return Object.keys(out).map(k=>({svc:k,government:out[k].government,company:out[k].company,total:out[k].government+out[k].company})).sort((a,b)=>b.total-a.total);
}
function exLosePrice(B){
 const rows=exLoseRows(B), n=(B.pricing&&B.pricing.rows||[]).filter(r=>r.eh&&r.n_priced>1).length, tot=rows.reduce((s,r)=>s+r.total,0);
 if(!rows.length)return `<div class="card exc"><div class="exh"><h3>${t('Where we lose on price','أين نخسر على السعر')}</h3></div><div class="note">${t('No tender with two or more disclosed prices yet.','لا توجد منافسة فيها سعران مُفصَحان بعد.')}</div></div>`;
 const W=620,rh=36,H=56+rows.length*rh+8,x0=200,iw=W-x0-130,max=Math.max(...rows.map(r=>r.total),1),m=exRTL(W);
 let s=`<svg id="ex-lose" viewBox="0 0 ${W} ${H}" class="ch exsvg">${exSvgHead(W,t('Below-EH prices by service line and buyer','الأسعار الأدنى من EH حسب خط الخدمة والجهة'),t('one count per rival price below EH · dark = government buyers · light = companies','عدّ واحد لكل سعر منافس دون EH · الداكن = جهات حكومية · الفاتح = شركات'))}`;
 rows.forEach((r,i)=>{const y=52+i*rh,wg=r.government/max*iw,wc=r.company/max*iw;
  s+=`<text x="${m.X(x0-10)}" y="${y+19}" text-anchor="${m.A('end')}" class="chl">${esc(r.svc==='(unset)'?t('Unclassified','غير مصنّف'):dv(DSVC,r.svc))}</text><rect x="${m.B(x0,wg).toFixed(1)}" y="${y+5}" width="${Math.max(wg,0).toFixed(1)}" height="22" rx="3" fill="${EXC.lost}"><title>${esc(r.svc)} · ${r.government} ${esc(exBuyerL('government'))}</title></rect><rect x="${m.B(x0+wg,wc).toFixed(1)}" y="${y+5}" width="${Math.max(wc,0).toFixed(1)}" height="22" rx="3" fill="${EXC.lost}" fill-opacity=".4"><title>${esc(r.svc)} · ${r.company} ${esc(exBuyerL('company'))}</title></rect><text x="${m.X(x0+wg+wc+8)}" y="${y+21}" text-anchor="${m.A('start')}" class="chv" direction="ltr">${r.total}</text><text x="${m.X(x0+wg+wc+8+String(r.total).length*9+8)}" y="${y+21}" text-anchor="${m.A('start')}" class="chs" direction="ltr">${r.government} / ${r.company}</text>`;});
 s+='</svg>';
 const top=rows[0]; const share=tot?Math.round(100*top.total/tot):0; const gov=rows.reduce((a,r)=>a+r.government,0);
 return `<div class="card exc"><div class="exh"><h3>${t('Where we lose on price','أين نخسر على السعر')}</h3>${exBtn('ex-lose','where_we_lose_on_price')}</div>
  <div class="excov">${t(`${share}% of the ${tot} prices recorded below EH are in ${top.svc==='(unset)'?'unclassified tenders':dv(DSVC,top.svc)}; ${gov} of ${tot} come from government buyers.`,`${share}% من ${tot} سعراً مسجّلاً دون EH في ${top.svc==='(unset)'?'منافسات غير مصنّفة':dv(DSVC,top.svc)}؛ ${gov} من ${tot} من جهات حكومية.`)}</div>${s}
  <div class="exfoot">${t('Based on','مبني على')} ${n} ${t('priced tenders — only tenders where EH\'s price and at least one rival price are both known. A tender with five rivals below EH counts five times. Buyer type is read from the issuer\'s name.','منافسة مُسعَّرة — فقط المنافسات المعروف فيها سعر EH وسعر منافس واحد على الأقل. المنافسة التي فيها خمسة منافسين دون EH تُعدّ خمس مرات. نوع الجهة مستنتج من اسمها.')}</div></div>`;
}
// E-5 — price gap when we lose: median gap to the lowest bid, by year
function exGapYear(){
 const yrs=['y2025','y2026'].filter(y=>BAD[y]); const data=yrs.map(y=>({y:y.slice(1),g:(BAD[y].pricing&&BAD[y].pricing.rows||[]).filter(r=>r.eh&&r.n_priced>1&&r.gap!=null).map(r=>r.gap)}));
 const all=data.reduce((a,d)=>a.concat(d.g),[]); if(!all.length)return '';
 const W=620,H=200,x0=70,iw=W-x0-30,top=Math.min(Math.max(...all),600),sc=v=>x0+Math.min(v,top)/top*iw,m=exRTL(W);
 let s=`<svg id="ex-gap" viewBox="0 0 ${W} ${H}" class="ch exsvg">${exSvgHead(W,t('How far above the lowest bid EH priced — typical gap by year','كم كان سعر EH فوق أدنى عرض — الفجوة النموذجية حسب العام'),t('each dot is one tender · bar = middle half · line = median · axis capped at 600%','كل نقطة منافسة · الشريط = النصف الأوسط · الخط = الوسيط · المحور يقف عند 600%'))}`;
 [0,100,200,300,400,500,600].filter(v=>v<=top).forEach(v=>{s+=`<line x1="${m.X(sc(v))}" x2="${m.X(sc(v))}" y1="46" y2="${H-20}" stroke="#E3EAE5"/><text x="${m.X(sc(v))}" y="${H-6}" text-anchor="middle" class="chs" direction="ltr">${v}%</text>`;});
 data.forEach((d,i)=>{const y=70+i*55; if(!d.g.length){s+=`<text x="${m.X(x0-8)}" y="${y+5}" text-anchor="${m.A('end')}" class="chl">${d.y}</text><text x="${m.X(x0+6)}" y="${y+5}" text-anchor="${m.A('start')}" class="chs">${esc(t('no priced tender','لا منافسة مُسعَّرة'))}</text>`;return;}
  const sg=d.g.slice().sort((a,b)=>a-b),med=exMedian(sg),q1=sg[Math.floor(sg.length/4)],q3=sg[Math.floor(sg.length*3/4)];
  s+=`<text x="${m.X(x0-8)}" y="${y+5}" text-anchor="${m.A('end')}" class="chl">${d.y}</text><rect x="${m.B(sc(q1),sc(q3)-sc(q1)).toFixed(1)}" y="${y-12}" width="${Math.max(sc(q3)-sc(q1),2).toFixed(1)}" height="24" rx="3" fill="${EXC.lost}" fill-opacity=".18"/>`;
  sg.forEach(v=>{s+=`<circle cx="${m.X(sc(v)).toFixed(1)}" cy="${y}" r="4" fill="${v<=0?EXC.won:EXC.lost}" fill-opacity=".75"><title>${v<=0?esc(t('EH was lowest','EH الأدنى')):Math.round(v)+'% '+esc(t('above lowest','فوق الأدنى'))}</title></circle>`;});
  s+=`<line x1="${m.X(sc(med))}" x2="${m.X(sc(med))}" y1="${y-16}" y2="${y+16}" stroke="${EXC.ink}" stroke-width="2.5"/><text x="${m.X(sc(med)+6)}" y="${y-18}" text-anchor="${m.A('start')}" class="chv" direction="ltr">${t('median','الوسيط')} ${Math.round(med)}% · n=${sg.length}</text>`;});
 s+='</svg>';
 const meds=data.filter(d=>d.g.length).map(d=>[d.y,Math.round(exMedian(d.g))]); const mAll=Math.round(exMedian(all));
 return `<div class="card exc"><div class="exh"><h3>${t('Price gap when we lose','فجوة السعر عند الخسارة')}</h3>${exBtn('ex-gap','price_gap_by_year')}</div>
  <div class="excov">${t(`Typical gap to the lowest bid: ${mAll}% across ${all.length} priced tenders`,`الفجوة النموذجية عن أدنى عرض: ${mAll}% عبر ${all.length} منافسة مُسعَّرة`)}${meds.length>1?' · '+meds.map(x=>x[0]+': '+x[1]+'%').join(' · '):''}</div>${s}
  <div class="exfoot">${t('The median is used, not the average: a few very large gaps would otherwise dominate. Gaps include disqualified low bids where a price was disclosed. 0% = EH was the lowest bidder.','يُستخدم الوسيط لا المتوسط: فجوات قليلة كبيرة جداً كانت ستطغى. تشمل الفجوات العروض المستبعدة إذا أُفصح عن سعرها. 0% = EH الأدنى سعراً.')}</div></div>`;
}
// E-10 — buyers we keep bidding to
function exBuyers(B){
 const bl=B.bidlist||[]; const acc={};
 bl.forEach(b=>{if(!b.client)return;const k=b.client;const a=acc[k]=acc[k]||{client:k,bids:0,won:0,lost:0,none:0,canc:0,value:0};a.bids++;a.value+=b.value||0;if(b.outcome==='Won')a.won++;else if(b.outcome==='Lost')a.lost++;else if(b.outcome==='Cancelled')a.canc++;else a.none++;});
 const rows=Object.values(acc).sort((a,b)=>b.bids-a.bids).slice(0,10);
 const noWin=rows.filter(r=>r.bids>=3&&!r.won);
 const tr=rows.map((r,i)=>`<tr style="cursor:pointer" onclick="exGo('tenders',{outcome:'all',year:'all',platform:'all',svc:'all',q:${JSON.stringify(r.client)}})"><td style="color:#5F7078">${i+1}</td><td><b dir="auto">${esc(r.client)}</b></td><td style="text-align:center">${r.bids}</td><td style="text-align:center">${r.won?`<b class="vt-good">${r.won}</b>`:'<span style="color:#8A99A3">0</span>'}</td><td style="text-align:center">${r.lost?`<b class="vt-bad">${r.lost}</b>`:'<span style="color:#8A99A3">0</span>'}</td><td style="text-align:center;${r.none>=r.bids/2?'font-weight:700;color:#C98A1B':''}">${r.none}</td><td style="text-align:center;color:#8A99A3">${r.canc||0}</td><td style="text-align:end;white-space:nowrap" dir="ltr">${r.value?'SAR '+fmtM(r.value):'—'}</td></tr>`).join('');
 return `<div class="card exc"><div class="exh"><h3>${t('Buyers we keep bidding to','الجهات التي نكرر التقدم لها')}</h3></div>
  <div class="excov">${noWin.length?t(`${noWin.length} buyer${noWin.length>1?'s':''} with three or more bids and no recorded win: ${noWin.map(r=>r.client).join(', ')}.`,`${noWin.length} جهة بثلاثة عروض أو أكثر دون فوز مسجّل: ${noWin.map(r=>r.client).join('، ')}.`):t('Every buyer with three or more bids has at least one recorded win.','لكل جهة بثلاثة عروض أو أكثر فوز مسجّل واحد على الأقل.')}</div>
  <div style="overflow:auto"><table class="ext"><thead><tr><th>#</th><th>${t('Buyer','الجهة')}</th><th>${t('Bids','العروض')}</th><th>${t('Won','فاز EH')}</th><th>${t('Lost','خسر')}</th><th>${t('No result','بلا نتيجة')}</th><th>${t('Cancelled','أُلغيت')}</th><th>${t('Value offered','القيمة المقدَّمة')}</th></tr></thead><tbody>${tr}</tbody></table></div>
  <div class="exfoot">${t('Top ten issuers by number of bids. "No result" is shown on its own and is never folded into "lost" — for most buyers it is the largest column, which is a tracker gap, not a verdict. Click a row to list that buyer\'s tenders.','أكبر عشر جهات بعدد العروض. تُعرض «بلا نتيجة» وحدها ولا تُدمج في «خسر» — وهي لدى أغلب الجهات العمود الأكبر، وهذه فجوة في الملف لا حكم. انقر السطر لعرض منافسات الجهة.')}</div></div>`;
}
// E-2 — how wide the field is (Pareto of encounters)
function exField(B){
 const enc=(B.competitors||[]).map(c=>c.encounters||0).filter(x=>x>0).sort((a,b)=>b-a); const tot=enc.reduce((a,b)=>a+b,0); if(!tot)return '';
 let cum=0,half=null,p10=0,once=enc.filter(x=>x===1).length; const pts=enc.map((v,i)=>{cum+=v;if(half==null&&cum>=tot/2)half=i+1;if(i<10)p10=cum;return cum/tot;});
 const W=wd,H=260,x0=70,y0=44,iw=W-x0-30,ih=H-y0-44,m=exRTL(W),X=i=>x0+(i+1)/enc.length*iw,Y=v=>y0+ih-v*ih;
 let s=`<svg id="ex-field" viewBox="0 0 ${W} ${H}" class="ch exsvg">${exSvgHead(W,t('How wide the field is','اتساع المنافسة'),t('rivals ranked by how often they met EH · line = cumulative share of all encounters','المنافسون مرتَّبون بعدد مواجهاتهم ل EH · الخط = الحصة التراكمية من كل المواجهات'))}`;
 [0.25,0.5,0.75,1].forEach(v=>{s+=`<line x1="${m.X(x0)}" x2="${m.X(x0+iw)}" y1="${Y(v)}" y2="${Y(v)}" stroke="#E3EAE5"/><text x="${m.X(x0-6)}" y="${Y(v)+4}" text-anchor="${m.A('end')}" class="chs" direction="ltr">${v*100}%</text>`;});
 let path=`M${m.X(x0)},${Y(0)}`; pts.forEach((v,i)=>{path+=` L${m.X(X(i)).toFixed(1)},${Y(v).toFixed(1)}`;});
 s+=`<path d="${path}" fill="none" stroke="${EXC.pend}" stroke-width="2.5"/>`;
 if(half){s+=`<line x1="${m.X(X(half-1))}" x2="${m.X(X(half-1))}" y1="${y0}" y2="${Y(0)}" stroke="${EXC.ink}" stroke-dasharray="4 3"/><text x="${m.X(X(half-1)+6)}" y="${y0+14}" text-anchor="${m.A('start')}" class="chv">${half} ${esc(t('rivals = half of all encounters','منافساً = نصف المواجهات'))}</text>`;}
 s+=`<text x="${m.X(x0)}" y="${H-8}" text-anchor="${m.A('start')}" class="chs">1</text><text x="${m.X(x0+iw)}" y="${H-8}" text-anchor="${m.A('end')}" class="chs" direction="ltr">${enc.length} ${esc(t('rivals','منافساً'))}</text></svg>`;
 return `<div class="card exc"><div class="exh"><h3>${t('How wide the field is','اتساع المنافسة')}</h3>${exBtn('ex-field','field_width')}</div>
  <div class="excov">${t(`${enc.length} rivals, ${tot} encounters: the ten most frequent account for ${Math.round(100*p10/tot)}%, and it takes ${half} rivals to reach half. ${once} were met only once.`,`${enc.length} منافساً و${tot} مواجهة: العشرة الأكثر تكراراً يمثّلون ${Math.round(100*p10/tot)}%، ويلزم ${half} منافساً لبلوغ النصف. ${once} ووجهوا مرة واحدة فقط.`)}</div>${s}
  <div class="exfoot">${t('A steep early curve would mean a few rivals dominate; a straight line means pressure is spread thin. Competitor watch effort should follow the rivals with three or more encounters and the ones that price below EH (see the threat matrix), not the long tail.','منحنى حادّ في البداية يعني أن قلّة تهيمن؛ وخط مستقيم يعني أن الضغط موزَّع. ينبغي أن يتركّز جهد المتابعة على المنافسين بثلاث مواجهات أو أكثر ومن يسعّرون دون EH (انظر مصفوفة التهديد)، لا على الذيل الطويل.')}</div></div>`;
}
// opening lines — three sentences from the live numbers, each tied to a card
function exOpening(B,d){
 const n=d.total, noRes=(B.bidlist||[]).filter(b=>b.outcome==='Pending').length;
 const lose=exLoseRows(B), tot=lose.reduce((a,r)=>a+r.total,0), top=lose[0], gov=lose.reduce((a,r)=>a+r.government,0);
 const gaps=(B.pricing&&B.pricing.rows||[]).filter(r=>r.eh&&r.n_priced>1&&r.gap!=null).map(r=>r.gap), med=gaps.length?Math.round(exMedian(gaps)):null;
 const enc=(B.competitors||[]).map(c=>c.encounters||0).filter(x=>x>0).sort((a,b)=>b-a), et=enc.reduce((a,b)=>a+b,0); let c=0,half=null; enc.forEach((v,i)=>{c+=v;if(half==null&&c>=et/2)half=i+1;});
 const l1=t(`${Math.round(100*noRes/Math.max(n,1))}% of our tenders have no recorded result, so every rate on this page is computed on ${d.decided} decided tenders.`,`${Math.round(100*noRes/Math.max(n,1))}% من منافساتنا بلا نتيجة مسجّلة، فكل نسبة في هذه الصفحة محسوبة على ${d.decided} منافسة محسومة.`);
 const l2=tot&&top?t(`When we lose on price it is in ${top.svc==='(unset)'?'unclassified tenders':dv(DSVC,top.svc)} (${Math.round(100*top.total/tot)}% of below-EH prices) and mostly to government buyers (${gov} of ${tot})${med!=null?`, typically ${med}% above the lowest bid`:''}.`,`عندما نخسر على السعر فذلك في ${top.svc==='(unset)'?'منافسات غير مصنّفة':dv(DSVC,top.svc)} (${Math.round(100*top.total/tot)}% من الأسعار الأدنى من EH) ولدى جهات حكومية غالباً (${gov} من ${tot})${med!=null?`، وعادةً بفارق ${med}% فوق أدنى عرض`:''}.`):'';
 const l3=half?t(`Competition is wide, not deep: ${half} rivals account for half of all ${et} encounters, and the ones that price below us sit in every tier.`,`المنافسة واسعة لا عميقة: ${half} منافساً يمثّلون نصف المواجهات ال${et}، ومن يسعّرون دوننا موجودون في كل الفئات.`):'';
 return `<div class="excov" id="ex-opening" data-brief style="font-size:13.5px;line-height:1.7"><b>${t('In three sentences','في ثلاث جمل')}</b><br>1. ${esc(l1)}${l2?'<br>2. '+esc(l2):''}${l3?'<br>3. '+esc(l3):''}</div>`;
}
// ---- PNG export: clone the SVG, inline the stylesheet's text styles, paint on a white canvas at 2.5×
// brand fonts for exported PNGs: fetched once, embedded as data URIs so the image renders them (12 Oct 2026)
let EXFONTS=null;
function exFonts(){ if(EXFONTS!==null)return Promise.resolve(EXFONTS);
 const F=[['EH Sans','vendor/fonts/encode-sans-latin-var.woff2','100 900'],['EH Sans','vendor/fonts/plex-sans-arabic-400.woff2','100 549'],['EH Sans','vendor/fonts/plex-sans-arabic-600.woff2','550 900'],['EH Display','vendor/fonts/montserrat-latin-var.woff2','100 900'],['EH Display','vendor/fonts/alexandria-arabic-var.woff2','100 900']];
 return Promise.all(F.map(f=>fetch(f[1]).then(r=>r.ok?r.blob():null).then(b=>b?new Promise(res=>{const fr=new FileReader();fr.onload=()=>res(`@font-face{font-family:'${f[0]}';src:url(${fr.result}) format('woff2');font-weight:${f[2]}}`);fr.readAsDataURL(b);}):'').catch(()=>''))).then(a=>EXFONTS=a.join(''));}
// on a white PNG, light text (dark theme) is printed in the brand ink instead
function exInk(c){const m=String(c).match(/(\d+)\D+(\d+)\D+(\d+)/); if(!m)return c; const l=(0.2126*m[1]+0.7152*m[2]+0.0722*m[3])/255; return l>0.62?'#15224D':c;}
function exPNG(id,name){ exFonts().then(()=>exPNG2(id,name)); }
function exPNG2(id,name){
 const svg=document.getElementById(id); if(!svg)return;
 const cl=svg.cloneNode(true); const vb=svg.viewBox.baseVal;
 cl.setAttribute('width',vb.width); cl.setAttribute('height',vb.height); cl.setAttribute('xmlns','http://www.w3.org/2000/svg');
 const src=svg.querySelectorAll('*'), dst=cl.querySelectorAll('*');
 src.forEach((el,i)=>{ if(el.tagName==='text'||el.tagName==='tspan'){const cs=getComputedStyle(el); const disp=/EH Display/.test(cs.fontFamily); dst[i].setAttribute('style',`font-family:${disp?"'EH Display'":"'EH Sans'"},'Segoe UI',Tahoma,Arial,sans-serif;font-weight:${cs.fontWeight};font-size:${cs.fontSize};fill:${exInk(cs.fill)}`);} dst[i].removeAttribute('onclick'); });
 const fst=document.createElementNS('http://www.w3.org/2000/svg','style'); fst.textContent=EXFONTS||''; cl.insertBefore(fst,cl.firstChild);
 const bg=document.createElementNS('http://www.w3.org/2000/svg','rect'); bg.setAttribute('width',vb.width); bg.setAttribute('height',vb.height); bg.setAttribute('fill','#fff'); cl.insertBefore(bg,cl.firstChild);
 const xml=new XMLSerializer().serializeToString(cl); const img=new Image(); const S=2.5;
 img.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(vb.width*S);c.height=Math.round(vb.height*S);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
  const a=document.createElement('a');a.download=`EH_BidExec_${name}_${SCOPE==='both'?'both':SCOPE.slice(1)}_${new Date().toISOString().slice(0,10)}.png`;a.href=c.toDataURL('image/png');document.body.appendChild(a);a.click();a.remove();};
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);
}

window.addEventListener('message',function(e){
  var d=e.data||{};
  if(d.ehhub==='lang'&&(d.lang==='ar'||d.lang==='en')&&typeof L!=='undefined'&&L!==d.lang){setLang(d.lang);}
});
function applyTheme(t){
  document.body.classList.toggle('dark',t==='dark');
  try{localStorage.setItem('ehhub.theme',t);}catch(e){}
}
window.addEventListener('message',function(e){
  var d=e.data||{};
  if(d.ehhub==='theme'&&(d.theme==='dark'||d.theme==='light')) applyTheme(d.theme);
});
try{ if(localStorage.getItem('ehhub.theme')==='dark') document.body.classList.add('dark'); }catch(e){}
function setLang(l){L=l;document.documentElement.setAttribute('dir',l==='ar'?'rtl':'ltr');document.documentElement.lang=l;document.body.classList.toggle('ar',l==='ar');document.querySelectorAll('.langbtn').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-l')===l);});rNav();renderAll();go(curTab);}
rNav();renderAll();go('overview');

// ===== Ask the data (guided Q&A panel) =====
const OUT_AR={Won:'فوز لصالح EH',Lost:'خسارة',"Not awarded":'لم تتم الترسية',Cancelled:'ملغاة',Pending:'قيد الانتظار','Not awarded ':'لم تتم الترسية'};
function ansBox(tEN,tAR,body){return `<div class="ansbox"><div class="anst">${tEN}</div><div class="anst-ar" dir="rtl">${tAR}</div><div class="ansbody">${body}</div></div>`;}
function listAns(tEN,tAR,items){return `<div class="ansbox"><div class="anst">${tEN}</div><div class="anst-ar" dir="rtl">${tAR}</div><div style="margin-top:8px">${items.map((it,i)=>`<div class="ansrow"><div dir="auto" style="flex:1;min-width:0">${i+1}. ${esc(it.name)}${it.sub?` <span style="color:#5F7078;font-size:11px">— ${esc(it.sub)}</span>`:''}</div><div style="font-weight:700;color:#1A5FAB;white-space:nowrap">${esc(it.val)}</div></div>`).join('')}</div></div>`;}
function _tender(){var S=document.querySelectorAll('.ehc-sn'),Y=document.querySelectorAll('.ehc-yr');var s=S[S.length-1],y=Y[Y.length-1];var yr=+((y||{}).value),sn=+((s||{}).value);return {yr,sn,t:BA.bidlist.find(x=>x.year==yr&&x.sn==sn)};}
function fmtM2(v){return (v/1e6).toFixed(1).replace(/\.0$/,'')+'M';}
const ANSF={
  ntfstat(){
    var snap=null; try{snap=JSON.parse(localStorage.getItem('ehb.snap'));}catch(e){}
    var per= snap
      ? '\u2705 Personal engine: snapshot saved <b>'+(snap.when||'?')+'</b> covering '+Object.keys(snap.t||{}).length+' tenders. Unseen right now: '+NTF.nw.size+' new \u00b7 '+NTF.dec.size+' decisions \u00b7 '+NTF.upd.size+' updates \u00b7 '+NTF.px.size+' pricing.'
      : '\u26a0\ufe0f Personal engine: no snapshot in this browser yet \u2014 first visit here; flags start from the next data change.';
    var id='ntfdiag'+Date.now();
    setTimeout(function(){
      var el=document.getElementById(id); if(!el) return;
      Promise.all([
        fetch('changelog.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null),
        fetch('state.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)
      ]).then(function(res){
        var lg=res[0], st=res[1];
        var shared= lg
          ? '\u2705 Shared pipeline: changelog reachable \u2014 <b>'+(lg.entries||[]).length+'</b> logged change(s), last run '+(lg.updated||'?')+(st?'; state covers '+Object.keys(st.t||{}).length+' tenders.':'.')
          : '\u274c Shared pipeline: changelog.json not reachable. On a local file this is expected \u2014 test on the hosted hub. If hosted: no green workflow run has produced output yet (ask the hub administrator to run the publishing workflow once).';
        el.innerHTML=shared+'<span dir="rtl" style="display:block;margin-top:5px;opacity:.8">'+(lg?'\u0627\u0644\u0645\u0646\u0638\u0648\u0645\u0629 \u0627\u0644\u0645\u0634\u062a\u0631\u0643\u0629 \u062a\u0639\u0645\u0644.':'\u0627\u0644\u0645\u0646\u0638\u0648\u0645\u0629 \u0627\u0644\u0645\u0634\u062a\u0631\u0643\u0629 \u063a\u064a\u0631 \u0645\u062a\u0627\u062d\u0629 \u0645\u0646 \u0647\u0646\u0627.')+'</span>';
      });
    },80);
    return '<div class="ehm">'+per+'<div id="'+id+'" style="margin-top:7px;padding-top:7px;border-top:1px solid rgba(128,148,160,.25)">\u23f3 Checking the shared pipeline\u2026</div>'+
      '<span dir="rtl" style="display:block;margin-top:6px;opacity:.8">\u0641\u062d\u0635 \u0630\u0627\u062a\u064a \u0644\u0646\u0638\u0627\u0645 \u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a.</span></div>';
  },
  open(){
    const P=BA.bidlist.filter(x=>x.outcome==='Pending');   // tenders with no result yet (audit bids-01: the bid list has no 'decided' field)
    const top=P.filter(x=>x.value).sort((a,b)=>b.value-a.value).slice(0,5);
    return listAns('Open pipeline — SAR '+fmtM2(BA.kpi.open_pipeline)+' across '+P.length+' open tenders (largest below; older pending rows may be stale — read as an upper bound)',
      'المنافسات المفتوحة — '+fmtM2(BA.kpi.open_pipeline)+' ريال عبر '+P.length+' منافسة؛ الأكبر أدناه (بعض المعلّق القديم قد يكون انتهى دون تحديث)',
      top.map(x=>({name:'#'+x.sn+'/'+String(x.year).slice(2),sub:(x.title||'').slice(0,52),val:fmtSAR(x.value)})));
  },
  undercut(){
    const c=BA.competitors.filter(x=>x.priced_vs>=2).sort((a,b)=>(b.undercut_pct||0)-(a.undercut_pct||0)).slice(0,6);
    return listAns('Who prices below EH most often — share of priced head-to-heads where their offer came in under EH\u2019s (price-aggressive rivals to watch)',
      'من يقدّم أسعاراً أقل من EH — نسبة المواجهات المسعّرة التي جاء عرضهم فيها أقل (منافسون عدوانيون سعرياً)',
      c.map(x=>({name:x.name.slice(0,44),val:(x.undercut||0)+'/'+x.priced_vs+' ('+(x.undercut_pct||0)+'%)'})));
  },
  recent(){
    const d=BA.bidlist.filter(x=>x.outcome==='Won'||x.outcome==='Lost').sort((a,b)=>(b.awarddate||'').localeCompare(a.awarddate||'')||(b.year-a.year)||(b.sn-a.sn)).slice(0,6);   // audit bids-17
    return listAns('Latest recorded award decisions, newest award date first (results without an award date follow)','أحدث قرارات الترسية المسجّلة، الأحدث تاريخ ترسية أولاً (تليها النتائج بلا تاريخ ترسية)',
      d.map(x=>({name:'#'+x.sn+'/'+String(x.year).slice(2),sub:(x.title||'').slice(0,44)+(x.awarddate?' · '+x.awarddate:''),val:t(x.outcome==='Won'?'EH won':'Lost',DOUT[x.outcome]||x.outcome)})));
  },
 freq(){const c=[...BA.competitors].sort((a,b)=>b.encounters-a.encounters).slice(0,7);return listAns('Who competes against EH the most — by tenders faced','من ينافس EH أكثر — حسب عدد المنافسات',c.map(x=>({name:x.name,val:x.encounters+t(' tenders',' منافسة'),sub:x.wins?x.wins+t(' beat EH',' فوز على EH'):''})));},
 beatEH(){const c=[...BA.competitors].filter(x=>x.wins>0).sort((a,b)=>b.wins-a.wins).slice(0,7);if(!c.length)return ansBox('No single competitor has a recorded win over EH','لا يوجد منافس بعينه تغلّب على EH',t('In the tracked outcomes, EH losses are not concentrated on one named competitor.','في النتائج المتتبَّعة، لا تتركّز خسائر EH على منافس مسمّى واحد.'));return listAns('Who beats EH the most — recorded wins over EH','من يتغلب على EH أكثر',c.map(x=>({name:x.name,val:x.wins+t(x.wins>1?' wins':' win',' فوز'),sub:t('faced '+x.encounters+'x','واجهه '+x.encounters+' مرة')})));},
 losing(){const s=[...BA.service_mix].filter(x=>x.awarded>0).sort((a,b)=>a.win_rate-b.win_rate);return listAns('Where EH loses most — service lines by win rate (decided tenders)','أين تخسر EH أكثر — حسب مجال الخدمة',s.map(x=>({name:dv(DSVC,x.name),val:x.win_rate+t('% win rate','% نسبة الفوز'),sub:t(x.won+' of '+x.awarded+' won',x.won+' فوز من '+x.awarded)})));},
 biggest(){const c=[...BA.competitors].sort((a,b)=>(b.wins-a.wins)||(b.encounters-a.encounters)).slice(0,7);return listAns(`EH's biggest competitors — wins over EH, then frequency`,'أبرز منافسي EH',c.map(x=>({name:x.name,val:(x.wins?x.wins+t(' beat EH · ',' فوز على EH · '):'')+x.encounters+t(' faced',' مواجهة'),sub:x.undercut_pct!=null?t('undercut EH '+x.undercut_pct+'% of priced meets','سعّر دون EH في '+x.undercut_pct+'% من المواجهات المسعّرة'):''})));},
 pricing(){const s=BA.pricing.summary, v=pxVerdict(s);return ansBox(v.hi?'EH pricing looks high versus the lowest bids':'EH pricing is close to the lowest bids',v.hi?'أسعار EH مرتفعة مقارنة بأدنى العروض':'أسعار EH قريبة من أدنى العروض',
  t(`Across the <b>${s.full}</b> tenders where EH and at least one rival are priced (all prices include VAT), EH was the outright cheapest bidder <b>${s.cheapest_pct}%</b> of the time and sat at the <b>${s.avg_percentile}th</b> price percentile on average (1st = cheapest). Median gap to the lowest bid: <b>${pxGap(s)}</b>: ${v.en}.`,`عبر <b>${s.full}</b> منافسة فيها سعر EH وسعر منافس واحد على الأقل (الأسعار كلها شاملة الضريبة)، كان EH الأرخص صراحةً في <b>${s.cheapest_pct}%</b> من الحالات، وجاء عند المئوي السعري <b>${s.avg_percentile}</b> في المتوسط (1 = الأرخص). وسيط الفارق عن أدنى عرض: <b>${pxGap(s)}</b>: ${v.ar}.`)+`<br><span style="color:#5F7078">${pxCaveat()}</span>`);},
 time(){const tu=BA.turnaround;const rushed=tu.tight14/tu.n;return ansBox('Time clients allow to bid (launch → deadline)','المهلة التي يتيحها العملاء للتقديم (الطرح ← الموعد النهائي)',
  t(`Clients allow <b>${tu.mean} days on average</b> from launch to submission deadline (median ${tu.median}). <b>${tu.tight14} of ${tu.n}</b> tenders leave two weeks or less, and <b>${tu.tight7}</b> a week or less, for EH's committee review and a considered technical and pricing response. ${rushed>=0.3?'A meaningful share are rushed, which can push EH toward weaker or higher-priced bids.':'Most tenders leave a reasonable window.'}`,
    `يمنح العملاء <b>${tu.mean} يوماً في المتوسط</b> من الطرح حتى الموعد النهائي للتقديم (الوسيط ${tu.median}). <b>${tu.tight14} من ${tu.n}</b> منافسة تترك أسبوعين أو أقل، و<b>${tu.tight7}</b> أسبوعاً أو أقل، لمراجعة لجنة EH ولاستجابة فنية وسعرية متأنّية. ${rushed>=0.3?'نسبة معتبرة منها مستعجلة، وهذا قد يدفع EH إلى عروض أضعف أو أعلى سعراً.':'معظم المنافسات تترك مهلة معقولة.'}`));},
 status(){const {yr,sn,t:b}=_tender();if(!yr||!sn)return ansBox('Enter a tender number and year first','أدخل رقم المنافسة والسنة أولاً',t('Use the two boxes at the top of this tab, then tap the question again.','استخدم الخانتين أعلاه ثم اضغط السؤال مرة أخرى.'));if(!b)return ansBox('Tender not found','المنافسة غير موجودة',t(`No tender #${sn} for ${yr} is in the tracker.`,`لا توجد المنافسة رقم ${sn} لعام ${yr} في ملف المتابعة.`));const oc=t(b.outcome,DOUT[b.outcome]||b.outcome);return ansBox(`Tender #${sn}/${yr} — ${b.outcome}`,`المنافسة رقم ${sn}/${yr} — ${OUT_AR[b.outcome]||b.outcome}`,`<b dir="auto">${esc(b.title)||t('(untitled)','(بلا عنوان)')}</b><br>${t('Client','العميل')}: <span dir="auto">${esc(b.client)||'—'}</span> · ${t('Platform','المنصة')}: ${esc(dv(DPLAT,platN(b.platform)))}<br>${t('Outcome','النتيجة')}: <b>${oc}</b>${b.winner?' · '+t('Winner','الفائز')+': <span dir="auto">'+esc(b.winner)+'</span>':''}${b.value?' · '+t('Value','القيمة')+': '+fmtSAR(b.value):''}${b.nbid?' · '+b.nbid+t(' bidders',' متقدمين'):''}${b.date?' · '+t('Launched ','طُرحت ')+b.date:''}`);},
 why(){const {yr,sn,t:b}=_tender();if(!yr||!sn)return ansBox('Enter a tender number and year first','أدخل رقم المنافسة والسنة أولاً',t('Use the two boxes at the top of this tab, then tap the question again.','استخدم الخانتين أعلاه ثم اضغط السؤال مرة أخرى.'));if(!b)return ansBox('Tender not found','المنافسة غير موجودة',t(`No tender #${sn} for ${yr} is in the tracker.`,`لا توجد المنافسة رقم ${sn} لعام ${yr} في ملف المتابعة.`));let h=`<b dir="auto">${esc(b.title)||t('(untitled)','(بلا عنوان)')}</b><br>`;if(b.committee)h+=`${t('Bid-committee decision','قرار لجنة المنافسات')}: <b dir="auto">${esc(b.committee)}</b><br>`;if(b.reason)h+=`${t('Recorded note / reason','الملاحظة / السبب المسجّل')}: <span dir="auto">${esc(b.reason)}</span><br>`;if(!b.committee&&!b.reason)h+=t('No committee decision or reason is recorded for this tender in the tracker.','لا قرار لجنة ولا سبب مسجّلاً لهذه المنافسة في ملف المتابعة.');return ansBox(`Why tender #${sn}/${yr}?`,`لماذا المنافسة ${sn}/${yr}؟`,h);},
 service(){const s=[...BA.service_mix].sort((a,b)=>b.count-a.count);return listAns('Most-requested service lines — by tender count','الخدمات الأكثر طلباً — حسب عدد المنافسات',s.map(x=>({name:dv(DSVC,x.name),val:x.count+t(' tenders',' منافسة'),sub:fmtSAR(x.value)+t(' total',' إجمالاً')})));},
};
const ASKQS=[['freq','Who competes against EH the most?','من ينافس EH أكثر؟'],['beatEH','Who beats EH the most?','من يتغلب على EH أكثر؟'],['losing','Where is EH losing in the competition?','أين تخسر EH في المنافسة؟'],['biggest',"Who are EH's biggest competitors?",'من أبرز منافسي EH؟'],['pricing',"Is EH's pricing competitive?",'هل أسعار EH تنافسية؟'],['time','Do clients allow enough time to bid?','هل يمنح العملاء وقتاً كافياً للتقديم؟'],['status','What is the status of a specific tender?','ما حالة منافسة محددة؟'],['why','Why was a specific tender approved / rejected?','لماذا تمت الموافقة/الرفض على منافسة؟'],['service','Which service is requested the most?','ما الخدمة الأكثر طلباً؟'],['open','What is in the open pipeline right now?','ما المنافسات المفتوحة حالياً؟'],['undercut','Who undercuts EH on price the most?','من يقدّم أسعاراً أقل من EH غالباً؟'],['recent','What were the latest decisions?','ما آخر القرارات المسجّلة؟'],['ntfstat','Is the notification system working?','هل نظام الإشعارات يعمل؟']];
const QKW={
 freq:['compete','competes','competitor','competitors','bids against','bid against','against eh','against us','who bids','who else bids','faced','face','often','frequent','ينافس','منافسين','ضد','مواجهه','يتقدم','يقدمون'],
 beatEH:['beat','beats','win against','wins against','who wins','who beats','defeat','defeats','lose to','losing to','beating us','يفوز','يتغلب','يغلب','يهزم','يفوز علينا','يكسب','بيكسب','علينا','يغلبنا'],
 losing:['losing','lose','lost','weak','worst','underperform','poor performance','where are we losing','ضعف','تخسر','نخسر','خساره','اخسر','اين نخسر','نقاط الضعف'],
 biggest:['biggest','main','major','rivals','strongest','key competitor','top competitor','ابرز','اكبر','رئيسي','اهم','اقوى','منافس رئيسي'],
 pricing:['pricing','price','prices','cost','costs','cheap','expensive','competitive','overbid','underbid','too high','رخيص','غالي','سعر','اسعار','تسعير','تكلفه','تنافسي','مرتفع'],
 time:['time','committee','decision','enough time','prepare','preparation','deadline','window','rush','rushed','turnaround','وقت','لجنه','قرار','كافي','تحضير','اعداد','موعد','مهله','ضيق الوقت'],
 status:['status','state','result','outcome','stage','what happened','حاله','وضع','نتيجه','مصير','ماذا حدث'],
 open:['open pipeline','pipeline','pending','open tenders','still open','in progress','مفتوح','معلق','معلقه','قائمه','جاري'],
  undercut:['undercut','undercuts','cheaper','below us','lower price','lower prices','ارخص','أرخص','اقل منا','يخفض','اسعار اقل'],
  recent:['latest','recent','last decisions','what changed','news','آخر','مؤخرا','احدث','ماذا تغير','اخر القرارات'],
  ntfstat:['notification','notifications','badges','alerts','working','self test','selftest','اشعار','اشعارات','تنبيه','تنبيهات','شارات','يعمل'],
  why:['why','reason','reasons','approved','approve','rejected','reject','declined','decline','refused','accepted','لماذا','سبب','موافقه','رفض','مرفوض','قبول'],
 service:['service','services','requested','request','most requested','popular','demand','category','type of work','خدمه','خدمات','طلب','مطلوب','فئه','نوع العمل','الاكثر طلبا'],
};
function _norm(t){t=(t||'').toLowerCase();['أ','إ','آ'].forEach(a=>t=t.split(a).join('ا'));return t.split('ة').join('ه').split('ى').join('ي').replace(/[\u064B-\u0652]/g,'');}
function matchQ(text){const q=_norm(text);if(!q.trim())return[];return ASKQS.map(function(x){var id=x[0],s=0;(QKW[id]||[]).forEach(function(k){if(q.indexOf(_norm(k))>=0)s++;});return [id,s];}).filter(function(a){return a[1]>0;}).sort(function(a,b){return b[1]-a[1];}).slice(0,4).map(function(a){return a[0];});}

(function(){
 var css='#ehcbtn{position:fixed;bottom:22px;right:22px;width:58px;height:58px;border-radius:50%;background:linear-gradient(135deg,#33A85B,#1A5FAB);box-shadow:0 6px 20px rgba(26,95,171,.35);cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:99999;border:none;transition:transform .15s}#ehcbtn:hover{transform:scale(1.06)}#ehcbtn svg{width:27px;height:27px;fill:#fff}#ehcp{position:fixed;bottom:92px;right:22px;width:374px;max-width:calc(100vw - 28px);height:544px;max-height:calc(100vh - 128px);background:#fff;border-radius:16px;box-shadow:0 14px 44px rgba(0,0,0,.24);z-index:99999;display:none;flex-direction:column;overflow:hidden}#ehcp.open{display:flex}.ehch{background:linear-gradient(135deg,#2E9E5B,#1A5FAB);color:#fff;padding:13px 16px;display:flex;align-items:center;gap:8px}.ehch b{font-size:14.5px}.ehch .s{font-size:10.5px;opacity:.9}.ehcx{margin-left:auto;cursor:pointer;font-size:19px;opacity:.9;line-height:1}.ehcb{flex:1;overflow-y:auto;padding:13px;background:#F5F8FA;display:flex;flex-direction:column;gap:9px}.ehm{background:#fff;border:1px solid #E7EDF0;border-radius:12px;border-top-left-radius:3px;padding:10px 12px;font-size:12.5px;color:#3A4A52;line-height:1.5;max-width:92%}.ehu{background:#E7F1FB;border:1px solid #CFE3F5;border-radius:12px;border-bottom-right-radius:3px;padding:9px 12px;font-size:12.5px;color:#14456a;align-self:flex-end;max-width:85%}.ehchip{display:block;width:100%;text-align:left;background:#fff;border:1px solid #CFE0EC;border-radius:10px;padding:9px 11px;margin-top:6px;cursor:pointer;font-size:12.5px;color:#1A5FAB;font-weight:600}.ehchip:hover{background:#EAF3FB;border-color:#1A5FAB}.ehchip .ar{display:block;color:#5A6B76;font-weight:500;font-size:11.5px;margin-top:2px}.ehcf{border-top:1px solid #E7EDF0;padding:9px;display:flex;gap:7px;background:#fff}.ehcf input{flex:1;border:1px solid #D5DEE2;border-radius:20px;padding:9px 14px;font-size:13px;outline:none}.ehcf input:focus{border-color:#1A5FAB}.ehsend{background:linear-gradient(135deg,#2E9E5B,#1A5FAB);border:none;color:#fff;width:38px;height:38px;border-radius:50%;cursor:pointer;font-size:15px;flex:none}.ehcb .ansbox{max-width:100%}';
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var w=document.createElement('div');
 w.innerHTML='<button id="ehcbtn" aria-label="Ask the data"><svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.3 1.2 4.4 3.3 5.9-.2 1-.8 2.3-1.6 3.3 1.5-.2 3-.8 4.3-1.6 1.2.4 2.5.6 3.7.6 5.5 0 10-3.6 10-8s-4.5-8-10-8z"/></svg></button><div id="ehcp"><div class="ehch"><div><b>Ask the data</b><div class="s">\u0627\u0633\u0623\u0644 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u00b7 runs in your browser</div></div><div class="ehcx">\u2715</div></div><div class="ehcb" id="ehcb"></div><div class="ehcf"><input id="ehci" placeholder="Type your question\u2026 \u0627\u0643\u062a\u0628 \u0633\u0624\u0627\u0644\u0643"><button class="ehsend">\u279c</button></div></div>';
 document.body.appendChild(w);
 window.ehChat={
  open:false,
  toggle:function(){this.open=!this.open;document.getElementById('ehcp').classList.toggle('open',this.open);if(this.open&&!this._g){this._g=1;this.greet();document.getElementById('ehci').focus();}},
  add:function(h){var b=document.getElementById('ehcb');var d=document.createElement('div');d.style.display='contents';d.innerHTML=h;b.appendChild(d);b.scrollTop=b.scrollHeight;},
  greet:function(){this.add('<div class="ehm">Hi \ud83d\udc4b Ask about EH\u2019s competitors, pricing, win rate, service mix, or a specific tender \u2014 type a question and press Enter.<br><span dir="rtl" style="color:#5A6B76">\u0645\u0631\u062d\u0628\u0627\u064b! \u0627\u0633\u0623\u0644\u0646\u064a \u0639\u0646 \u0645\u0646\u0627\u0641\u0633\u064a EH \u0623\u0648 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0623\u0648 \u0646\u0633\u0628\u0629 \u0627\u0644\u0641\u0648\u0632 \u0623\u0648 \u0645\u0646\u0627\u0641\u0633\u0629 \u0645\u062d\u062f\u062f\u0629.</span></div>');this.chips(['freq','pricing','open','undercut','recent'],'Popular \u00b7 \u0623\u0633\u0626\u0644\u0629 \u0634\u0627\u0626\u0639\u0629:');},
  chips:function(ids,label){var h='<div class="ehm">'+label;ids.forEach(function(id){var q=ASKQS.find(function(x){return x[0]===id;});h+='<button class="ehchip" data-q="'+id+'">'+q[1]+'<span class="ar" dir="rtl">'+q[2]+'</span></button>';});h+='</div>';this.add(h);},
  submit:function(){var inp=document.getElementById('ehci');var t=inp.value.trim();if(!t)return;this.add('<div class="ehu">'+esc(t)+'</div>');inp.value='';var ids=matchQ(t);if(ids.length)this.chips(ids,'Closest to your question \u2014 tap one \u00b7 \u0627\u0644\u0623\u0642\u0631\u0628 \u0644\u0633\u0624\u0627\u0644\u0643:');else this.chips(ASKQS.map(function(x){return x[0];}).slice(0,6),'I couldn\u2019t match that \u2014 try one of these \u00b7 \u062c\u0631\u0651\u0628:');},
  answer:function(id){var q=ASKQS.find(function(x){return x[0]===id;});this.add('<div class="ehu">'+q[1]+'</div>');if(id==='status'||id==='why'){this.tform(id);return;}this.add(ANSF[id]());},
  tform:function(id){this.add('<div class="ehm">Which tender? \u00b7 \u0623\u064a \u0645\u0646\u0627\u0641\u0633\u0629\u061f<div style="display:flex;gap:6px;margin-top:7px;align-items:center;flex-wrap:wrap"><input class="ehc-sn" type="number" placeholder="13" style="width:66px;padding:6px 8px;border:1px solid #D5DEE2;border-radius:6px;font-size:13px"><select class="ehc-yr" style="padding:6px;border:1px solid #D5DEE2;border-radius:6px;font-size:13px"><option>2026</option><option>2025</option></select><button class="ehchip" style="width:auto;margin:0;padding:7px 14px" data-go="'+id+'">Look up \u00b7 \u0639\u0631\u0636</button></div></div>');},
 };
 document.getElementById('ehcbtn').onclick=function(){ehChat.toggle();};
 w.querySelector('.ehcx').onclick=function(){ehChat.toggle();};
 w.querySelector('.ehsend').onclick=function(){ehChat.submit();};
 document.getElementById('ehci').addEventListener('keydown',function(e){if(e.key==='Enter')ehChat.submit();});
 document.getElementById('ehcb').addEventListener('click',function(e){var c=e.target.closest('[data-q]');if(c){ehChat.answer(c.getAttribute('data-q'));return;}var g=e.target.closest('[data-go]');if(g){ehChat.add(ANSF[g.getAttribute('data-go')]());}});
})();
