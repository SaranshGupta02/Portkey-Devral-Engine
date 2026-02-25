# Getting Started with Portkey AI Gateway — LinkedIn Post

## Post

**The 2-line change that gives your AI app production superpowers.**

Most developers integrate their first LLM like this:

```python
from openai import OpenAI
client = OpenAI(api_key="sk-...")
```

And they stay there — even in production. No fallbacks. No observability. No cost controls.

Here's what switching to Portkey actually looks like — and what you get for free:

```python
from portkey_ai import Portkey
client = Portkey(
    api_key=PORTKEY_KEY,
    provider="openai",
    Authorization=OPENAI_KEY
)
# Every other line in your codebase stays identical
```

**That's the full migration. Two lines.**

But the capabilities you gain are not small:

🔄 **Automatic fallbacks** — If OpenAI goes down, Portkey routes to Anthropic or Google in under 1ms. Your users never notice.

📊 **Full observability** — Every request logged: prompt, response, latency, cost, model, tokens. Filter by user, team, or feature from day one.

⚡ **Semantic caching** — Near-identical prompts return cached responses. Most teams see 30-40% cost reduction immediately.

🛡️ **Guardrails** — Block prompt injection, redact PII, enforce content policies. 50+ pre-built rules via Javelin AI Security.

🔀 **250+ models** — Switch from GPT-4o to Claude Sonnet to Gemini Flash with zero code changes.

**This is not a toy. This is infrastructure.**

Portkey processes **125M daily requests** for **24,000+ organizations** — from startups to enterprises trusted by 300+ top U.S. universities (Internet2 NET+ Official AI Gateway).

We raised a **$15M Series A** and were recognized as a **2025 Gartner® Cool Vendor™** in LLM Observability.

Getting started takes 2 minutes and is free forever for up to 10K requests.

What's stopping your team from adding an AI Gateway layer today?

---
Link (for first comment): portkey.ai/docs

#AI #LLM #AIGateway #Portkey #DeveloperExperience #ProductionAI #OpenAI #Anthropic #LLMOps
