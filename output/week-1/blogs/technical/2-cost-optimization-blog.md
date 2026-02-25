# How We Saved Customers Millions: Cost Optimization After Our $15M Series A

## TL;DR

After Portkey raised a $15M Series A and crossed $500K in daily AI spend managed across 24,000+ organizations, our data revealed that most teams overspend on LLMs by 40-65% — not because they use AI too much, but because they lack infrastructure-level cost controls. This post breaks down the five primary cost leaks and the architectural patterns that fix them.

---

## The Real Cost Curve of Production AI

When you start with LLMs, costs are easy to reason about:

```
Monthly cost = (tokens in + tokens out) × price per token × request volume
```

But this math breaks down in production for three reasons:

1. **Volume is non-linear** — AI features drive more engagement, which drives more AI calls
2. **Token usage is hard to predict** — users find creative ways to trigger long completions
3. **No cost attribution** — without tagging, you can't see *what* or *who* is expensive

We manage **$500K in daily AI spend** across our customer base. Here's what we've learned.

---

## The Five Primary Cost Leaks

### Leak 1: No Per-Request Attribution

The most common issue: teams see their total monthly bill but have zero visibility into what's driving it.

**Fix: Metadata tagging on every request**

```python
client = Portkey(
    api_key=PORTKEY_API_KEY,
    provider="openai",
    Authorization=OPENAI_API_KEY,
    metadata={
        "_user": user_id,           # Per-user cost in dashboard
        "feature": "code-review",   # Which feature is expensive?
        "team": "engineering",      # Chargeback to teams
        "tier": "enterprise"        # Is premium tier paying off?
    }
)
```

After tagging, Portkey's analytics dashboard shows per-user, per-feature, per-team cost breakdowns automatically. Most teams discover that 20% of users or features drive 70%+ of their AI spend.

### Leak 2: Repeated Queries Hitting the Model

LLM APIs are stateless — they don't cache anything. If 1,000 users ask "What is an AI Gateway?", you pay for 1,000 model calls.

**Fix: Semantic caching**

```python
client = Portkey(
    api_key=PORTKEY_API_KEY,
    provider="openai",
    Authorization=OPENAI_API_KEY,
    cache={"mode": "semantic", "max_age": 86400}  # Cache for 24 hours
)
```

Semantic caching matches queries by meaning, not exact text. "What does an AI Gateway do?" and "Explain AI Gateways" return the same cached response.

**Typical results:**
- FAQ chatbots: 50-70% cache hit rate → 50-70% cost reduction
- Document Q&A: 30-40% cache hit rate
- Customer support: 40-60% cache hit rate

### Leak 3: Premium Models for Simple Tasks

GPT-4o and Claude Opus are powerful — and expensive. But your "categorize this support ticket" prompt doesn't need frontier model capabilities.

**Fix: Model routing by task complexity**

```python
def get_client_for_task(task_type: str) -> Portkey:
    if task_type == "classification":
        # GPT-4o-mini: $0.00015/1K input tokens
        return Portkey(provider="openai", Authorization=OPENAI_KEY,
                      override_params={"model": "gpt-4o-mini"})
    elif task_type == "code_generation":
        # GPT-4o: $0.005/1K input tokens — worth it for complex tasks
        return Portkey(provider="openai", Authorization=OPENAI_KEY,
                      override_params={"model": "gpt-4o"})
    else:
        # Claude Haiku: cheap and fast for simple tasks
        return Portkey(provider="anthropic", Authorization=ANTHROPIC_KEY,
                      override_params={"model": "claude-haiku-4-5"})
```

Cost ratio between frontier models and mini models: **20-40x**. Routing simple tasks to mini models can cut overall costs by 40-60% without users noticing.

### Leak 4: No Budget Caps (Surprise Bills)

Without enforced limits, a bug or unexpected usage spike can generate a $10K bill overnight. Budget caps prevent this.

**Fix: Per-entity budget enforcement**

Configure in Portkey dashboard: set maximum daily/monthly spend per user, team, or project. When the cap is hit, Portkey blocks requests and returns a structured error — no surprise bills.

### Leak 5: Missing Token Optimization

Long system prompts that are identical across every request account for significant redundant token costs.

**Fix: Portkey virtual keys with cached system prompts**

Prompt templates stored in Portkey's Prompt Studio are tokenized once and referenced by ID — not sent in full on every request.

---

## Benchmarks: Before and After Portkey Cost Controls

| Workload Type | Without Portkey | With Portkey | Reduction |
|---------------|----------------|--------------|-----------|
| FAQ Chatbot | $12,000/mo | $4,200/mo | 65% |
| Code Review Tool | $8,500/mo | $5,100/mo | 40% |
| Document Q&A | $22,000/mo | $13,200/mo | 40% |
| Agent Workflows | $45,000/mo | $27,000/mo | 40% |

These numbers are from real Portkey customers post-$15M Series A, where our cost analytics matured significantly.

---

## The $15M Investment in Cost Infrastructure

After our Series A, we invested heavily in:

1. **Real-time cost streaming** — costs visible within seconds of a request, not end-of-month
2. **Granular budget management** — caps at user, team, project, and gateway levels
3. **Anomaly detection** — alerts when a user or feature suddenly 10x's their usage
4. **Provider cost comparison** — see exactly what the same request costs on OpenAI vs Anthropic vs Google

We recognized as a **2025 Gartner® Cool Vendor™** partly for this unified cost control plane — the first AI gateway to offer infrastructure-level cost management at the request granularity.

---

## Conclusion

The most expensive thing you can do in production AI is deploy without measurement. The second most expensive is tracking costs after the fact instead of controlling them in real time.

The teams managing AI at scale — across 125M daily requests — have made cost infrastructure a first-class concern, not an afterthought.

## Resources

- [Cost Analytics Docs](https://portkey.ai/docs/product/observability/analytics)
- [Caching Docs](https://portkey.ai/docs/product/ai-gateway/cache)
- [Budget Caps](https://portkey.ai/docs/product/ai-gateway/virtual-keys)
- [GitHub](https://github.com/Portkey-AI/gateway)
