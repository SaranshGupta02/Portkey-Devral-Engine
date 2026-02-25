# Portkey AI Gateway: Your First API Call — Tweet Thread

## Thread

**Tweet 1 (Hook):**
I set up an AI Gateway for production in 2 minutes.

Not 2 hours. Not 2 days. 2 minutes.

Here's the exact code: ↓

**Tweet 2:**
The problem with going direct to OpenAI in production:
❌ No fallbacks (down → you're down)
❌ No cost visibility
❌ No guardrails
❌ Provider lock-in

The fix? An AI Gateway. And with Portkey, it's a 2-line change.

**Tweet 3:**
```python
# Before (direct OpenAI)
from openai import OpenAI
client = OpenAI(api_key=OPENAI_KEY)

# After (Portkey Gateway — same interface!)
from portkey_ai import Portkey
client = Portkey(
    api_key=PORTKEY_KEY,
    provider="openai",
    Authorization=OPENAI_KEY
)
# Every other line of code stays identical ✅
```

**Tweet 4:**
```python
# Switch provider? Change ONE line.
# OpenAI → Anthropic Claude → Google Gemini
# Zero application code changes.

client = Portkey(
    api_key=PORTKEY_KEY,
    provider="anthropic",  # ← Only this changes
    Authorization=ANTHROPIC_KEY
)
```

**Tweet 5:**
What you get for free once on Portkey:

✅ Auto-fallbacks (OpenAI down → Anthropic takes over)
✅ Request logs + cost per call
✅ Semantic caching (save 40%+ on repeated queries)
✅ Rate limit protection
✅ 250+ models, zero extra integrations

**Tweet 6:**
Portkey is now used by 24,000+ organizations, processing 125M daily requests across 500B+ tokens.

It's not a toy. It's production infrastructure for AI teams.

And it starts working in 2 minutes.

**Tweet 7 (CTA):**
Full getting started guide → portkey.ai/docs

@PortkeyAI

---
## Code Snippets to Screenshot
```python
from portkey_ai import Portkey
client = Portkey(api_key=PORTKEY_KEY, provider="openai", Authorization=OPENAI_KEY)
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Hello, Portkey!"}]
)
print(response.choices[0].message.content)
```

## Hashtags
#AIGateway #LLM #Python #Portkey #OpenAI #ProductionAI #LLMOps
