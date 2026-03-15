from openrouter import OpenRouter
from openrouter.components import SystemMessage

def query_llm(open_router: OpenRouter, model: str, prompt: str, schema: dict) -> str:

    message = SystemMessage(content = prompt, role = "system")

    response = open_router.chat.send(
        messages = [message],
        model = model,
        response_format = {
            "type": "json_schema",
            "json_schema": schema
        },
        timeout_ms = 60 * 1000
    )

    return response.choices[0].message.content