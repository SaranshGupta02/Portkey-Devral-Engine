# Portkey AI — Essential Code Snippets (Python, JS, cURL)

## Python

### Installation
```bash
pip install portkey-ai
```

### Basic Setup & First Chat Completion
```python
import os
from portkey_ai import Portkey

client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
)

response = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Hello, Portkey!"}]
)
print(response.choices[0].message.content)
```

### Provider Switching (Zero Code Changes)
```python
# OpenAI
client = Portkey(provider="openai", Authorization=os.getenv("OPENAI_API_KEY"), ...)

# Anthropic Claude — only the provider changes
client = Portkey(provider="anthropic", Authorization=os.getenv("ANTHROPIC_API_KEY"), ...)

# Google Gemini
client = Portkey(provider="google", Authorization=os.getenv("GOOGLE_API_KEY"), ...)
```

### Automatic Fallbacks
```python
from portkey_ai import createHeaders, PORTKEY_GATEWAY_URL
from openai import OpenAI

fallback_config = {
    "strategy": {"mode": "fallback"},
    "targets": [
        {"provider": "openai",    "api_key": os.getenv("OPENAI_API_KEY"),    "override_params": {"model": "gpt-4o"}},
        {"provider": "anthropic", "api_key": os.getenv("ANTHROPIC_API_KEY"), "override_params": {"model": "claude-sonnet-4-5"}}
    ]
}

client = OpenAI(
    base_url=PORTKEY_GATEWAY_URL,
    default_headers=createHeaders(api_key=os.getenv("PORTKEY_API_KEY"), config=fallback_config)
)
response = client.chat.completions.create(model="gpt-4o", messages=[...])
```

### Streaming
```python
stream = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Tell me about AI Gateways."}],
    stream=True
)
for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)
```

### Semantic Caching
```python
cached_client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}",
    cache={"mode": "semantic", "max_age": 86400}
)
```

### Observability / Metadata Tagging
```python
client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}",
    metadata={"_user": "user_42", "feature": "onboarding", "team": "growth"}
)
```

---

## JavaScript / TypeScript

### Installation
```bash
npm install portkey-ai
```

### Basic Setup
```typescript
import Portkey from "portkey-ai";

const client = new Portkey({
  apiKey: process.env.PORTKEY_API_KEY,
  provider: "openai",
  Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
});

const response = await client.chat.completions.create({
  model: "gpt-4o",
  messages: [{ role: "user", content: "Hello!" }]
});
console.log(response.choices[0].message.content);
```

### Fallbacks in TypeScript
```typescript
const fallbackConfig = {
  strategy: { mode: "fallback" },
  targets: [
    { provider: "openai",    apiKey: process.env.OPENAI_API_KEY,    overrideParams: { model: "gpt-4o" } },
    { provider: "anthropic", apiKey: process.env.ANTHROPIC_API_KEY, overrideParams: { model: "claude-sonnet-4-5" } }
  ]
};

const client = new Portkey({ apiKey: process.env.PORTKEY_API_KEY, config: fallbackConfig });
```

---

## cURL

### Basic Chat Completion
```bash
curl -X POST https://api.portkey.ai/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "x-portkey-api-key: $PORTKEY_API_KEY" \
  -H "x-portkey-provider: openai" \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Hello from cURL!"}]
  }'
```

### With Observability Headers
```bash
curl -X POST https://api.portkey.ai/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "x-portkey-api-key: $PORTKEY_API_KEY" \
  -H "x-portkey-provider: openai" \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "x-portkey-metadata: {\"_user\": \"user_42\", \"feature\": \"api-test\"}" \
  -d '{"model": "gpt-4o", "messages": [{"role": "user", "content": "Test!"}]}'
```

---

## Notes

- `PORTKEY_API_KEY`: Get free at [app.portkey.ai](https://app.portkey.ai)
- `provider`: Supports 250+ LLMs — see [docs](https://portkey.ai/docs/integrations/llms)
- `Authorization`: Your provider's API key — stored securely in Portkey virtual keys
- `cache.mode`: `"simple"` (exact match) or `"semantic"` (meaning-based)
- `metadata._user`: Special field for per-user cost analytics in dashboard
