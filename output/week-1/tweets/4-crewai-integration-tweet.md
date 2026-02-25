# Monitor Your CrewAI Agents with Portkey — Tweet Thread

## Thread

**Tweet 1 (Hook):**
Running CrewAI agents in production with zero observability?

You're flying blind. 

Here's a 2-line fix that gives you full traces, cost tracking, and automatic fallbacks ↓

**Tweet 2:**
What production CrewAI teams need:

❓ Why did my agent take 45 seconds?
❓ Which tool call burned $2 in one request?
❓ What happened between step 3 and step 7?
❓ Why did the agent hallucinate here?

Without a gateway, you'll never know.

**Tweet 3:**
```python
from crewai import Agent, Task, Crew, LLM
from portkey_ai import createHeaders, PORTKEY_GATEWAY_URL

portkey_llm = LLM(
    model="openai/gpt-4o",
    base_url=PORTKEY_GATEWAY_URL,
    extra_headers=createHeaders(
        api_key=PORTKEY_KEY,
        metadata={"agent": "market-researcher"}
    )
)
```

**Tweet 4:**
```python
researcher = Agent(
    role="Market Researcher",
    goal="Find competitive intelligence",
    llm=portkey_llm  # ← All calls now tracked in Portkey
)

# Every tool call, every LLM hop = visible in dashboard
# Full trace: which step, what cost, how long
```

**Tweet 5:**
What you see in Portkey after a CrewAI run:

🔗 Complete multi-agent trace
💰 Cost per agent role
⏱️ Time per step breakdown
🔄 Automatic fallback if OpenAI was rate-limited
📊 Historical comparison across runs

**Tweet 6 (CTA):**
CrewAI integration docs → portkey.ai/docs/integrations/agents/crewai

@PortkeyAI @craborai

---
## Hashtags
#CrewAI #MultiAgent #AIGateway #Portkey #AgentObservability #LLMOps #AutomationAI
