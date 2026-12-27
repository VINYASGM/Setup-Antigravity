---
type: community
cohesion: 0.19
members: 20
---

# Community 30

**Cohesion:** 0.19 - loosely connected
**Members:** 20 nodes

## Members
- [[DedupeCheckInput]] - code - backend/src/modules/leads/dedupeService.ts
- [[EncryptionKeyring]] - code - backend/src/lib/crypto.ts
- [[IngestLeadInput]] - code - backend/src/modules/leads/webhookRoutes.ts
- [[KeyMaterial]] - code - backend/src/lib/crypto.ts
- [[LeadRoutesOptions]] - code - backend/src/modules/leads/routes.ts
- [[LeadWebhookRoutesOptions]] - code - backend/src/modules/leads/webhookRoutes.ts
- [[SeedDatasetInput]] - code - backend/src/db/seed.ts
- [[WalkinAck]] - code - backend/src/modules/walkin/walkinService.ts
- [[WalkinRoutesOptions]] - code - backend/src/modules/walkin/routes.ts
- [[WalkinSubmission]] - code - backend/src/modules/walkin/walkinService.ts
- [[ingestLead()]] - code - backend/src/modules/leads/webhookRoutes.ts
- [[maskPhone()]] - code - backend/src/lib/masking.ts
- [[processWalkinBatch()]] - code - backend/src/modules/walkin/walkinService.ts
- [[recordWalkinNonOracle()]] - code - backend/src/modules/walkin/walkinService.ts
- [[walkinroutes.ts]] - code - backend/src/modules/walkin/routes.ts
- [[walkinschemas.ts]] - code - backend/src/modules/walkin/schemas.ts
- [[walkinBatchSchema]] - code - backend/src/modules/walkin/schemas.ts
- [[walkinIntakeSchema]] - code - backend/src/modules/walkin/schemas.ts
- [[walkinRoutes()]] - code - backend/src/modules/walkin/routes.ts
- [[walkinService.ts]] - code - backend/src/modules/walkin/walkinService.ts

## Live Query (requires Dataview plugin)

```dataview
TABLE source_file, type FROM #community/Community_30
SORT file.name ASC
```

## Connections to other communities
- 15 edges to [[_COMMUNITY_Community 20]]
- 12 edges to [[_COMMUNITY_Community 8]]
- 8 edges to [[_COMMUNITY_Community 23]]
- 6 edges to [[_COMMUNITY_Community 12]]
- 3 edges to [[_COMMUNITY_Community 3]]
- 2 edges to [[_COMMUNITY_Community 16]]
- 1 edge to [[_COMMUNITY_Community 25]]
- 1 edge to [[_COMMUNITY_Community 2]]

## Top bridge nodes
- [[walkinService.ts]] - degree 16, connects to 6 communities
- [[EncryptionKeyring]] - degree 16, connects to 4 communities
- [[KeyMaterial]] - degree 15, connects to 4 communities
- [[ingestLead()]] - degree 11, connects to 3 communities
- [[walkinroutes.ts]] - degree 12, connects to 2 communities