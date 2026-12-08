# Change table — Compare two competitors moved below Most frequent competitors

Generated 2026-12-08 14:46 · 2 edits · 0 failures

| # | File | Kind | Category | Note | Occurrences | OK |
|---|---|---|---|---|---|---|
| 1 | app | exact | compare-position | Competitors: "Compare two competitors" no longer opens the tab | 1 | ✓ |
| 2 | app | exact | compare-position | Competitors: "Compare two competitors" sits after "Most frequent competitors" and before the scorecard | 1 | ✓ |

## Edit detail

### 1. app — Competitors: "Compare two competitors" no longer opens the tab

**Old**
```
 ${cmpCard()}
 <div class="card"><h3>${t('Most frequent competitors (shared tenders with EH)'
```
**New**
```
 <div class="card"><h3>${t('Most frequent competitors (shared tenders with EH)'
```

### 2. app — Competitors: "Compare two competitors" sits after "Most frequent competitors" and before the scorecard

**Old**
```
 <div class="card"><h3>${t('Competitor scorecard — head-to-head vs EH'
```
**New**
```
 ${cmpCard()}
 <div class="card"><h3>${t('Competitor scorecard — head-to-head vs EH'
```
