"use client";

import Stack from "@mui/material/Stack";
import ListItemButton from "@mui/material/ListItemButton";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";
import DeleteIcon from "@mui/icons-material/Delete";
import OpenInNew from "@mui/icons-material/OpenInNew";
import NoScrollbarList from "@/components/NoScrollbarList";
import { 
  Button, 
  IconButton, 
  TextField, 
  ListItem, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  List, 
  ListItemText, 
  Checkbox, 
  DialogActions 
} from "@mui/material";
import { useEffect, useState } from "react";
import ConfirmDeleteDialog from "@/components/ConfirmDeleteDialog";

interface Script {
  id: string;
  title: string;
  [key: string]: any;
}

interface ScriptGenerator {
  id: string;
  model: string;
  n_scenes: number;
  words_per_scene: number;
  images_per_scene: number;
  additional_instructions: string;
}

interface Idea {
  id: string;
  text: string;
}

export default function ScriptsPage() {

  const [updateScripts, setUpdateScripts] = useState<boolean>(true);
  const [scripts, setScripts] = useState<Script[]>([]);

  const [updateScriptGens, setUpdateScriptGens] = useState<boolean>(true);
  const [scriptGens, setScriptGens] = useState<ScriptGenerator[]>([]);

  const [scriptGen, setScriptGen] = useState<ScriptGenerator>({
    id: "",
    model: "",
    n_scenes: 0,
    words_per_scene: 0,
    images_per_scene: 0,
    additional_instructions: "",
  });

  const [scriptGenToDelete, setScriptGenToDelete] = useState<string | null>(null);
  const [scriptToDelete, setScriptToDelete] = useState<string | null>(null);
  const [viewScript, setViewScript] = useState<Script | null>(null);

  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [isIdeaDialogOpen, setIsIdeaDialogOpen] = useState<boolean>(false);
  const [selectedIdeas, setSelectedIdeas] = useState<Idea[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  
  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/scripts");
      const data = await response.json();
      setScripts(data);

      setUpdateScripts(false);
    })();
  }, [updateScripts]);

  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/script_gens");
      const data = await response.json();
      setScriptGens(data);

      setUpdateScriptGens(false);
    })();
    
  }, [updateScriptGens]);
  
  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/ideas");
      const data = await response.json();
      setIdeas(data);
    })();
  }, []);

  return (
    <Stack direction="row" sx={{ flexGrow: 1, height: "100%" }}>
      <NoScrollbarList>
        {scripts.map((script, index) => 
          <ListItem
            key={script.id || index}
            sx={{
              borderBottom: "1px solid",
              borderColor: "divider"
            }}
            secondaryAction={
              <Stack direction="row" spacing={2}>
                <IconButton edge="end" onClick={() => setViewScript(script)}>
                  <OpenInNew />
                </IconButton>
                <IconButton edge="end" onClick={() => setScriptToDelete(script.id)}>
                  <DeleteIcon />
                </IconButton>
              </Stack>
            }
          >
              {script.title}
          </ListItem>
        )}
      </NoScrollbarList>
      <Divider orientation="vertical" flexItem />
      <Stack sx={{ width: 400, flexShrink: 0}}>
        <Box padding={2}>
          <TextField label="id"
            fullWidth sx={{pb: 2}}
            value={scriptGen.id}
            onChange={(e) => setScriptGen({...scriptGen, id: e.target.value})}
          />
          <TextField
            label="model"
            fullWidth
            sx={{pb: 2}}
            value={scriptGen.model}
            onChange={(e) => setScriptGen({...scriptGen, model: e.target.value})} 
          />
          <Stack direction="row" pb={2} spacing={2}>
            <TextField
            label="n scenes"
              fullWidth
            value={scriptGen.n_scenes.toString()}
              onChange={(e) => {
              const nScenes = parseInt(e.target.value);

              if (isNaN(nScenes)) {
                  return;
                }

              setScriptGen({...scriptGen, n_scenes: nScenes})
            }}
          />
          <TextField
            label="words / scene"
            fullWidth
            value={scriptGen.words_per_scene.toString()}
            onChange={(e) => {
              const wordsPerScene = parseInt(e.target.value);

              if (isNaN(wordsPerScene)) {
                return;
              }

              setScriptGen({...scriptGen, words_per_scene: wordsPerScene})
            }}
          />
          <TextField
            label="images / scene"
            fullWidth
            value={scriptGen.images_per_scene.toString()}
            onChange={(e) => {
              const imagesPerScene = parseInt(e.target.value);

              if (isNaN(imagesPerScene)) {
                return;
              }

              setScriptGen({...scriptGen, images_per_scene: imagesPerScene})
              }}
            />
          </Stack>
          <TextField 
            label="additional instructions"
            multiline 
            rows={3} 
            fullWidth 
            sx={{
              '& .MuiInputBase-input': {
                scrollbarWidth: 'none', // Firefox
                msOverflowStyle: 'none', // IE and Edge
                '&::-webkit-scrollbar': {
                  display: 'none', // Chrome, Safari and Opera
                }
              }
            }}
            value={scriptGen.additional_instructions}
            onChange={(e) => setScriptGen({...scriptGen, additional_instructions: e.target.value})}
          />
          <Stack direction="row" pt={2} spacing={2}>
            <Button
              variant="outlined"
              fullWidth
              disabled={isGenerating}
              onClick={() => {
                setIsIdeaDialogOpen(true);
              }}
            >{isGenerating ? "generating" : "generate"}</Button>
            <Button 
              variant="outlined"
              fullWidth
              onClick={async () => {
                await fetch("http://127.0.0.1:5001/save_script_gen", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify(scriptGen),
                });

                setUpdateScriptGens(true);
              }}
            >save</Button>
          </Stack>
        </Box>
        <Divider />
        <NoScrollbarList>
          {scriptGens.map((scriptGen) => (
            <ListItem
              key={scriptGen.id}
              disablePadding
              secondaryAction={
                <IconButton
                  edge="end"
                  onClick={() => setScriptGenToDelete(scriptGen.id)}
                ><DeleteIcon /></IconButton>
              }
            >
              <ListItemButton onClick={() => setScriptGen(scriptGen)}>
                {scriptGen.id}
              </ListItemButton>
            </ListItem>
          ))}
        </NoScrollbarList>
      </Stack>
      <ConfirmDeleteDialog
        open={scriptGenToDelete !== null}
        onClose={() => setScriptGenToDelete(null)}
        onConfirm={async () => {
          if (scriptGenToDelete) {
            await fetch("http://127.0.0.1:5001/delete_script_gen", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ id: scriptGenToDelete }),
            });

            setUpdateScriptGens(true);
            setScriptGenToDelete(null);
          }
        }}
      />
      <ConfirmDeleteDialog
        open={scriptToDelete !== null}
        onClose={() => setScriptToDelete(null)}
        onConfirm={async () => {
          if (scriptToDelete) {
            await fetch("http://127.0.0.1:5001/delete_script", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ id: scriptToDelete }),
            });

            setUpdateScripts(true);
            setScriptToDelete(null);
          }
        }}
      />

      <Dialog
        open={isIdeaDialogOpen}
        onClose={() => setIsIdeaDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Select Ideas</DialogTitle>
        <DialogContent>
          <List>
            {ideas.map((idea) => {
              const isSelected = selectedIdeas.some((selectedIdea) => selectedIdea.id === idea.id);
              return (
                <ListItem key={idea.id} disablePadding>
                  <ListItemButton
                    onClick={() => {
                      if (isSelected) {
                        setSelectedIdeas(
                          selectedIdeas.filter((i) => i.id !== idea.id)
                        );
                      } else {
                        setSelectedIdeas([...selectedIdeas, idea]);
                      }
                    }}
                  >
                    <Checkbox checked={isSelected} tabIndex={-1} disableRipple />
                    <ListItemText primary={idea.text} />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </DialogContent>
        <DialogActions>
          <Button
            variant="contained"
            disabled={selectedIdeas.length === 0}
            onClick={async () => {
              setIsIdeaDialogOpen(false);
              setIsGenerating(true);

              try {
                await fetch("http://127.0.0.1:5001/generate_scripts", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    script_gen: scriptGen,
                    ideas: selectedIdeas,
                  }),
                });
                
                setUpdateScripts(true);
              } finally {
                setIsGenerating(false);
                setSelectedIdeas([]);
              }
            }}
          >
            generate scripts
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={viewScript !== null}
        onClose={() => setViewScript(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>{viewScript?.title}</DialogTitle>
        <DialogContent dividers>
          <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {viewScript && JSON.stringify(viewScript, null, 2)}
          </pre>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setViewScript(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}