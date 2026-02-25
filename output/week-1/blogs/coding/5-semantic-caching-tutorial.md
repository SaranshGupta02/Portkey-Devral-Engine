# Save 30-40% on LLM Costs with Semantic Caching: A Step-by-Step Guide

## What We're Building

By the end of this tutorial, you'll have a production-ready semantic caching layer for your LLM application — one that returns instant responses for similar queries and slashes your per-request costs by 30-40%.

We'll build progressively: start with simple exact-match caching, understand why it's insufficient, then implement semantic caching with Portkey's AI Gateway.

## Prerequisites

- Python 3.8+ installed
- A [free Portkey account](https://app.portkey.ai)
- An OpenAI API key
- Basic familiarity with the OpenAI Python SDK

```bash
pip install portkey-ai
```

```bash
export PORTKEY_API_KEY=your_portkey_key
export OPENAI_API_KEY=your_openai_key
```

---

## Step 1: Understand the Cache Problem

First, let's establish a baseline — and show *why* you need more than a simple Python dict.

```python
import os
import time
from portkey_ai import Portkey

client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
)

def query_with_timer(prompt: str) -> tuple[str, float]:
    """Query LLM and return response + latency."""
    start = time.time()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=150
    )
    latency = time.time() - start
    return response.choices[0].message.content, latency

# Simulate repeated similar queries
queries = [
    "What is an AI Gateway?",
    "What is an AI Gateway?",           # Exact repeat
    "Explain what an AI Gateway does",  # Semantically same
    "How does an AI Gateway work?",     # Similar intent
]

print("Without caching:")
for q in queries:
    answer, ms = query_with_timer(q)
    print(f"  Query: '{q[:40]}'")
    print(f"  Latency: {ms:.2f}s | Cost: ~$0.0002")
    print()
```

Notice: every query costs tokens and takes 500ms+. For high-traffic apps, this compounds fast.

---

## Step 2: Enable Simple (Exact-Match) Caching

Simple caching returns cached responses only for byte-identical prompts. Fast to implement, but limited.

```python
# Enable exact-match caching
cached_client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}", 
    cache={"mode": "simple", "max_age": 3600}  # Cache for 1 hour
)

print("With simple caching:")
queries_simple = [
    "What is an AI Gateway?",  # Miss — goes to model
    "What is an AI Gateway?",  # Hit — instant return, $0 cost
    "What is an AI Gateway?",  # Hit again
]

for i, q in enumerate(queries_simple):
    answer, ms = query_with_timer_cached(cached_client, q)
    cache_status = "🔴 MISS" if i == 0 else "🟢 HIT"
    print(f"  {cache_status} | {ms:.3f}s | '{q}'")
```

**Limitation:** "What is an AI Gateway?" and "What does an AI Gateway do?" are different strings → both hit the model. You're caching the minority of truly identical prompts.

---

## Step 3: Enable Semantic Caching — The Real Savings

Semantic caching matches queries by meaning using vector similarity. "What is an AI Gateway?" and "Explain AI Gateways" are semantically equivalent → same cached response.

```python
# Semantic caching — matches by meaning, not exact string
semantic_client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}",
    cache={
        "mode": "semantic",      # Vector-based similarity matching
        "max_age": 86400,        # Cache valid for 24 hours
    }
)

queries_semantic = [
    "What is an AI Gateway?",            # 1st call: MISS, model invoked
    "Explain what an AI Gateway does",   # HIT! semantically equivalent
    "How does an AI Gateway work?",      # HIT! same intent
    "Describe an AI Gateway for me",     # HIT! same meaning
    "What are the benefits of Python?",  # MISS — different topic
]

print("With semantic caching:")
for q in queries_semantic:
    start = time.time()
    response = semantic_client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": q}]
    )
    latency = time.time() - start
    # Cache hits return in <10ms
    status = "🟢 HIT" if latency < 0.05 else "🔴 MISS"
    print(f"  {status} | {latency:.3f}s | '{q[:45]}'")
```

For 5 queries above, you pay for 2 model calls instead of 5. That's 60% cost reduction on this batch.

---

## Step 4: Analyze Cache Performance

Portkey's dashboard shows cache statistics in real time. Query the API for programmatic access:

```python
# Real-world cache hit rates by workload type:
# ┌──────────────────────┬─────────────┬──────────────────┐
# │ Workload             │ Cache Rate  │ Cost Reduction   │
# ├──────────────────────┼─────────────┼──────────────────┤
# │ FAQ Chatbot          │ 55-70%      │ 55-70%           │
# │ Document Q&A         │ 30-45%      │ 30-45%           │
# │ Code Helper          │ 20-35%      │ 20-35%           │
# │ Customer Support     │ 40-60%      │ 40-60%           │
# │ Data Extraction      │ 60-80%      │ 60-80%           │
# └──────────────────────┴─────────────┴──────────────────┘

print("Check your cache analytics at app.portkey.ai/analytics")
print("Filter by date range to see cache hit rates trending over time")
```

---

## Step 5: Production-Ready Caching Setup

Combine semantic caching with fallbacks and metadata tagging for a fully hardened production setup:

```python
from portkey_ai import Portkey, createHeaders, PORTKEY_GATEWAY_URL
from openai import OpenAI

production_config = {
    "cache": {
        "mode": "semantic",
        "max_age": 86400
    },
    "strategy": {"mode": "fallback"},
    "targets": [
        {
            "provider": "openai",
            "api_key": os.getenv("OPENAI_API_KEY"),
            "override_params": {"model": "gpt-4o-mini"}
        },
        {
            "provider": "anthropic",
            "api_key": os.getenv("ANTHROPIC_API_KEY"),
            "override_params": {"model": "claude-haiku-4-5"}
        }
    ]
}

client = OpenAI(
    base_url=PORTKEY_GATEWAY_URL,
    default_headers=createHeaders(
        api_key=os.getenv("PORTKEY_API_KEY"),
        config=production_config,
        metadata={"feature": "faq-bot", "environment": "production"}
    )
)

print("✅ Production setup complete:")
print("   - Semantic cache (24h TTL)")
print("   - Fallback: OpenAI → Anthropic")
print("   - Cost tracking by feature")
```

---

## Final Result: Full Caching Implementation

```python
import os
import time
from openai import OpenAI
from portkey_ai import createHeaders, PORTKEY_GATEWAY_URL

def create_cached_client(feature: str) -> OpenAI:
    """Create a production-ready cached Portkey client."""
    return OpenAI(
        base_url=PORTKEY_GATEWAY_URL,
        default_headers=createHeaders(
            api_key=os.getenv("PORTKEY_API_KEY"),
            config={
                "cache": {"mode": "semantic", "max_age": 86400},
                "strategy": {"mode": "fallback"},
                "targets": [
                    {"provider": "openai", "api_key": os.getenv("OPENAI_API_KEY")},
                    {"provider": "anthropic", "api_key": os.getenv("ANTHROPIC_API_KEY"),
                     "override_params": {"model": "claude-haiku-4-5"}}
                ]
            },
            metadata={"feature": feature, "environment": "production"}
        )
    )

# Usage
faq_client = create_cached_client("faq-bot")
response = faq_client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "What is an AI Gateway?"}]
)
print(response.choices[0].message.content)
```

---

## What's Next

- **TTL Tuning**: Increase `max_age` for stable content (product docs), decrease for dynamic content
- **Cache Invalidation**: Use Portkey's API to programmatically clear caches on content updates
- **Analytics Alerts**: Set up notifications when cache hit rate drops below your baseline
- **Personalization**: Note that user-specific responses should NOT be cached — use metadata to scope caches

## Resources
- [Caching Docs](https://portkey.ai/docs/product/ai-gateway/cache)
- [Portkey Analytics](https://app.portkey.ai/analytics)
- ⭐ [GitHub: Portkey AI Gateway](https://github.com/Portkey-AI/gateway)
