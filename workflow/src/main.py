from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from ideas import IdeaGenerator
from scripts import ScriptGenerator
from videos import VideoGenerator
from elevenlabs import ElevenLabs
from openrouter import OpenRouter
import dotenv
import os
import json

app = Flask(__name__)
CORS(app)

@app.get("/ideas")
def get_ideas():
    with open("../data/ideas.json", "r") as file:
        ideas = json.load(file)
    
    return jsonify(ideas)

@app.post("/save_ideas")
def save_ideas():
    with open("../data/ideas.json", "r") as file:
        ideas = json.load(file)

    for new_idea in request.json:
        for i, idea in enumerate(ideas):
            if idea["id"] == new_idea["id"]:
                ideas[i] = new_idea
                break
        else:
            ideas.append(new_idea)

    with open("../data/ideas.json", "w") as file:
        json.dump(ideas, file, indent = 2)

    return jsonify(success = True)

@app.post("/delete_idea")
def delete_idea():
    with open("../data/ideas.json", "r") as file:
        ideas = json.load(file)

    idea_id = request.json["id"]

    for i, idea in enumerate(ideas):
        if idea["id"] == idea_id:
            del ideas[i]
            break
    
    with open("../data/ideas.json", "w") as file:
        json.dump(ideas, file, indent = 2)

    return jsonify(success = True)

@app.get("/idea_gens")
def get_idea_gens():
    with open("../data/idea_gens.json", "r") as file:
        idea_gens = json.load(file)

    return jsonify(idea_gens)

@app.post("/save_idea_gen")
def save_idea_gen():
    with open("../data/idea_gens.json", "r") as file:
        idea_gens = json.load(file)

    new_idea_gen = request.json

    for i, idea_gen in enumerate(idea_gens):
        if idea_gen["id"] == new_idea_gen["id"]:
            idea_gens[i] = new_idea_gen
            break
    else:
        idea_gens.append(new_idea_gen)

    with open("../data/idea_gens.json", "w") as file:
        json.dump(idea_gens, file)
        
    return jsonify(success = True)

@app.post("/delete_idea_gen")
def delete_idea_gen():
    with open("../data/idea_gens.json", "r") as file:
        idea_gens = json.load(file)

    id = request.json["id"]

    for i, idea_gen in enumerate(idea_gens):
        if idea_gen["id"] == id:
            del idea_gens[i]
            break
    
    with open("../data/idea_gens.json", "w") as file:
        json.dump(idea_gens, file)

    return jsonify(success = True)

@app.post("/generate_ideas")
def generate_ideas():
    idea_gen = IdeaGenerator.model_validate(request.json)

    open_router = OpenRouter(api_key = os.environ["OPENROUTER_KEY"])

    ideas_json = idea_gen.generate_ideas(open_router)

    return jsonify(ideas_json)

@app.get("/scripts")
def get_scripts():
    with open("../data/scripts.json", "r") as file:
        scripts = json.load(file)
    
    return jsonify(scripts)

@app.post("/delete_script")
def delete_script():
    with open("../data/scripts.json", "r") as file:
        scripts = json.load(file)

    script_id = request.json["id"]

    for i, script in enumerate(scripts):
        if script["id"] == script_id:
            del scripts[i]
            break
    
    with open("../data/scripts.json", "w") as file:
        json.dump(scripts, file, indent=2)

    return jsonify(success=True)

@app.get("/script_gens")
def get_script_gens():
    with open("../data/script_gens.json", "r") as file:
        script_gens = json.load(file)

    return jsonify(script_gens)

@app.post("/generate_scripts")
def generate_scripts():
    script_gen_json = request.json["script_gen"]
    ideas = request.json["ideas"]

    open_router = OpenRouter(api_key = os.environ["OPENROUTER_KEY"])
    
    script_gen = ScriptGenerator.model_validate(script_gen_json)
    
    with open("../data/scripts.json", "r") as file:
        scripts = json.load(file)

    for idea in ideas:
        script_json = script_gen.generate_script(open_router, idea["text"])
        scripts.append(script_json)
    
    with open("../data/scripts.json", "w") as file:
        json.dump(scripts, file, indent = 2)

    return jsonify(success = True)

@app.post("/save_script_gen")
def save_script_gen():
    with open("../data/script_gens.json", "r") as file:
        script_gens = json.load(file)

    new_script_gen = request.json

    for i, script_gen in enumerate(script_gens):
        if script_gen["id"] == new_script_gen["id"]:
            script_gens[i] = new_script_gen
            break
    else:
        script_gens.append(new_script_gen)

    with open("../data/script_gens.json", "w") as file:
        json.dump(script_gens, file)
        
    return jsonify(success=True)

@app.post("/delete_script_gen")
def delete_script_gen():
    with open("../data/script_gens.json", "r") as file:
        script_gens = json.load(file)

    id = request.json["id"]

    for i, script_gen in enumerate(script_gens):
        if script_gen["id"] == id:
            del script_gens[i]
            break
    
    with open("../data/script_gens.json", "w") as file:
        json.dump(script_gens, file)

    return jsonify(success=True)

@app.get("/videos")
def get_videos():
    files = os.listdir("../data/output")
    videos = [{"id": filename, "title": filename.replace(".mp4", "")} for filename in files if filename.endswith(".mp4")]

    return jsonify(videos)

@app.get("/video_file/<path:filename>")
def serve_video(filename):
    return send_from_directory(os.path.abspath("../data/output"), filename)

@app.post("/delete_video")
def delete_video():
    filename = request.json["id"]

    if filename.endswith(".mp4"):

        filepath = f"../data/output/{filename}"

        os.remove(filepath)
            
        txt_filename = filename.replace(".mp4", ".txt")
        txt_filepath = f"../data/output/{txt_filename}"

        os.remove(txt_filepath)
    return jsonify(success=True)

@app.get("/video_gens")
def get_video_gens():
    with open("../data/video_gens.json", "r") as file:
            video_gens = json.load(file)
    
    return jsonify(video_gens)

@app.post("/save_video_gen")
def save_video_gen():
    with open("../data/video_gens.json", "r") as file:
        video_gens = json.load(file)

    new_video_gen = request.json

    for i, video_gen in enumerate(video_gens):
        if video_gen["id"] == new_video_gen["id"]:
            video_gens[i] = new_video_gen
            break
    else:
        video_gens.append(new_video_gen)

    with open("../data/video_gens.json", "w") as file:
        json.dump(video_gens, file, indent = 2)
        
    return jsonify(success=True)

@app.post("/delete_video_gen")
def delete_video_gen():
    try:
        with open("../data/video_gens.json", "r") as file:
            video_gens = json.load(file)
    except FileNotFoundError:
        video_gens = []

    id = request.json["id"]

    for i, video_gen in enumerate(video_gens):
        if video_gen["id"] == id:
            del video_gens[i]
            break
    
    with open("../data/video_gens.json", "w") as file:
        json.dump(video_gens, file, indent=2)

    return jsonify(success=True)

@app.post("/generate_video")
def generate_video():
    video_gen_json = request.json["video_gen"]
    scripts = request.json["scripts"]

    eleven_labs = ElevenLabs(api_key=os.environ["ELEVENLABS_KEY"])
    video_gen = VideoGenerator.model_validate(video_gen_json)

    for script in scripts:
        video_gen.generate_video(eleven_labs, script)

    return jsonify(success = True)

if __name__ == "__main__":
    dotenv.load_dotenv("../data/.env")
    app.run(debug = True, port = 5001)
