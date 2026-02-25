# Production AI Reliability: Retries, Timeouts & Circuit Breakers — LinkedIn Post

## Post

Most AI teams deploy LLM features like this:

```python
response = openai.chat.completions.create(...)
```

And hope for the best.

No retries. No timeouts. No circuit breakers. No fallbacks.

Then an OpenAI incident happens — and their entire product breaks.

Here's what production-ready AI reliability actually looks like.

**The three layers of LLM resilience:**

🔁 **Layer 1: Automatic Retries**
Transient errors (network blips, brief rate limits) are common. Retry logic handles them silently. Portkey retries failed requests with exponential backoff before your app ever sees an error.

⏱️ **Layer 2: Request Timeouts**
A stuck API call can block your entire request pipeline. Always set timeouts — 10 seconds for fast models, 30 seconds for complex reasoning tasks. Portkey enforces these at the gateway level.

🔄 **Layer 3: Fallbacks**
When a provider has a real outage, retries won't help. You need to route to a different provider. Portkey's fallback config switches from OpenAI to Anthropic in under 1ms — transparently.

**The production config pattern:**
```python
config = {
    "strategy": {"mode": "fallback"},
    "targets": [
        {"provider": "openai", "retry": {"attempts": 3, "on_status_codes": [429, 500, 503]}},
        {"provider": "anthropic", "retry": {"attempts": 2}}
    ]
}
```

This pattern handles:
- Transient OpenAI errors → retry up to 3x
- Sustained OpenAI outage → switch to Anthropic
- Anthropic unstable → retry 2x

Five chances to succeed before any error reaches your users.

**Why this matters at scale:**

Portkey processes **125M daily requests** for 24,000+ organizations. The teams with the best uptime aren't special — they just have robust retry and fallback configs.

Reliability isn't luck. It's infrastructure.

What's your current retry strategy for LLM requests? Are you handling transient vs. sustained failures differently?

---
Link (for first comment): portkey.ai/docs/product/ai-gateway/retries

## Carousel Slides
Slide 1: "3 Layers of LLM Reliability"
Slide 2: Layer 1 — Retries (code example)
Slide 3: Layer 2 — Timeouts (config example)
Slide 4: Layer 3 — Fallbacks (config + flow diagram)
Slide 5: "Production Config" (full code snippet)
Slide 6: "Portkey: 125M req/day, 99.99% effective uptime"

#AI #LLM #ProductionAI #AIInfrastructure #Reliability #Portkey #LLMOps
