# Save 30-40% on LLM Costs with Semantic Caching — LinkedIn Post

## Post

**Your users are asking the same questions over and over.**

"Summarize this document."
"What does this error mean?"
"How do I do X in Python?"

Every repeated query costs you full token price. Every. Single. Time.

Semantic caching changes this. And for most production workloads, it cuts LLM costs by **30-40%** with zero accuracy tradeoff.

**Simple caching vs. Semantic caching:**

Simple caching: cache exact string matches. Works for identical prompts. Useless for real users who paraphrase.

Semantic caching: cache based on *meaning*. "What's the capital of France?" and "Tell me France's capital city" return the same cached response. No new tokens consumed.

**How Portkey implements semantic caching:**

```python
from portkey_ai import Portkey

client = Portkey(
    api_key=PORTKEY_KEY,
    provider="openai",
    Authorization=OPENAI_KEY,
    cache={"mode": "semantic", "max_age": 86400}  # Cache for 24 hours
)

# First call: hits the model (~$0.002)
response1 = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "What is an AI Gateway?"}]
)

# Semantically similar call: returns cached response (~$0.00001)
response2 = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Explain what AI Gateways do"}]
)
# Same answer. 200x cheaper.
```

**When to use each:**

| Use Case | Cache Mode |
|----------|------------|
| FAQ chatbots | Semantic (save 50-70%) |
| Document Q&A | Semantic (save 30-40%) |
| Code generation | Simple (exact prompts repeat often) |
| Creative writing | No caching (freshness required) |
| Embedding generation | Simple (identical text → identical vector) |

**Real-world impact:**

One customer's FAQ bot handled 80K queries/day. After semantic caching: 56K cache hits, 24K model calls. Monthly cost dropped from $12K to $4.2K.

Same UX for users. 65% cheaper for the team.

This is exactly the kind of infrastructure-level optimization that compounds at scale. Portkey manages **$500K in daily AI spend** — caching is one of our highest-ROI features.

**What's your cache hit rate today?** If you don't have one, that's a $X/month cost reduction waiting to happen.

---
Link (for first comment): portkey.ai/docs/product/ai-gateway/cache

#LLMCaching #CostOptimization #AIInfrastructure #Portkey #SemanticCache #ProductionAI #LLMOps
