# Component Contract: <Component / Module Name>

- **Module ID:** `<component_id>` | **Owner Lane:** `WP-XX`
- **Bounded Context:** `<context>` | **Stability:** Frozen for Parallel Wave | Evolvable

## 1. Responsibility & Boundaries
- **Single Responsibility:** <Concise statement of what this component owns>
- **Explicitly Excluded:** <Adjacent concerns handled by sibling modules>

## 2. Public Interface (Provided API)
> Sibling modules may import **only** from `<public entrypoint path>`. All other files inside this module are private.

```ts
// Replace with target language (TypeScript / Python / Go / Java)
export interface <ModuleName>Port {
  executeCommand(input: CommandDTO, ctx: RequestContext): Promise<Result<OutputDTO, DomainError>>;
}
```

## 3. Required Outbound Ports (Dependencies)
| Outbound Port / Dependency | Direction | Protocol / Call Style | Timeout & Failure Policy |
| :--- | :--- | :--- | :--- |
| `<RepositoryPort>` | Internal (Inward DIP) | Local DB tx | 2s query timeout |
| `<ExternalPort>` | External (ACL) | HTTPS + Circuit Breaker | 3s timeout, 3 jittered retries |

## 4. Domain Invariants & Preconditions / Postconditions
- **Preconditions:** <Caller guarantees (e.g., authenticated `tenantId`, valid idempotency key)>
- **Postconditions:** <State mutations guaranteed atomically on success; side effects emitted via outbox>

## 5. Error & Event Contracts
- **Typed Errors Returned:** `NotFoundError`, `ConflictError`, `ValidationError`, `AuthorizationError`
- **Events Published:** `<context>.<entity>.<past_tense>.v1` (payload schema + partition key)
- **Events Consumed:** `<upstream.event.v1>` (idempotent handler keyed on `event_id`)

## 6. Verification & Contract Tests
- **Unit Tests:** Pure domain invariant tests using in-memory fakes (<100 ms).
- **Contract Tests:** Schema/interface tests verifying exact DTO serialization and error codes against callers.
