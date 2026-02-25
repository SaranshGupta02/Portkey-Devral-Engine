# Claude Sonnet 4.6 is Here — Tweet Thread

## Thread

**Tweet 1 (Hook):**
Claude Sonnet 4.6 just dropped and it's the best Sonnet yet 🔥

You can switch to it through Portkey in literally 30 seconds — no code changes, no new SDKs, no API migration.

Here's how ↓

**Tweet 2:**
The old way of adding a new model:
- Update provider SDK
- Handle different API format
- Rewrite error handling
- Test everything

The Portkey way:
- Change one parameter
- Done ✅

**Tweet 3:**
```python
from portkey_ai import Portkey

# Before: GPT-4o
client = Portkey(provider="openai", Authorization=OPENAI_KEY)

# After: Claude Sonnet 4.6 — change ONE line 🎯
client = Portkey(provider="anthropic", Authorization=ANTHROPIC_KEY)

response = client.chat.completions.create(
    model="claude-sonnet-4-6",  # That's it!
    messages=[{"role": "user", "content": "Hello!"}]
)
```

**Tweet 4:**
What makes this even better:

With Portkey, you can A/B test Claude Sonnet 4.6 vs GPT-4o automatically — route 50% to each, compare outputs, cost, and latency in one dashboard.

No extra code. Just a config.

**Tweet 5:**
```python
# A/B test new Sonnet vs GPT-4o — one config
config = {
    "strategy": {"mode": "loadbalance"},
    "targets": [
        {"provider": "anthropic", "model": "claude-sonnet-4-6", "weight": 5},
        {"provider": "openai",    "model": "gpt-4o",            "weight": 5}
    ]
}
```

**Tweet 6:**
And if Claude Sonnet 4.6 has an outage during launch week?

Portkey automatically falls back to GPT-4o. Sub-1ms switch. Your users never notice.

That's 99.99% uptime for your AI app — shipped in a config, not a deployment.

**Tweet 7 (CTA):**
Try Claude Sonnet 4.6 through Portkey → portkey.ai/docs

250+ models, one gateway, zero infrastructure.

@PortkeyAI @AnthropicAI

---
## Hashtags
#ClaudeSonnet #AnthropicAI #AIGateway #LLM #Portkey #AIInfrastructure
