from openrouter import OpenRouter
from query_llm import query_llm
from pydantic import BaseModel
import json
import uuid
import os
import dotenv

SCRIPT_SCHEMA = {
    "name": "script schema",
    "schema": {
        "type": "object",
        "properties": {
            "thought": {"type": "string"},
            "title": {"type": "string"},
            "scenes": {
                "type": "array",
                "items": {
                    "type": "object",
                    "properties": {
                        "narration": {"type": "string"},
                        "image_descriptions": {
                            "type": "array",
                            "items": {"type": "string"}
                        }
                    },
                    "additionalProperties": False,
                    "required": ["narration", "image_descriptions"]
                }
            }
        },
        "additionalProperties": False,
        "required": ["thought", "title", "scenes"]
    }
}

class ScriptGenerator(BaseModel):
    id: str
    model: str
    n_scenes: int
    words_per_scene: int
    images_per_scene: int
    additional_instructions: str

    def _make_prompt(self, idea: str):
        prompt = f"""
Given the following short story idea, provide a short title and a full narration, organized into {self.n_scenes} scenes of around {self.words_per_scene} words each. Also provide detailed descriptions for {self.images_per_scene} images to go long with each of the scenes. The image descriptions are indepedent and should not need context from the narration or other images. Remember, this is a short story, not a chapter in a novel, so don't overwhelm the reader with too many names or places. The start of the narration should hook the reader in, the middle should have an engaging conflict, and the end should leave the reader with a profound sense of awe and wonder.

Idea:

{idea}
"""
        
        if self.additional_instructions:
            return prompt + f"\nAdditional instructions:\n{self.additional_instructions}"

        prompt += "\n\nTitle, Scene Narrations, and Image Descriptions:"

        return prompt
    
    def _validate_script(self, script: dict):
        scenes = script["scenes"]
        if len(scenes) != self.n_scenes:
            raise ValueError(f"Generated script has {len(scenes)} scenes, expected {self.n_scenes}")

        for i, scene in enumerate(scenes):
            images = scene["image_descriptions"]
            if len(images) != self.images_per_scene:
                raise ValueError(f"Scene {i+1} has {len(images)} images, expected {self.images_per_scene}")
            
            narration = scene["narration"]
            word_count = len(narration.split())

            if not (self.words_per_scene * 0.5 <= word_count <= self.words_per_scene * 1.5):
                raise ValueError(f"Scene {i+1} narration has {word_count} words, which is not reasonable for target {self.words_per_scene}")

    def generate_script(self, open_router: OpenRouter, idea: str):
        prompt = self._make_prompt(idea)

        output = query_llm(open_router, self.model, prompt, SCRIPT_SCHEMA)

        script_json = json.loads(output)

        self._validate_script(script_json)

        script_json["id"] = str(uuid.uuid4())
        script_json["idea"] = idea

        return script_json

if __name__ == "__main__":
    dotenv.load_dotenv("../data/.env")

    open_router = OpenRouter(
        api_key = os.environ["OPENROUTER_KEY"]
    )

    script_gen = ScriptGenerator(
        id = "script generator",
        model = "anthropic/claude-sonnet-4.6",
        n_scenes = 3,
        words_per_scene = 30,
        images_per_scene = 2,
        additional_instructions = "Don't use character names like Mara, Kael, or Elara"
    )

    script_json = script_gen.generate_script(open_router, "A researcher developing cellular regeneration therapy realizes her patients are not being restored to youth but are being prepared, their bodies made pliable and new, for an inhabitation that travels between stars.")

    with open("../data/script.json", "w") as file:
        json.dump(script_json, file, indent = 2)