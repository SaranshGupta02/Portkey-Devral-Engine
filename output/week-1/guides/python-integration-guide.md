# Portkey AI Integration Guide: Python

## Quick Start

Get your first Portkey request running in under 2 minutes:

```bash
pip install portkey-ai
export PORTKEY_API_KEY=your_portkey_key    # app.portkey.ai
export OPENAI_API_KEY=your_openai_key
```

```python
from portkey_ai import Portkey
import os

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

That's all it takes. You're now routing through Portkey's AI Gateway with full observability.

---

## Installation

### Requirements
- Python 3.8 or higher
- pip

### Install

```bash
# Standard installation
pip install portkey-ai

# With OpenAI SDK (for config-based routing)
pip install portkey-ai openai

# Optional: for async support
pip install portkey-ai aiohttp
```

### Virtual Environment (Recommended)

```bash
python -m venv venv
source venv/bin/activate  # Linux/MacOS
venv\Scripts\activate     # Windows

pip install portkey-ai
```

---

## Authentication

### Environment Variables (Recommended)

```python
import os
from portkey_ai import Portkey

# Set in your shell or .env file:
# PORTKEY_API_KEY=pk-...  (from app.portkey.ai)
# OPENAI_API_KEY=sk-...   (your OpenAI key)

client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
)
```

### Virtual Keys (Enterprise Pattern)

Store provider API keys in Portkey's secure vault — reference them by ID. Keys never touch your code.

```python
client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    virtual_key="openai-production-vk-xxxxx"  # References stored key
)
```

### python-dotenv Setup

```python
from dotenv import load_dotenv
load_dotenv()  # Loads .env file

from portkey_ai import Portkey
import os

client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
)
```

---

## Core Operations

### Chat Completions

```python
# Basic chat completion
response = client.chat.completions.create(
    model="gpt-4o",
    messages=[
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Explain LLM routing in one paragraph."}
    ],
    max_tokens=300,
    temperature=0.7
)
print(response.choices[0].message.content)
print(f"Tokens used: {response.usage.total_tokens}")
```

### Streaming

```python
stream = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Write a haiku about AI Gateways."}],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="", flush=True)
print()  # Newline after streaming completes
```

### Async/Await

```python
import asyncio
from portkey_ai import AsyncPortkey

async def main():
    async_client = AsyncPortkey(
        api_key=os.getenv("PORTKEY_API_KEY"),
        provider="openai",
        Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
    )
    
    response = await async_client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": "Async hello!"}]
    )
    print(response.choices[0].message.content)

asyncio.run(main())
```

### Embeddings

```python
response = client.embeddings.create(
    model="text-embedding-3-small",
    input="Portkey AI Gateway for production LLMs"
)
embedding = response.data[0].embedding
print(f"Embedding dimension: {len(embedding)}")
```

---

## Advanced Features

### Automatic Fallbacks

```python
from portkey_ai import createHeaders, PORTKEY_GATEWAY_URL
from openai import OpenAI

fallback_config = {
    "strategy": {"mode": "fallback"},
    "targets": [
        {
            "provider": "openai",
            "api_key": os.getenv("OPENAI_API_KEY"),
            "override_params": {"model": "gpt-4o"},
            "retry": {"attempts": 3, "on_status_codes": [429, 500, 503]}
        },
        {
            "provider": "anthropic",
            "api_key": os.getenv("ANTHROPIC_API_KEY"),
            "override_params": {"model": "claude-sonnet-4-5"}
        }
    ]
}

oai_client = OpenAI(
    base_url=PORTKEY_GATEWAY_URL,
    default_headers=createHeaders(
        api_key=os.getenv("PORTKEY_API_KEY"),
        config=fallback_config
    )
)
```

### Load Balancing

```python
lb_config = {
    "strategy": {"mode": "loadbalance"},
    "targets": [
        {"provider": "openai",    "api_key": KEY1, "weight": 6},
        {"provider": "openai",    "api_key": KEY2, "weight": 3},
        {"provider": "anthropic", "api_key": ANTH, "weight": 1}
    ]
}
```

### Semantic Caching

```python
cached_client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}",
    cache={"mode": "semantic", "max_age": 86400}
)
# Saves 30-40% on semantically similar queries
```

### Observability & Tracing

```python
import uuid

# Tag requests for dashboard filtering
client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}",
    trace_id=str(uuid.uuid4()),    # Groups all calls in a session
    metadata={
        "_user": "user_12345",         # Per-user cost tracking
        "environment": "production",
        "feature": "chatbot",
        "team": "product"
    }
)
```

### Guardrails

```python
guardrail_config = {
    "before_request_hooks": [
        {"id": "portkey-prompt-injection", "on_fail": "deny"},
        {"id": "portkey-pii",              "on_fail": "transform"}
    ]
}

safe_client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}",
    config=guardrail_config
)
```

---

## Framework Integration

### FastAPI

```python
from fastapi import FastAPI, Depends
from portkey_ai import Portkey
import os

app = FastAPI(title="AI API with Portkey")

def get_portkey_client() -> Portkey:
    return Portkey(
        api_key=os.getenv("PORTKEY_API_KEY"),
        provider="openai",
        Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
    )

@app.post("/chat")
async def chat(message: str, client: Portkey = Depends(get_portkey_client)):
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": message}]
    )
    return {"reply": response.choices[0].message.content}
```

### Django

```python
# settings.py
PORTKEY_CONFIG = {
    "api_key": os.getenv("PORTKEY_API_KEY"),
    "provider": "openai",
    "Authorization": f"Bearer {os.getenv('OPENAI_API_KEY')}"
}

# views.py
from portkey_ai import Portkey
from django.conf import settings

def ai_view(request):
    client = Portkey(**settings.PORTKEY_CONFIG)
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[{"role": "user", "content": request.POST.get("prompt")}]
    )
    return JsonResponse({"response": response.choices[0].message.content})
```

### Migrating from OpenAI SDK

```python
# BEFORE (direct OpenAI)
from openai import OpenAI
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# AFTER (through Portkey — 2 lines change, everything else stays identical)
from portkey_ai import Portkey
client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
)
# All client.chat.completions.create() calls work identically
```

---

## Error Handling

```python
from portkey_ai import Portkey
from openai import APIError, RateLimitError, APIConnectionError
import time

client = Portkey(
    api_key=os.getenv("PORTKEY_API_KEY"),
    provider="openai",
    Authorization=f"Bearer {os.getenv('OPENAI_API_KEY')}"
)

def safe_completion(prompt: str, max_retries: int = 3) -> str:
    """Robust completion with manual retry (use Portkey config for auto-retry)."""
    for attempt in range(max_retries):
        try:
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": prompt}],
                timeout=30
            )
            return response.choices[0].message.content
            
        except RateLimitError:
            if attempt < max_retries - 1:
                wait_time = 2 ** attempt  # Exponential backoff
                time.sleep(wait_time)
            else:
                raise
                
        except APIConnectionError as e:
            raise RuntimeError(f"Gateway connection failed: {e}")
            
        except APIError as e:
            raise RuntimeError(f"API error {e.status_code}: {e.message}")
```

**Note:** For production, configure retries at the Portkey gateway level (see Advanced Features) rather than in application code.

---

## Reference

| Resource | URL |
|----------|-----|
| Full API Docs | [portkey.ai/docs](https://portkey.ai/docs) |
| Python SDK Reference | [portkey.ai/docs/api-reference](https://portkey.ai/docs/api-reference) |
| Config Builder | [app.portkey.ai/configs](https://app.portkey.ai/configs) |
| Dashboard | [app.portkey.ai](https://app.portkey.ai) |
| GitHub | [github.com/Portkey-AI/gateway](https://github.com/Portkey-AI/gateway) |
| Discord | [portkey.ai/community](https://portkey.ai/community) |

**Portkey AI** — Recognized as a 2025 Gartner® Cool Vendor™ in LLM Observability.  
Processing 125M daily requests for 24,000+ organizations.
