# Graph Report - aqareb  (2026-12-20)

## Corpus Check
- 46 files · ~16,048 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: .example 1, (none) 1, .rules 1)

## Summary
- 334 nodes · 750 edges · 15 communities (12 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0cac01ae`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- App.tsx
- community.ts
- package.json
- store.tsx
- watchImage.ts
- watchUtils.ts
- compilerOptions
- ask.mts
- compilerOptions
- compilerOptions
- Store
- عقارب (Aqareb)
- .oxlintrc.json
- tsconfig.json
- claude.d.ts

## God Nodes (most connected - your core abstractions)
1. `useStore()` - 29 edges
2. `react` - 20 edges
3. `compilerOptions` - 18 edges
4. `Brand()` - 16 edges
5. `Routing()` - 15 edges
6. `compilerOptions` - 15 edges
7. `Collection()` - 14 edges
8. `WatchDetail()` - 14 edges
9. `react-router-dom` - 13 edges
10. `Store` - 13 edges

## Surprising Connections (you probably didn't know these)
- `ImportPrompt()` --indirect_call--> `readLegacy()`  [INFERRED]
  src/components/ImportPrompt.tsx → src/lib/localImport.ts
- `Routing()` --calls--> `Layout()`  [EXTRACTED]
  src/App.tsx → src/components/Layout.tsx
- `Routing()` --calls--> `Collection()`  [EXTRACTED]
  src/App.tsx → src/pages/Collection.tsx
- `Routing()` --calls--> `Collector()`  [EXTRACTED]
  src/App.tsx → src/pages/Collector.tsx
- `Routing()` --calls--> `Explore()`  [EXTRACTED]
  src/App.tsx → src/pages/Explore.tsx

## Import Cycles
- None detected.

## Communities (15 total, 3 thin omitted)

### Community 0 - "App.tsx"
Cohesion: 0.08
Nodes (37): react, react-router-dom, App(), Centered(), Routing(), AuthProvider(), explain(), AuthContext (+29 more)

### Community 1 - "community.ts"
Cohesion: 0.11
Nodes (39): CollectorCard(), claimedByOther(), getFlag(), ImportPrompt(), doImport(), skip(), setFlag(), Layout() (+31 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (43): dependencies, firebase@^13.5.1, firebase-admin@^14.7.0, @fontsource/amiri@^5.3.1, @fontsource/cairo@^5.3.1, @fontsource/reem-kufi@^5.3.1, react@^19.3.1, react-dom@^19.3.1 (+35 more)

### Community 3 - "store.tsx"
Cohesion: 0.12
Nodes (31): followDoc(), followHandle(), unfollowHandle(), CLAIM_KEY, LegacyData, PROFILE_KEY, readLegacy(), safeProfile() (+23 more)

### Community 4 - "watchImage.ts"
Cohesion: 0.13
Nodes (21): WatchArt(), Dial, DIALS, Strap, STRAPS, countLabel(), loadImage(), makeShareCard() (+13 more)

### Community 5 - "watchUtils.ts"
Cohesion: 0.26
Nodes (16): Hero(), readPhoto(), due(), DueInfo, dueInfo(), money(), today(), toneClass() (+8 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 7 - "ask.mts"
Cohesion: 0.18
Nodes (14): adminApp(), callGemini(), collectionText(), config, fail(), Image, json(), loadWatches() (+6 more)

### Community 8 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 9 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleResolution, noEmit, skipLibCheck (+5 more)

### Community 11 - "عقارب (Aqareb)"
Cohesion: 0.29
Nodes (6): إعداد Firebase, التشغيل, المجتمع (المرحلة 4), المرحلة 5: تبويب «شو ألبس؟» (ذكاء اصطناعي), الهيكل, عقارب (Aqareb)

### Community 12 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

## Knowledge Gaps
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.tsx` to `community.ts`, `package.json`, `store.tsx`, `watchImage.ts`, `watchUtils.ts`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07597402597402597 - nodes in this community are weakly interconnected._
- **Why does `firebase-admin` connect `package.json` to `ask.mts`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `community.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10545790934320073 - nodes in this community are weakly interconnected._
- **Why does `react-router-dom` connect `App.tsx` to `community.ts`, `package.json`, `store.tsx`, `watchImage.ts`, `watchUtils.ts`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06161616161616162 - nodes in this community are weakly interconnected._
- **Should `store.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12375533428165007 - nodes in this community are weakly interconnected._