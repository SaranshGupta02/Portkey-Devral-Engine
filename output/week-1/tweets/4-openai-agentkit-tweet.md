# Run OpenAI AgentKit Through Portkey — Tweet Thread

## Thread

**Tweet 1 (Hook):**
OpenAI AgentKit is powerful.

But without a gateway, your agents are expensive, fragile, and invisible.

Here's the 2-line fix that production teams use ↓

**Tweet 2:**
The production agent problem:

- Agents make 10-50 LLM calls per workflow
- Each call has zero observability by default
- One provider outage → entire workflow fails
- Costs spiral — no per-agent budget caps

Portkey solves all four. In 2 lines.

**Tweet 3:**
```python
from agents import set_default_openai_client
from portkey_ai import createHeaders, PORTKEY_GATEWAY_URL
from openai import AsyncOpenAI

portkey_client = AsyncOpenAI(
    base_url=PORTKEY_GATEWAY_URL,
    default_headers=createHeaders(api_key=PORTKEY_KEY)
)
set_default_openai_client(portkey_client)  # ← Done ✅
```

**Tweet 4:**
What happens after those 2 lines:

✅ Every agent tool call logged
✅ Cost per agent tracked (not just total)
✅ Automatic fallback to Claude if OpenAI is down
✅ Load balance between GPT-4o and Claude Haiku
✅ Prompt injection blocked before agent sees it

**Tweet 5:**
Cost optimization in practice:

Simple tool calls → Claude Haiku (~$0.00025/1K tokens)
Complex reasoning → GPT-4o (~$0.005/1K tokens)

Route automatically based on task type.

Result: same output quality, 4x lower cost.

**Tweet 6 (CTA):**
AgentKit + Portkey tutorial → portkey.ai/docs/integrations/agents/openai-agents

@PortkeyAI @OpenAI

---
## Hashtags
#OpenAIAgents #AgentKit #AIGateway #Portkey #AgentObservability #ProductionAI #LLMOps
