# 2025 Gartner Cool Vendor in LLM Observability — Tweet Thread

## Thread

**Tweet 1 (Hook):**
Portkey was just named a 2025 Gartner® Cool Vendor™ in LLM Observability.

Here's what that recognition is actually based on — and why it matters for your production AI stack ↓

**Tweet 2:**
The problem Gartner validated:

Running LLMs without observability is like running a database with no query logs.

You can't debug. You can't optimize. You can't prove compliance.

Portkey solves this across every provider, every model, every request.

**Tweet 3:**
```python
# Tag every request — instantly filterable in dashboard
client = Portkey(
    api_key=PORTKEY_KEY, provider="openai",
    metadata={
        "_user": "user_42",
        "feature": "code-review",
        "team": "engineering"
    }
)
# Real-time logs: latency, cost, tokens, model, full trace
```

**Tweet 4:**
What you can see in the Portkey dashboard:

📊 Cost per user, team, feature
🔍 Full prompt + response logs
⏱️ P50/P95/P99 latency
🔗 Complete agent traces (multi-step)
📈 Token usage trends
🌐 Provider reliability metrics

All in one place. All providers. Zero extra infra.

**Tweet 5:**
The thing Gartner specifically called out:

Structured tool-call visibility for agentic workflows.

When your agent calls `search()` → `analyze()` → `summarize()`, Portkey traces every hop — not just the final output.

This is the "unknown unknown" problem solved.

**Tweet 6:**
Quick numbers:
- 500B+ tokens processed through Portkey
- 125M daily requests tracked
- 24,000+ organizations rely on this observability

Scale validates the approach.

**Tweet 7 (CTA):**
Building production AI without observability is flying blind.

Try Portkey free → portkey.ai/docs/product/observability

@PortkeyAI

---
## Hashtags
#GartnerCoolVendor #LLMObservability #AIGateway #Portkey #ProductionAI #LLMOps #AIInfrastructure
