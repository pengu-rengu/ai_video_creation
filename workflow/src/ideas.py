from openrouter import OpenRouter
from query_llm import query_llm
from pydantic import BaseModel
import requests
import json
import uuid

IDEAS_SCHEMA = {
    "name": "ideas schema",
    "schema": {
        "type": "object",
        "properties": {
            "thought": {"type": "string"},
            "ideas": {
                "type": "array",
                "items": {"type": "string"}
            }
        },
        "additionalProperties": False,
        "required": ["thought", "ideas"]
    }
}

class IdeaGenerator(BaseModel):
    id: str
    model: str
    n_ideas: int
    additional_instructions: str

    def _add_additional_instructions(self, prompt: str) -> str:
        if self.additional_instructions:
            return prompt + f"\nAdditional instructions:\n{self.additional_instructions}"
        
        return prompt
    
    def _validate_ideas(self, ideas: list[str]):
        if len(ideas) != self.n_ideas:
            raise ValueError(f"Invalid number of ideas generated.")

    def _generate_ideas_prompt(self, words: list[str]):
        words_joined = ", ".join(words)

        prompt = f"""
Come up with {self.n_ideas} ideas for a science fiction short story that is inspired by the abstract essence of the following 5 words:

{words_joined}

The words themselves need not be mentioned.
"""

        return self._add_additional_instructions(prompt)

    def generate_ideas(self, open_router: OpenRouter) -> dict:
        response = requests.get(f"https://random-word-api.herokuapp.com/word?number=5")
        words = response.json()

        prompt = self._generate_ideas_prompt(words)

        output = query_llm(open_router, self.model, prompt, IDEAS_SCHEMA)

        ideas_json = json.loads(output)
        self._validate_ideas(ideas_json["ideas"])

        formatted_ideas = []
        for idea_text in ideas_json["ideas"]:
            formatted_ideas.append({
                "id": str(uuid.uuid4()),
                "text": idea_text
            })
        ideas_json["ideas"] = formatted_ideas

        return ideas_json

    
