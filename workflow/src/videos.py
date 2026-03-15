from pydantic import BaseModel
from elevenlabs import ElevenLabs, save
from moviepy import ImageClip, TextClip, AudioFileClip, CompositeVideoClip, concatenate_audioclips, vfx
from typing import Callable
import fal_client
import os
import shutil
import dotenv
import json
import random
import requests

# Standard 9:16 vertical video dimensions
WIDTH = 1080
HEIGHT = 1920

class VideoGenerator(BaseModel):
    id: str
    image_model: str
    start_zoom: float
    words_per_line: int
    fade_duration: float
    end_duration: float

    def _generate_audio_clips(self, eleven_labs: ElevenLabs,
script: dict) -> list[AudioFileClip]:
        narrations = [scene["narration"] for scene in script["scenes"]]

        audio_clips = []

        for i, narration in enumerate(narrations):
            previous_text = None
            next_text = None

            if i > 0:
                previous_text = narrations[i - 1]
            
            if i < len(narrations) - 1:
                next_text = narrations[i + 1]

            audio = eleven_labs.text_to_speech.convert(
                text = narration,
                voice_id = "douDhHvfoViWmZth0cUX",
                model_id = "eleven_multilingual_v2",
                output_format = "mp3_44100_128",
                previous_text = previous_text,
                next_text = next_text
            )
            
            file_path = f"../data/temp/audio{i}.mp3"
            save(audio, file_path)

            audio_clip = AudioFileClip(file_path)
            audio_clips.append(audio_clip)
        
        return audio_clips
    
    def _get_scale_func(self, duration: float, start_scale: float, end_scale: float):

        def scale_func(t) -> float:
            progress = t / duration

            scale_diff = start_scale - end_scale
            net_scale = progress * scale_diff

            return start_scale - net_scale

        return scale_func
    
    def _get_pan_func(self, duration: float, start_kx: float, start_ky: float, img_width: float, img_height: float, scale_func: Callable):

        def pan_func(t) -> tuple[float, float]:

            progress = t / duration

            curr_scale = scale_func(t)

            curr_width = img_width * curr_scale
            curr_height = img_height * curr_scale

            x_direction = 1 - (2 * start_kx)
            y_direction = 1 - (2 * start_ky)

            net_kx = progress * x_direction
            net_ky = progress * y_direction

            curr_kx = start_kx + net_kx
            curr_ky = start_ky + net_ky

            width_diff = WIDTH - curr_width
            height_diff = HEIGHT - curr_height

            x = curr_kx * width_diff
            y = curr_ky * height_diff

            return x, y
        
        return pan_func
    
    def _create_image_clip(self, image_path: str, duration: float, start_time: float, is_last: bool) -> ImageClip:
        
        img_clip = ImageClip(image_path)

        img_width, img_height = img_clip.size

        end_scale = max(WIDTH / img_width, HEIGHT / img_height)
        start_scale = end_scale * self.start_zoom

        start_kx = random.choice([0, 1])
        start_ky = random.choice([0, 1])

        clip_duration = duration + self.end_duration if is_last else duration + self.fade_duration

        scale_func = self._get_scale_func(clip_duration, start_scale, end_scale)
        pan_func = self._get_pan_func(clip_duration, start_kx, start_ky, img_width, img_height, scale_func)

        img_clip = img_clip.resized(scale_func)
        img_clip = img_clip.with_position(pan_func)
        img_clip = img_clip.with_duration(clip_duration)
        img_clip = img_clip.with_start(start_time)

        if start_time > 0.0:
            fade_effect = vfx.CrossFadeIn(self.fade_duration)
            img_clip = img_clip.with_effects([fade_effect])

        return img_clip
    
    def _generate_subtitle_clips(self, scene_duration: float, narration: str, start_time: float) -> list[TextClip]:
        words = narration.split()
        
        n_words = len(words)
        lines = []

        line = ""
        for i, word in enumerate(words):
            line += word + " "
            
            if (i + 1) % self.words_per_line == 0 or i == n_words - 1:
                lines.append(line)
                line = ""
        
        subtitle_clips = []

        for i, line in enumerate(lines):
            duration = scene_duration / len(lines)

            subtitle_clip = TextClip(
                text = line.strip() + "\n",
                font_size = 50,
                color = "white",
                stroke_color = "black",
                stroke_width = 5,
                size = (WIDTH - 200, None),
                margin = (10, 10),
                method = "caption",
                text_align = "center"
            )
            subtitle_clip = subtitle_clip.with_position(("center", HEIGHT * 0.7))
            subtitle_clip = subtitle_clip.with_duration(duration)
            subtitle_clip = subtitle_clip.with_start(start_time + i * duration)

            subtitle_clips.append(subtitle_clip)
        
        return subtitle_clips

    def generate_video(self, eleven_labs: ElevenLabs, script: dict):
        scenes = script["scenes"]

        images_per_scene = len(scenes[0]["image_descriptions"])

        audio_clips = self._generate_audio_clips(eleven_labs, script)
        img_clips = []
        subtitle_clips = []

        max_counter = len(scenes) * images_per_scene
        counter = 0

        global_time = 0.0

        for audio_clip, scene in zip(audio_clips, scenes):
            duration = audio_clip.duration / images_per_scene

            new_subtitles = self._generate_subtitle_clips(audio_clip.duration, scene["narration"], global_time)
            subtitle_clips.extend(new_subtitles)
            
            for img_description in scene["image_descriptions"]:
                
                counter += 1

                result = fal_client.subscribe(
                    self.image_model,
                    arguments = {
                        "prompt": img_description
                    }
                )

                img_bytes = requests.get(result["images"][0]["url"]).content
                file_path = f"../data/temp/image{counter}.png"

                with open(file_path, "wb") as file:
                    file.write(img_bytes)
                
                img_clip = self._create_image_clip(file_path, duration, global_time, counter == max_counter)
                img_clips.append(img_clip)
                
                global_time += duration

        final_audio = concatenate_audioclips(audio_clips)

        final_video = CompositeVideoClip(img_clips + subtitle_clips, size = (WIDTH, HEIGHT))
        final_video = final_video.with_audio(final_audio)

        final_video.write_videofile(f"../data/output/{script['title']}.mp4", fps = 30, codec = "libx264", audio_codec = "aac")

        with open(f"../data/output/{script['title']}.txt", "w") as file:
            file.write(script["idea"])

        shutil.rmtree("../data/temp")
        os.mkdir("../data/temp")

if __name__ == "__main__":
    dotenv.load_dotenv("../data/.env")

    eleven_labs = ElevenLabs(
        api_key = os.environ["ELEVENLABS_KEY"]
    )

    with open("../data/script.json", "r") as file:
        script = json.load(file)

    video_gen = VideoGenerator(
        eleven_labs = eleven_labs,
        image_model = "fal-ai/flux-2",
        words_per_line = 15,
        start_zoom = 1.2,
        fade_duration = 0.5,
        end_duration = 1.0
    )

    video_gen.generate_video(script)
    


    