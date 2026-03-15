"use client";

import Stack from "@mui/material/Stack";
import ListItemButton from "@mui/material/ListItemButton";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";
import DeleteIcon from "@mui/icons-material/Delete";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import NoScrollbarList from "@/components/NoScrollbarList";
import { Button, IconButton, TextField, ListItem, Dialog, DialogTitle, DialogContent, DialogActions, ListItemText, Checkbox } from "@mui/material";
import { useEffect, useState } from "react";
import ConfirmDeleteDialog from "@/components/ConfirmDeleteDialog";

interface Video {
  id: string;
  title: string;
}

interface Script {
  id: string;
  thought: string;
  [key: string]: any;
}

interface VideoGenerator {
  id: string;
  image_model: string;
  start_zoom: number;
  words_per_line: number;
  fade_duration: number;
  end_duration: number;
}

export default function VideosPage() {
  const [updateVideos, setUpdateVideos] = useState<boolean>(true);
  const [videos, setVideos] = useState<Video[]>([]);

  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [videoToDelete, setVideoToDelete] = useState<string | null>(null);

  const [updateVideoGens, setUpdateVideoGens] = useState<boolean>(true);
  const [videoGens, setVideoGens] = useState<VideoGenerator[]>([]);

  const [videoGen, setVideoGen] = useState<VideoGenerator>({
    id: "",
    image_model: "",
    start_zoom: 0,
    words_per_line: 0,
    fade_duration: 0,
    end_duration: 0,
  });

  const [videoGenToDelete, setVideoGenToDelete] = useState<string | null>(null);

  const [scripts, setScripts] = useState<Script[]>([]);
  const [isScriptDialogOpen, setIsScriptDialogOpen] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [selectedScripts, setSelectedScripts] = useState<Script[]>([]);

  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/videos");
      const data = await response.json();

      setVideos(data);
      setUpdateVideos(false);
    })();
  }, [updateVideos]);

  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/video_gens");
      const data = await response.json();

      setVideoGens(data);
      setUpdateVideoGens(false);
    })();
  }, [updateVideoGens]);

  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/scripts");
      const data = await response.json();
      setScripts(data);
    })();
  }, []);
  
  return (
    <Stack direction="row" sx={{ flexGrow: 1, height: "100%" }}>
      <NoScrollbarList>
        {videos.map((video) =>
        <ListItem
          key={video.id}
          sx={{
            borderBottom: "1px solid",
            borderColor: "divider"
          }}
          secondaryAction={
            <Stack direction="row" spacing={2}>
              <IconButton edge="end" onClick={() => setSelectedVideo(video)}>
                <PlayArrowIcon />
              </IconButton>
              <IconButton edge="end" onClick={() => setVideoToDelete(video.id)}>
                <DeleteIcon />
              </IconButton>
            </Stack>
          }
        >
          {video.title}
        </ListItem>
      )}
      </NoScrollbarList>
      <Divider orientation="vertical" flexItem />
      <Stack sx={{ width: 400, flexShrink: 0 }}>
        <Box padding={2}>
          <TextField label="id"
            fullWidth sx={{pb: 2}}
            value={videoGen.id}
            onChange={(e) => setVideoGen({...videoGen, id: e.target.value})}
          />
          <TextField
            label="image model"
            fullWidth
            sx={{pb: 2}}
            value={videoGen.image_model}
            onChange={(e) => setVideoGen({...videoGen, image_model: e.target.value})} 
          />
          <Stack direction="row" pb={2} spacing={2}>
            <TextField
              label="start zoom"
              fullWidth
              value={videoGen.start_zoom.toString()}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val)) setVideoGen({...videoGen, start_zoom: val});
              }}
            />
            <TextField
              label="words / line"
              fullWidth
              value={videoGen.words_per_line.toString()}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (!isNaN(val)) setVideoGen({...videoGen, words_per_line: val});
              }}
            />
          </Stack>
          <Stack direction="row" pb={2} spacing={2}>
            <TextField
              label="fade duration"
              fullWidth
              value={videoGen.fade_duration.toString()}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val)) setVideoGen({...videoGen, fade_duration: val});
              }}
            />
            <TextField
              label="end duration"
              fullWidth
              value={videoGen.end_duration.toString()}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                if (!isNaN(val)) setVideoGen({...videoGen, end_duration: val});
              }}
            />
          </Stack>
          <Stack direction="row" pt={2} spacing={2}>
            <Button
              variant="outlined"
              fullWidth
              disabled={isGenerating}
              onClick={() => {
                setIsScriptDialogOpen(true);
              }}
            >{isGenerating ? "generating" : "generate"}</Button>
            <Button 
              variant="outlined"
              fullWidth
              onClick={async () => {
                await fetch("http://127.0.0.1:5001/save_video_gen", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify(videoGen),
                });
                setUpdateVideoGens(true);
              }}
            >save</Button>
          </Stack>
        </Box>
        <Divider />
        <NoScrollbarList>
          {videoGens.map((item) => (
            <ListItem
              key={item.id}
              disablePadding
              secondaryAction={
                <IconButton
                  edge="end"
                  onClick={() => setVideoGenToDelete(item.id)}
                ><DeleteIcon /></IconButton>
              }
            >
              <ListItemButton onClick={() => setVideoGen(item)}>
                {item.id}
              </ListItemButton>
            </ListItem>
          ))}
        </NoScrollbarList>
      </Stack>
      <ConfirmDeleteDialog
        open={videoGenToDelete !== null}
        onClose={() => setVideoGenToDelete(null)}
        onConfirm={async () => {
          if (videoGenToDelete) {
            await fetch("http://127.0.0.1:5001/delete_video_gen", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ id: videoGenToDelete }),
            });
            setUpdateVideoGens(true);
            setVideoGenToDelete(null);
          }
        }}
      />
      <ConfirmDeleteDialog
        open={videoToDelete !== null}
        onClose={() => setVideoToDelete(null)}
        onConfirm={async () => {
          if (videoToDelete) {
            await fetch("http://127.0.0.1:5001/delete_video", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ id: videoToDelete }),
            });
            if (selectedVideo?.id === videoToDelete) {
              setSelectedVideo(null);
            }
            setUpdateVideos(true);
            setVideoToDelete(null);
          }
        }}
      />
      <Dialog
        open={selectedVideo !== null}
        onClose={() => setSelectedVideo(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>{selectedVideo?.title}</DialogTitle>
        <DialogContent sx={{ display: "flex", justifyContent: "center", p: 2 }}>
          {selectedVideo && (
            <video 
              controls 
              autoPlay
              src={`http://127.0.0.1:5001/video_file/${encodeURIComponent(selectedVideo.id)}`} 
              style={{ maxHeight: "70vh", maxWidth: "100%" }} 
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setSelectedVideo(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isScriptDialogOpen}
        onClose={() => setIsScriptDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Select Script</DialogTitle>
        <DialogContent>
          <NoScrollbarList>
            {scripts.map((script) => {
              const isSelected = selectedScripts.some((s) => s.id === script.id);
              return (
                <ListItem key={script.id} disablePadding>
                  <ListItemButton
                    onClick={() => {
                      if (isSelected) {
                        setSelectedScripts(
                          selectedScripts.filter((s) => s.id !== script.id)
                        );
                      } else {
                        setSelectedScripts([...selectedScripts, script]);
                      }
                    }}
                  >
                    <Checkbox checked={isSelected} tabIndex={-1} disableRipple />
                    <ListItemText primary={script.title} />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </NoScrollbarList>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            disabled={selectedScripts.length === 0}
            onClick={async () => {
              if (selectedScripts.length === 0) return;

              setIsScriptDialogOpen(false);
              setIsGenerating(true);

              try {
                await fetch("http://127.0.0.1:5001/generate_video", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    video_gen: videoGen,
                    scripts: selectedScripts,
                  }),
                });
                
                setUpdateVideos(true);
              } finally {
                setIsGenerating(false);
                setSelectedScripts([]);
              }
            }}
          >
            generate video
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}