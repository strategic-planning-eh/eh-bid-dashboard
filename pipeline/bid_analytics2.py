import json, collections, re, statistics as st
raw=json.load(open('bidraw2.json')); _ALLBIDS=raw['bids']
_ALLR=json.load(open('rosters_all.json'))
import os as _os2
_TECH=json.load(open('techscores.json')) if _os2.path.exists('techscores.json') else {}   # 12 Oct 2026
def _tcanon(s):
    t=str(s or '').strip().lower()
    for a,b in (('أ','ا'),('إ','ا'),('آ','ا'),('ة','ه'),('ى','ي'),('','')): t=t.replace(a,b)
    return ' '.join(re.sub(r'[^\w\u0600-\u06FF ]',' ',t).split())

def compute(bids, rfull, comp, wcanon=None):
    EH=['افاق البيئة','آفاق البيئة','افاق البيئه','آفاق البيئه','environmental horizon','environmental horizons']
    def is_eh(s): s=str(s or '').lower(); return any(t in s for t in EH)
    def wr(won,aw): return round(100*won/aw) if aw else None

    # ---------- KPIs ----------
    awarded=[b for b in bids if b['decided']]
    val=lambda B:[b['value'] for b in B if b['value']]
    kpi=dict(
     total=len(bids), with_value=len(val(bids)), pipeline=round(sum(val(bids))),
     open_pipeline=round(sum(val([b for b in bids if not b.get('decided') and (b.get('status') or '')!='Cancelled']))),
     open_count=len([b for b in bids if not b.get('decided') and (b.get('status') or '')!='Cancelled']),
     awarded=len(awarded), eh_won=sum(1 for b in awarded if b['eh_won']),
     win_rate=wr(sum(1 for b in awarded if b['eh_won']), len(awarded)),
     submitted=sum(1 for b in bids if b['offer']),
     competitors=len(comp),
     clients=len(set(b['client'] for b in bids if b['client'])),
     platforms=len(set(b['platform'] for b in bids if b['platform'])),
     avg_bidders=round(st.mean([b['nbid'] for b in bids if b['nbid']]),1),
     max_bidders=int(max((b['nbid'] for b in bids if b['nbid']),default=0)),
     committee_accept=sum(1 for b in bids if 'accept' in b['committee'].lower()),
     committee_total=sum(1 for b in bids if b['committee']),
     avg_value=round(st.mean(val(bids))) if val(bids) else 0,
     median_value=round(st.median(val(bids))) if val(bids) else 0,
     total_guarantee=round(sum(b['bankval'] for b in bids if b['bankval'])),
     # ---- Executive Summary fields (Sep 2026) ----
     guarantee_n=sum(1 for b in bids if b['bankval']),
     value_won=round(sum(b['value'] for b in awarded if b['eh_won'] and b['value'])),
     value_lost=round(sum(b['value'] for b in awarded if not b['eh_won'] and b['value'])),
     accepted_not_submitted=sum(1 for b in bids if 'accept' in (b['committee'] or '').lower() and not b['offer']),
     lost_no_winner=sum(1 for b in awarded if not b['eh_won'] and not b['winner']),
     lost_no_reason=sum(1 for b in awarded if not b['eh_won'] and not (b.get('reason') or '').strip()),
     unclassified=sum(1 for b in bids if not b['svcdept']),
    )
    # open-pipeline ageing, measured from the tender launch date to the build date (KSA)
    import datetime as _dt
    _today=(_dt.datetime.utcnow()+_dt.timedelta(hours=3)).date()
    def _age(b):
        try: return (_today-_dt.date.fromisoformat(str(b['launch'])[:10])).days
        except Exception: return None
    _open=[b for b in bids if not b.get('decided') and (b.get('status') or '')!='Cancelled']
    kpi['open_stale90']=sum(1 for b in _open if (_age(b) or 0)>90)
    kpi['open_stale90_value']=round(sum(b['value'] or 0 for b in _open if (_age(b) or 0)>90))
    kpi['open_stale180']=sum(1 for b in _open if (_age(b) or 0)>180)
    kpi['as_of']=_today.isoformat()

    # ---------- TIMELINE (monthly) ----------
    months=sorted(set(b['month'] for b in bids if b['month']))
    tl=[]
    for mo in months:
        mb=[b for b in bids if b['month']==mo]
        maw=[b for b in mb if b['decided']]
        tl.append(dict(month=mo, launched=len(mb), value=round(sum(val(mb))),
            awarded=len(maw), won=sum(1 for b in maw if b['eh_won'])))
    # submission months
    smonths=sorted(set(b['submonth'] for b in bids if b['submonth']))
    sub_tl=[dict(month=mo, submitted=sum(1 for b in bids if b['submonth']==mo)) for mo in smonths]

    # ---------- WIN / LOSS / PIPELINE ----------
    winloss=dict(
     awarded_eh=sum(1 for b in awarded if b['eh_won']),
     awarded_other=sum(1 for b in awarded if not b['eh_won']),
     # «لم تتم الترسية» rows are EH's losses and already sit in awarded_other; only an undecided one is 'not awarded'
     not_awarded=sum(1 for b in bids if b['status']=='Not awarded' and not b['decided']),   # 12 Oct 2026, audit bids-04
     pending=sum(1 for b in bids if not b['decided'] and b['status'] not in ('Cancelled','Not awarded')),
     cancelled=sum(1 for b in bids if b['status']=='Cancelled'),
     in_progress=sum(1 for b in bids if b['status']=='In progress'),
     no_status=sum(1 for b in bids if not b['status']),
    )

    # ---------- TRAJECTORY 2025 vs 2026 ----------
    traj={}
    for y in (2025,2026):
        yb=[b for b in bids if b['year']==y]; ya=[b for b in yb if b['decided']]
        traj[y]=dict(bids=len(yb), pipeline=round(sum(val(yb))),
            awarded=len(ya), eh_won=sum(1 for b in ya if b['eh_won']),
            win_rate=wr(sum(1 for b in ya if b['eh_won']),len(ya)),
            avg_bidders=round(st.mean([b['nbid'] for b in yb if b['nbid']]),1) if any(b['nbid'] for b in yb) else 0,
            submitted=sum(1 for b in yb if b['offer']),
            accept=sum(1 for b in yb if 'accept' in b['committee'].lower()),
            committee=sum(1 for b in yb if b['committee']))

    # ---------- SERVICE MIX ----------
    SVCN={'Env. Study Dep.':'Environmental Studies / EIA','Env. Service Dep.':'Environmental Services','Training Center':'Training'}
    svc=collections.defaultdict(lambda:{'count':0,'value':0.0,'won':0,'awarded':0})
    for b in bids:
        key=SVCN.get(b['svcdept'], b['svcdept'] or 'Unclassified')
        s=svc[key]; s['count']+=1
        if b['value']: s['value']+=b['value']
        if b['decided']: s['awarded']+=1; s['won']+=1 if b['eh_won'] else 0
    service_mix=sorted([dict(name=k,count=v['count'],value=round(v['value']),won=v['won'],awarded=v['awarded'],win_rate=wr(v['won'],v['awarded'])) for k,v in svc.items()], key=lambda x:-x['count'])

    # ---------- PLATFORM MIX ----------
    def platnorm(p):
        pl=p.lower()
        if 'etimad' in pl: return 'Etimad'
        # SEC-SAP and SAP Ariba/Arabia are the same procurement channel (client confirmation, Jul 2026)
        if 'ariba' in pl or 'arabia' in pl and 'sap' in pl or 'sec' in pl or 'sap' in pl: return 'SEC-SAP / SAP Ariba'
        if 'email' in pl or 'mail' in pl: return 'Email / direct'
        if not p: return 'Other'
        return 'Other / client portal'
    plat=collections.defaultdict(lambda:{'count':0,'value':0.0,'won':0,'awarded':0})
    for b in bids:
        if not b['platform']: continue
        p=plat[platnorm(b['platform'])]; p['count']+=1
        if b['value']: p['value']+=b['value']
        if b['decided']: p['awarded']+=1; p['won']+=1 if b['eh_won'] else 0
    platform_mix=sorted([dict(name=k,count=v['count'],value=round(v['value']),won=v['won'],awarded=v['awarded'],win_rate=wr(v['won'],v['awarded'])) for k,v in plat.items()], key=lambda x:-x['count'])

    # ---------- DURATION ----------
    durs=[b['dur'] for b in bids if b['dur']]
    dur_bands=[('≤3 mo',0,3),('4–6 mo',3,6),('7–12 mo',6,12),('13–24 mo',12,24),('25+ mo',24,999)]   # months may be decimal (12 Oct 2026)
    duration=[]
    for lbl,lo,hi in dur_bands:
        bb=[b for b in bids if b['dur'] and lo<b['dur']<=hi]
        duration.append(dict(band=lbl,count=len(bb),value=round(sum(val(bb)))))
    dur_stats=dict(median=round(st.median(durs),1) if durs else 0, mean=round(st.mean(durs),1) if durs else 0, max=round(max(durs),1) if durs else 0)

    # ---------- QUALIFICATION FUNNEL (internal dept approvals) ----------
    deps=['ceo','fin','tech','bd','pm','admin','legal']
    funnel=dict(total=len(bids))
    for d in deps: funnel[d]=sum(1 for b in bids if b['appr'][d])
    funnel['submitted']=sum(1 for b in bids if b['offer'])
    funnel['committee_accept']=kpi['committee_accept']

    # ---------- COMMITTEE / DISCOUNT ----------
    committee=dict(accept=kpi['committee_accept'], reject=sum(1 for b in bids if 'reject' in b['committee'].lower()))
    discount=dict(requested=sum(1 for b in bids if b['discount'].lower() in ('yes','نعم')), not_req=sum(1 for b in bids if b['discount'].lower() in ('no','لا')))

    # ---------- VALUE BANDS ----------
    vbands=[('< 1M',0,1e6),('1–5M',1e6,5e6),('5–20M',5e6,20e6),('20–50M',20e6,50e6),('50M+',50e6,1e12)]
    value_bands=[]
    for lbl,lo,hi in vbands:
        bb=[b for b in bids if b['value'] and lo<=b['value']<hi]
        aw=[b for b in bb if b['decided']]
        value_bands.append(dict(band=lbl,count=len(bb),value=round(sum(val(bb))),awarded=len(aw),won=sum(1 for b in aw if b['eh_won'])))

    # ---------- BIDDER CONCENTRATION ----------
    # The tracker's bidder count includes EH itself (verified against rosters), so
    # competition intensity = rivals = nbid - 1, grouped into bands for honest sample sizes.
    bd_dist=collections.defaultdict(lambda:{'count':0,'won':0,'awarded':0})
    _RVB=[('0',0,0),('1\u20132',1,2),('3\u20135',3,5),('6\u20139',6,9),('10+',10,999)]
    for b in bids:
        if not b['nbid']: continue
        rv=max(int(b['nbid'])-1,0)
        lab=next(l for l,a,z in _RVB if a<=rv<=z)
        d=bd_dist[lab]; d['count']+=1
        if b['decided']: d['awarded']+=1; d['won']+=1 if b['eh_won'] else 0
    _rvo={l:i for i,(l,_,_) in enumerate(_RVB)}
    bidder_dist=[dict(n=k, count=v['count'], won=v['won'], awarded=v['awarded']) for k,v in sorted(bd_dist.items(), key=lambda kv:_rvo[kv[0]])]

    # ---------- PRICING POSITIONING (full bidder breakdown, robust parser) ----------
    # rfull is passed in per scope (see driver at the bottom)
    winner_canon=wcanon if wcanon is not None else json.load(open('winner_canon.json'))   # 12 Oct 2026: in memory, never a stale file
    competitors_rebuilt=comp
    # value each competitor took off EH: join winner_canon (tender key → canon of the winning bidder) to tender values
    _bykey={f"{b['year']}-{b['sn']}":b for b in bids}
    _won_by_canon={}
    for _k,_wc in winner_canon.items():
        if _wc=='__EH__' or _k not in _bykey: continue
        _won_by_canon.setdefault(_wc,[]).append(_bykey[_k]['value'])
    for c in competitors_rebuilt:
        _vals=[v for cn in c.get('canons',[]) for v in _won_by_canon.get(cn,[])]
        c['won_value']=round(sum(v for v in _vals if v)); c['won_value_n']=sum(1 for v in _vals if v)
    from parse_rosters import canon as _canon, is_eh as _is_eh_name
    import unicodedata as _u
    def _na(x):
        t=_u.normalize('NFKC',str(x or '')).lower()
        for a,b in [('أ','ا'),('إ','ا'),('آ','ا'),('ة','ه'),('ى','ي'),('ـ','')]: t=t.replace(a,b)
        return t
    price_rows=[]; ranks=[]; gaps=[]; wgaps=[]; cheapest_cnt=0
    bidx={(b['year'],b['sn']):b for b in bids}
    for key,bidders in rfull.items():
        yr,sn=key.split('-'); yr=int(yr); sn=int(sn)
        bb=bidx.get((yr,sn))
        award=(bb['winval'] if bb else None)        # قيمة الترسية (Etimad award value, VAT included)
        wc=winner_canon.get(key)                    # '__EH__', canon string, or None
        # One VAT basis (12 Oct 2026, audit bids-03): roster and award prices include VAT, so EH's tracker offer is taken from
        # the «(+ ضريبة القيمة المضافة)» column. build_competitors.fill_roster is shared with the competitor undercut counts.
        _w5,_is_w=_BC.fill_roster(bidders, bb, wc)
        work=[[n,a,dq,e] for n,a,dq,e,_ad in _w5]
        if len(work)<2: continue                    # need >=2 bidders (names) to show a card
        priced=[r for r in work if r[1] is not None and r[1]>=100 and not r[2]]
        undisc=[r for r in work if (r[1] is None or r[1]<100) and not r[2]]
        dqd=[r for r in work if r[2]]
        prices=sorted(r[1] for r in priced)
        ehrow=next((r for r in priced if r[3]), None)
        ehp=ehrow[1] if ehrow else None
        n_priced=len(prices)
        rank=(prices.index(ehp)+1) if (ehp is not None and n_priced>=2) else None   # no rank against an unknown field (audit bids-13)
        lo=min(prices) if prices else None; hi=max(prices) if prices else None
        avg=st.mean(prices) if prices else None
        gap=round(100*(ehp-lo)/lo,1) if (ehp is not None and lo and n_priced>=2) else None
        blist=[]
        for i2,(n,a,dq,e) in enumerate(sorted(priced,key=lambda x:x[1])):
            blist.append(dict(name=('Environmental Horizons (EH)' if e else n),price=round(a),dq=False,undisclosed=False,eh=bool(e),rank=(i2+1 if n_priced>1 else None),lowest=(i2==0 and n_priced>1),won=_is_w(n,e)))
        for n,a,dq,e in undisc:
            blist.append(dict(name=('Environmental Horizons (EH)' if e else n),price=None,dq=False,undisclosed=True,eh=bool(e),rank=None,lowest=False,won=_is_w(n,e)))
        for n,a,dq,e in dqd:
            blist.append(dict(name=('Environmental Horizons (EH)' if e else n),price=None,dq=True,undisclosed=False,eh=bool(e),rank=None,lowest=False,won=_is_w(n,e)))
        # technical scores from the bid sheet's notes column (12 Oct 2026); matched by bidder name as written
        _ts={_tcanon(k):v for k,v in (_TECH.get(key) or {}).items()}
        if _ts:
            _rawn=None
            for bl in blist:
                src=next((n for n,a,dq,e in work if (('Environmental Horizons (EH)' if e else n)==bl['name'])),bl['name'])
                bl['tech']=_ts.get(_tcanon(src))
        _sc=[bl['tech'] for bl in blist if bl.get('tech') is not None]
        _eht=next((bl['tech'] for bl in blist if bl['eh'] and bl.get('tech') is not None),None)
        has_full=(ehp is not None and n_priced>=2)
        price_rows.append(dict(sn=sn,year=yr,
            eh=(round(ehp) if ehp is not None else None),
            low=(round(lo) if lo else None),high=(round(hi) if hi else None),avg=(round(avg) if avg else None),
            rank=rank,n=len(work),n_priced=n_priced,gap=gap,
            won=(bb['eh_won'] if bb else None),has_winner=(wc is not None),status=(bb['status'] if bb else None),
        reason=((bb.get('reason') or None) if bb else None),
            win_price=(round(award) if award else None),
            title=(bb['title'] if bb else ''),client=(bb['client'] if bb else ''),
            bidders=blist,dq_count=len(dqd),undisc_count=len(undisc),level=('full' if has_full else 'partial'),
            tech_eh=_eht,tech_best=(max(_sc) if _sc else None),tech_n=len(_sc),
            tech_rank=(1+sum(1 for x in _sc if x>_eht) if _eht is not None else None)))
        if has_full:
            ranks.append(rank/n_priced); gaps.append(gap)
        # gap of EH's price to the bid that actually WON (competitor wins only)
        if ehp is not None and award and bb and not bb['eh_won'] and wc and wc!='__EH__':
            wgaps.append(round(100*(ehp-award)/award,1))
        if has_full and rank==1: cheapest_cnt+=1   # 11 Oct 2026: count every fully priced tender where EH was lowest
    # tenders with NO roster tab but main-table EH offer + winner + award -> 2-point card
    roster_keys=set((int(k.split('-')[0]),int(k.split('-')[1])) for k in rfull)
    shown=set((r['year'],r['sn']) for r in price_rows)
    for bb in bids:
        yr2,sn2=bb['year'],bb['sn']
        if (yr2,sn2) in shown or (yr2,sn2) in roster_keys: continue
        offer=_BC.eh_price_vat(bb); wv=bb['winval']; wn=bb['winner']     # VAT included, like the award value
        if not (offer and wv and wn) or bb['eh_won'] is True: continue
        ehp=round(offer); wvr=round(wv)
        pts=[('Environmental Horizons (EH)',ehp,True,False),(wn,wvr,False,True)]
        comp=sorted(pts,key=lambda x:x[1]); prices=sorted(p[1] for p in pts)
        rank=prices.index(ehp)+1; lo=min(prices); hi=max(prices); avg=st.mean(prices)
        gap=round(100*(ehp-lo)/lo,1) if lo else 0
        blist=[dict(name=nm,price=pr,dq=False,undisclosed=False,eh=e,rank=i3+1,lowest=(i3==0),won=w) for i3,(nm,pr,e,w) in enumerate(comp)]
        price_rows.append(dict(sn=sn2,year=yr2,eh=ehp,low=round(lo),high=round(hi),avg=round(avg),
            rank=rank,n=(int(bb['nbid']) if bb.get('nbid') else None),n_priced=2,gap=gap,won=False,has_winner=True,win_price=wvr,status=bb['status'],reason=(bb.get('reason') or None),
            title=bb['title'],client=bb['client'],bidders=blist,dq_count=0,undisc_count=0,level='partial'))
    # ---------- decided bids invisible to both builders -> single-point cards ----------
    shown2=set((r['year'],r['sn']) for r in price_rows)
    for bb in bids:
        yr3,sn3=bb['year'],bb['sn']
        if (yr3,sn3) in shown2 or (yr3,sn3) in roster_keys: continue
        if not bb.get('decided') or (bb.get('status') or '')=='Cancelled': continue
        nb=int(bb['nbid']) if bb.get('nbid') else None
        if bb.get('eh_won') is True and (bb.get('winval') or bb.get('offer')):
            ehp=round(_BC.eh_price_vat(bb) or bb.get('winval'))   # EH's offer with VAT; the award value only when no offer
            blist=[dict(name='Environmental Horizons (EH)',price=ehp,dq=False,undisclosed=False,eh=True,rank=None,lowest=False,won=True)]
            price_rows.append(dict(sn=sn3,year=yr3,eh=ehp,low=ehp,high=ehp,avg=ehp,
                rank=None,n=nb,n_priced=1,gap=None,won=True,has_winner=True,win_price=ehp,status=bb['status'],reason=None,
                title=bb['title'],client=bb['client'],bidders=blist,dq_count=0,undisc_count=0,level='partial',ehin=True))
        elif bb.get('eh_won') is False and bb.get('winval') and not bb.get('offer') and bb.get('winner'):
            wvr=round(bb['winval'])
            blist=[dict(name=bb['winner'],price=wvr,dq=False,undisclosed=False,eh=False,rank=None,lowest=False,won=True)]
            price_rows.append(dict(sn=sn3,year=yr3,eh=None,low=wvr,high=wvr,avg=wvr,
                rank=None,n=nb,n_priced=1,gap=None,won=False,has_winner=True,win_price=wvr,status=bb['status'],reason=(bb.get('reason') or None),
                title=bb['title'],client=bb['client'],bidders=blist,dq_count=0,undisc_count=0,level='partial',ehin=True))
    # ---------- text-flagged submissions (offer cell says BID/submitted) with no other pricing presence ----------
    shown3=set((r['year'],r['sn']) for r in price_rows)
    for bb in bids:
        yr4,sn4=bb['year'],bb['sn']
        if (yr4,sn4) in shown3 or (yr4,sn4) in roster_keys: continue
        if not bb.get('ehsub'): continue
        if (bb.get('status') or '')=='Cancelled': continue
        nb4=int(bb['nbid']) if bb.get('nbid') else None
        blist=[dict(name='Environmental Horizons (EH)',price=None,dq=False,undisclosed=True,eh=True,rank=None,lowest=False,won=bool(bb.get('eh_won')))]
        price_rows.append(dict(sn=sn4,year=yr4,eh=None,low=None,high=None,avg=None,
            rank=None,n=nb4,n_priced=0,gap=None,won=bool(bb.get('eh_won')),has_winner=bool(bb.get('winner')),win_price=None,
            status=bb['status'],reason=(bb.get('reason') or None),
            title=bb['title'],client=bb['client'],bidders=blist,dq_count=0,undisc_count=1,level='partial',ehin=True))
    price_rows.sort(key=lambda x:(x['year'],x['sn']))
    _nfull=sum(1 for r in price_rows if r.get('level')=='full'); _npart=len(price_rows)-_nfull
    pricing=dict(rows=price_rows, summary=dict(
        tenders=len(price_rows), full=_nfull, partial=_npart,
        cheapest=cheapest_cnt, cheapest_pct=round(100*cheapest_cnt/_nfull) if _nfull else 0,
        avg_percentile=round(100*st.mean(ranks)) if ranks else 0, avg_gap=round(st.mean(gaps),1) if gaps else 0,
        median_gap=round(st.median(gaps),1) if gaps else 0,
        median_win_gap=(round(st.median(wgaps),1) if wgaps else None), win_gap_n=len(wgaps),
        total_bidders=sum(r['n_priced'] for r in price_rows),
        basis='vat_incl',                                                    # every price on the cards includes 15% VAT
        eh_rosters=sum(1 for v in rfull.values() if any(x[3] for x in v)),   # bid sheets that list EH (shared tenders)
        total_names=sum(len(r['bidders']) for r in price_rows)))

    # ---------- CLIENTS (self-contained, with English aliases) ----------
    import os as _os
    client_aliases=json.load(open('client_aliases.json')) if _os.path.exists('client_aliases.json') else {}
    def cl_name(raw): return client_aliases.get(raw.strip(), raw.strip())
    cacc=collections.defaultdict(lambda:{'b25':0,'v25':0.0,'b26':0,'v26':0.0,'won':0,'aw':0,'wv':0.0})
    for b in bids:
        if not b['client']: continue
        c=cacc[cl_name(b['client'])]
        # EH's own offer (pre-VAT tracker column), never the winner's price on a lost tender (12 Oct 2026, audit bids-11)
        if b['year']==2025: c['b25']+=1; c['v25']+=b['offer'] or 0
        else: c['b26']+=1; c['v26']+=b['offer'] or 0
        if b['decided']:
            c['aw']+=1
            if b['eh_won']: c['won']+=1; c['wv']+=b['offer'] or 0   # value EH won = its own offer on tenders it won (Oct 2026, clients chart toggle)
    # new / lapsed are judged across every tracking year, whatever the scope (12 Oct 2026, audit bids-10)
    _cyrs=collections.defaultdict(set)
    for b in _ALLBIDS:
        if b['client']: _cyrs[cl_name(b['client'])].add(b['year'])
    _ylast=max((b['year'] for b in _ALLBIDS), default=None)
    clients=[]
    for nm,c in cacc.items():
        clients.append(dict(name=nm, bids=c['b25']+c['b26'], value=round(c['v25']+c['v26']),
            bids25=c['b25'], value25=round(c['v25']), bids26=c['b26'], value26=round(c['v26']),
            win_rate=(round(100*c['won']/c['aw']) if c['aw'] else None), eh_won=c['won'], awarded=c['aw'], won_value=round(c['wv']),
            lapsed=((_ylast-1) in _cyrs[nm] and _ylast not in _cyrs[nm]), isnew=(_cyrs[nm]=={_ylast})))
    clients.sort(key=lambda x:-x['value'])

    def _wilson(k,n,z=1.959964):
        if not n: return None
        p=k/n; den=1+z*z/n; c=(p+z*z/(2*n))/den; h=z*((p*(1-p)/n+z*z/(4*n*n))**.5)/den
        return (c-h, c+h)
    def _wr_clear(a,b):
        # a real change only when both years have 10+ results and the likely ranges do not overlap
        if (a.get('awarded') or 0)<10 or (b.get('awarded') or 0)<10: return False
        x=_wilson(a['eh_won'],a['awarded']); y=_wilson(b['eh_won'],b['awarded'])
        return x[1]<y[0] or y[1]<x[0]
    # ---------- WATCHLIST (self-contained, regenerated each run) ----------
    watchlist=[]
    for c in sorted(competitors_rebuilt, key=lambda x:-x['wins']):
        if c['wins']>0:
            watchlist.append(dict(sev='high', kind='Competitor beating EH', kind_ar='منافس يتغلّب على EH', text=f"{c['name']} has won {c['wins']} tender(s) competing against EH across {c['encounters']} encounters.", text_ar=f"{c['name']} فاز بـ {c['wins']} منافسة بمواجهة EH عبر {c['encounters']} مواجهة."))
    if 2025 in traj and 2026 in traj and traj[2025]['win_rate'] and traj[2026]['win_rate'] is not None and traj[2026]['win_rate']<traj[2025]['win_rate'] and _wr_clear(traj[2025],traj[2026]):
        watchlist.append(dict(sev='high', kind='Win-rate decline', kind_ar='تراجع نسبة الفوز', text=f"EH win rate fell from {traj[2025]['win_rate']}% (2025) to {traj[2026]['win_rate']}% (2026) — investigate pricing/technical scoring.", text_ar=f"تراجعت نسبة فوز EH من {traj[2025]['win_rate']}% (2025) إلى {traj[2026]['win_rate']}% (2026) — راجع التسعير/التقييم الفني."))
    for c in sorted(competitors_rebuilt, key=lambda x:-x['priced_vs']):
        if c['undercut_pct']==100 and c['priced_vs']>=3:
            watchlist.append(dict(sev='med', kind='Consistent undercutter', kind_ar='مُخفِّض أسعار مستمر', text=f"{c['name']} priced below EH in every shared priced tender ({c['priced_vs']} bids) — persistent price pressure.", text_ar=f"{c['name']} سعّر أقل من EH في كل منافسة مشتركة مُسعّرة ({c['priced_vs']} عرض) — ضغط سعري مستمر."))
    for c in clients:
        if c['lapsed'] and c['value25']>=1000000:
            watchlist.append(dict(sev='med', kind='Lapsed high-value client', kind_ar='عميل متوقّف عالي القيمة', text=f"{c['name']} sent tenders in 2025 (SAR {c['value25']:,}) but none in 2026 — re-engage.", text_ar=f"{c['name']} طرح منافسات في 2025 (SAR {c['value25']:,}) ولا شيء في 2026 — أعد التفعيل."))
    _sev={'high':0,'med':1,'low':2}
    watchlist.sort(key=lambda x:_sev.get(x['sev'],3))
    watchlist=watchlist[:18]

    out=dict(kpi=kpi, timeline=tl, sub_timeline=sub_tl, winloss=winloss, trajectory=traj,
     service_mix=service_mix, platform_mix=platform_mix, duration=duration, dur_stats=dur_stats,
     funnel=funnel, committee=committee, discount=discount, value_bands=value_bands,
     bidder_dist=bidder_dist, pricing=pricing,
     competitors=competitors_rebuilt, clients=clients, watchlist=watchlist)

    # ---------- TURNAROUND: launch -> submission deadline window ----------
    import datetime as _dt
    def _days(a,b):
        try: return (_dt.date.fromisoformat(b)-_dt.date.fromisoformat(a)).days
        except: return None
    windows=[]
    for b in bids:
        if b['launch'] and b['submit']:
            d=_days(b['launch'],b['submit'])
            if d is not None and 0<=d<=400: windows.append((d,b))
    wd_bands=[('≤7 days',0,7),('8–14 days',8,14),('15–30 days',15,30),('31–45 days',31,45),('46+ days',46,400)]
    turnaround_bands=[]
    for lbl,lo,hi in wd_bands:
        bb=[b for d,b in windows if lo<=d<=hi]
        aw=[b for b in bb if b['decided']]
        turnaround_bands.append(dict(band=lbl,count=len(bb),awarded=len(aw),won=sum(1 for b in aw if b['eh_won'])))
    dvals=[d for d,b in windows]
    turnaround=dict(bands=turnaround_bands, n=len(windows),
        median=int(st.median(dvals)) if dvals else 0, mean=round(st.mean(dvals),1) if dvals else 0,
        minv=min(dvals) if dvals else 0, maxv=max(dvals) if dvals else 0,
        tight7=sum(1 for d in dvals if d<=7), tight14=sum(1 for d in dvals if d<=14))

    # ---------- FULL BID LIST (readable, for list view) ----------
    SVCN2={'Env. Study Dep.':'Env. Studies / EIA','Env. Service Dep.':'Env. Services','Training Center':'Training'}
    def outcome(b):
        if b['eh_won']: return 'Won'
        if b['decided'] and not b['eh_won']: return 'Lost'
        if b['status']=='Not awarded': return 'Not awarded'
        if b['status']=='Cancelled': return 'Cancelled'
        return 'Pending'
    def substate(b):
        # Order matters: the tracker's own submission columns first, then the offer evidence, then the reasons.
        if b.get('ehsubdate') or b.get('subdate'): return 'date'
        if b.get('substatus')=='Yes': return 'yes'
        no=b.get('substatus')=='No'
        if not no and (b.get('eh_won') is True or b.get('ehsub') or b.get('offer')): return 'yes'
        if re.search(r'reject|رفض', b.get('committee') or '', re.I): return 'rejected'
        if (b.get('status') or '')=='Cancelled': return 'cancelled'
        if no: return 'no'
        if b.get('submit') and b['submit']>=_today.isoformat(): return 'open'
        return 'none' if b.get('subcol') else 'unrecorded'
    import re as _re
    _GOV=_re.compile(r'هيئة|وزارة|أمانة|أمانه|المركز الوطني|مؤسسة عامة|المؤسسة العام|بلدية|جامعة|كلية|حرس|قوات|المديرية|تجمع|مستشف|مدينة الملك|محمية|صندوق البيئة|Authority|Ministry|Nat\. Center|National Center|Municipality|University|College|Military|Forces|Organization|Reserve|GAMI|SWCC|NCVC|NCEC|TVTC|ZATCA|Zakat|Environment Fund', _re.I)   # 1 Nov 2026, Youssef: state-owned companies (SEC, SIRC, NWC, ACWA…) are companies; ministries, authorities, universities, أمانات, هيئات, national centres, public corporations, hospitals and health clusters are government
    def _buyer(name): return 'government' if _GOV.search(str(name or '')) else 'company'
    bidlist=[]
    for b in sorted(bids, key=lambda x:(x['year'], x['sn'])):
        win='EH' if b['eh_won'] else (b['winner'] if b['winner'] else '')
        bidlist.append(dict(year=b['year'], sn=b['sn'], date=b['launch'] or '',
            title=b['title'], client=b['client'], platform=b['platform'],
            deadline=b.get('submit') or None, subdate=(b.get('ehsubdate') or b.get('subdate') or None), sub=substate(b),
            subsrc=b.get('subsrc'), subgap=b.get('subgap'), awarddate=b.get('awarddate'),
            submitted=substate(b) in ('date','yes'),
            deadline_stale=bool(b.get('submit') and (b.get('ehsubdate') or b.get('subdate')) and (b.get('ehsubdate') or b.get('subdate'))>b['submit']),
            sub_conflict=bool(b.get('substatus')=='No' and (b.get('decided') or b.get('eh_won'))),
            value=round(b['value']) if b['value'] else None, nbid=int(b['nbid']) if b['nbid'] else None, per_unit=bool(b.get('per_unit')),
            svc=SVCN2.get(b['svcdept'],''), buyer=_buyer(b['client']), dur=round(b['dur'],1) if b['dur'] else None,
            winner=win, outcome=outcome(b), status=(b['status'] or ''),
            committee=b['committee'], reason=b['comments'], lossreason=(b.get('reason') or None),
            window=_days(b['launch'],b['submit']) if (b['launch'] and b['submit']) else None,
            age_days=_age(b), past_deadline=_days(b['submit'],_today.isoformat()) if (b['submit'] and not b.get('decided') and (b.get('status') or '')!='Cancelled') else None))

    out['turnaround']=turnaround
    out['bidlist']=bidlist

    # ---- the tenders behind each headline number (roadmap X5, 8 Dec 2026). Same expressions as the kpi block above,
    #      so a tile and the list it opens cannot disagree. Keys are '<year>-<sn>', as the All Tenders list uses. ----
    _k=lambda b:'%s-%s'%(b['year'],b['sn'])
    _open=[b for b in bids if not b.get('decided') and (b.get('status') or '')!='Cancelled']
    out['kpi_rows']=dict(
     total=[_k(b) for b in bids],
     with_value=[_k(b) for b in bids if b['value']],
     open=[_k(b) for b in _open],
     awarded=[_k(b) for b in awarded],
     committee=[_k(b) for b in bids if b['committee']],
     with_bidders=[_k(b) for b in bids if b['nbid']])

    # ---------- REFUSED BIDS (why declined) ----------
    def reason_cat(txt):
        t=txt.lower()
        if any(k in t for k in ['مشع','radioactive','ترخيص','license','licence','لم تحصل','تأهيل','qualif','رخصة']): return 'Missing licence / qualification'
        if any(k in t for k in ['brand','tailored','specific brand','مواصفات','علامة تجارية','sepcified','specified']): return 'Out of scope of EH'
        if any(k in t for k in ['دورات','تدريب','training']): return 'Service not offered'
        if any(k in t for k in ['يفتقر','النضج','maturity','الميدانية']): return 'Vendor / partner risk'
        if any(k in t for k in ['نطاق','خارج','تخصص','specialization','scope','لا تتوافق','لا يعد','لا يُعد','عضوية','عامه','توظيف']): return 'Out of scope of EH'
        return 'Other / not specified'
    refused=[]
    for b in bids:
        if 'reject' in b['committee'].lower() and b.get('comments'):
            refused.append(dict(year=b['year'], sn=b['sn'], title=b['title'][:75], client=b['client'][:40], reason=b['comments'], cat=reason_cat(b['comments'])))
    refused.sort(key=lambda x:(x['year'],x['sn']))
    refusal_cats=[{'cat':c,'n':n} for c,n in collections.Counter(r['cat'] for r in refused).most_common()]
    out['refused']=refused
    out['refusal_cats']=refusal_cats

    return out

import build_competitors as _BC
def scope(y=None):
    B=[b for b in _ALLBIDS if y is None or b['year']==y]
    RF={k:v for k,v in _ALLR.items() if y is None or int(k.split('-')[0])==y}
    comp,_wc=_BC.build(B, RF)
    return compute(B, RF, comp, _wc)

OUT=dict(both=scope(), y2025=scope(2025), y2026=scope(2026))
json.dump(OUT, open('bidanalytics2.json','w'), ensure_ascii=False, indent=1)

for sc in ('both','y2025','y2026'):
    o=OUT[sc]
    print(sc, '| KPIs:', {k:o['kpi'][k] for k in ['total','awarded','eh_won','win_rate']},
          '| platforms:', [(p['name'],p['count']) for p in o['platform_mix']],
          '| intensity:', [(d['n'],d['won'],d['awarded']) for d in o['bidder_dist']],
          '| pricing:', o['pricing']['summary']['tenders'],'rows (',o['pricing']['summary']['partial'],'partial )')
