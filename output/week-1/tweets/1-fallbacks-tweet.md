# Never Let Your AI App Go Down: Automatic Fallbacks — Tweet Thread

## Thread

**Tweet 1 (Hook):**
OpenAI goes down 3-5x per month.

If your AI app has no fallback, that means 3-5 outages per month for your users.

Here's how to fix it with 10 lines of code ↓

**Tweet 2:**
The naive solution: try/except around every OpenAI call.

The production solution: an AI Gateway that routes around failures automatically — in under 1ms, before your app even notices.

**Tweet 3:**
```python
from portkey_ai import createHeaders, PORTKEY_GATEWAY_URL
from openai import OpenAI

fallback_config = {
    "strategy": {"mode": "fallback"},
    "targets": [
        {"provider": "openai", "model": "gpt-4o"},
        {"provider": "anthropic", "model": "claude-sonnet-4-5"}  # Auto-activated
    ]
}
```

**Tweet 4:**
```python
client = OpenAI(
    base_url=PORTKEY_GATEWAY_URL,
    default_headers=createHeaders(
        api_key=PORTKEY_KEY,
        config=fallback_config
    )
)
# Now your app NEVER goes down due to provider failure ✅
```

**Tweet 5:**
What triggers a fallback?
- Provider 5xx errors
- Rate limit exhaustion (429)
- Request timeout
- Auth failures

What doesn't trigger it?
- Your application logic errors (4xx)

Smart routing. Zero false positives.

**Tweet 6:**
Add retries before fallback for maximum resilience:

```python
"targets": [
    {"provider": "openai",    "retry": {"attempts": 3}},  # Retry 3x first
    {"provider": "anthropic", "retry": {"attempts": 2}}   # Then try Anthropic
]
```

3 retries × 2 providers = 5 chances before any error reaches your user.

**Tweet 7 (CTA):**
This is how teams at Portkey ensure 99.99% uptime across 125M daily requests.

Full docs → portkey.ai/docs/product/ai-gateway/fallbacks

@PortkeyAI @OpenAI @AnthropicAI

---
## Hashtags
#AIGateway #LLM #Reliability #Portkey #Python #ProductionAI #Uptime
