# Never Let Your AI App Go Down: Automatic Fallbacks with Portkey

## TL;DR

LLM providers go down. Without a fallback strategy, your AI app goes down with them. Portkey's AI Gateway implements automatic fallback routing at the infrastructure layer — switching providers in under 1ms when failures are detected, before your application logic even processes the error. This post covers the architecture, implementation patterns, and production best practices for building a fault-tolerant AI system.

---

## The Problem: Single-Provider Dependency

Most AI applications look like this:

```
Your App → OpenAI API
```

Simple. Fast to build. And completely fragile.

OpenAI's status page shows an average of 3-5 incident reports per month — ranging from minutes to hours. During the ChatGPT consumer surge in late 2023, the API was degraded for 6+ hours. Each of those 6 hours was a 6-hour outage for every application that depended directly on the OpenAI API.

The business cost is real:
- Lost user sessions and revenue
- Support ticket spikes
- Eroded user trust
- SLA breaches for enterprise customers

The standard mitigation is a try/except block:

```python
try:
    response = openai.chat.completions.create(...)
except openai.APIConnectionError:
    # What do you put here?
    pass
```

But what goes in that except block? Most teams either ignore it (crash the request), return a generic error message, or implement a manual retry loop — which only helps for transient network errors, not provider outages.

---

## The Architecture: Gateway-Level Fallback

The production solution is to abstract provider communication behind a Gateway layer:

```
Your App → AI Gateway (Portkey) → OpenAI (primary)
                                ↘ Anthropic (fallback)
                                ↘ Google Gemini (tertiary)
```

The gateway makes provider-switching decisions at the infrastructure level, with no round-trip to your application. When OpenAI returns a 500, 503, or sustained 429, the gateway routes to the next configured provider — transparently.

**Why this is faster than application-level retry:**

1. Gateway is co-located with cloud providers (low network latency)
2. No object serialization/deserialization round-trip to your app
3. Provider health state is tracked across all customers (crowd-sourced detection)
4. Sub-millisecond routing decision with no application code path

---

## Implementation: Three Fallback Patterns

### Pattern 1: Basic Provider Fallback

```python
from portkey_ai import createHeaders, PORTKEY_GATEWAY_URL
from openai import OpenAI
import os

fallback_config = {
    "strategy": {"mode": "fallback"},
    "targets": [
        {
            "provider": "openai",
            "api_key": os.getenv("OPENAI_API_KEY"),
            "override_params": {"model": "gpt-4o"}
        },
        {
            "provider": "anthropic",
            "api_key": os.getenv("ANTHROPIC_API_KEY"),
            "override_params": {"model": "claude-sonnet-4-5"}
        }
    ]
}

client = OpenAI(
    base_url=PORTKEY_GATEWAY_URL,
    default_headers=createHeaders(
        api_key=os.getenv("PORTKEY_API_KEY"),
        config=fallback_config
    )
)

# Your application code is identical — fallback is invisible
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Hello!"}]
)
```

The `strategy.mode: "fallback"` tells Portkey to try targets in order. The first target to succeed wins. If OpenAI returns a success response, Anthropic is never called. If OpenAI fails, Anthropic is tried automatically.

### Pattern 2: Retry Before Fallback

```python
production_config = {
    "strategy": {"mode": "fallback"},
    "targets": [
        {
            "provider": "openai",
            "api_key": os.getenv("OPENAI_API_KEY"),
            "override_params": {"model": "gpt-4o"},
            "retry": {
                "attempts": 3,
                "on_status_codes": [429, 500, 502, 503, 504]
            }
        },
        {
            "provider": "anthropic",
            "api_key": os.getenv("ANTHROPIC_API_KEY"),
            "override_params": {"model": "claude-sonnet-4-5"},
            "retry": {"attempts": 2}
        }
    ]
}
```

The retry-then-fallback pattern is ideal for production:
- Transient errors (brief network hiccup): handled by retry on same provider
- Sustained errors (real outage): handled by fallback to new provider
- Both layers together: 5 total attempts before any error reaches users

### Pattern 3: Model-Level Fallback (Cost Optimization)

```python
cost_config = {
    "strategy": {"mode": "fallback"},
    "targets": [
        {"provider": "openai", "override_params": {"model": "gpt-4o"}},
        {"provider": "openai", "override_params": {"model": "gpt-4o-mini"}}
    ]
}
# Falls back to the cheaper model if the expensive one is overloaded
```

---

## Benchmarks: Fallback Overhead

| Scenario | Direct API (no gateway) | Portkey Gateway |
|----------|------------------------|-----------------|
| Success path | ~800ms avg | +2ms overhead |
| Fallback to secondary | Crash | +5ms for routing decision |
| Retry on transient error | Unhandled | +retry interval |

The gateway overhead is 2-5ms — negligible for most LLM use cases where model inference takes 500ms-5000ms.

---

## Best Practices

1. **Configure on Portkey dashboard, not in code** — Store configs at `app.portkey.ai/configs`. Reference by config ID in code. Change fallback logic without deploying.

2. **Set aggressive timeouts** — Your primary provider may hang, not fail. Set timeout: 10s for chat, 30s for complex prompts.

3. **Monitor fallback rates** — High fallback rates are a signal your primary provider is struggling. Portkey logs which provider handled each request.

4. **Test your fallbacks** — Periodically simulate failures in staging to verify the fallback path works end-to-end.

5. **Use `on_status_codes` explicitly** — Don't retry on 400 (bad request) or 401 (auth failure) — those won't self-heal.

---

## Conclusion

Fallbacks aren't a nice-to-have for production AI. They're table stakes.

The teams that maintain 99.99% effective uptime across 125M daily requests don't have better luck with provider reliability — they have better infrastructure. Portkey's gateway handles provider failures so your application doesn't have to.

## Resources

- [Fallbacks Documentation](https://portkey.ai/docs/product/ai-gateway/fallbacks)
- [Config Builder](https://app.portkey.ai/configs)
- [GitHub](https://github.com/Portkey-AI/gateway)
