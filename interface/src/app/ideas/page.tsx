"use client";

import Stack from "@mui/material/Stack";
import ListItemButton from "@mui/material/ListItemButton";
import Divider from "@mui/material/Divider";
import Box from "@mui/material/Box";
import DeleteIcon from "@mui/icons-material/Delete";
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

export interface Idea {
  id: string;
  text: string;
}

interface IdeaGenerator {
  id: string;
  model: string;
  n_ideas: number;
  n_words: number;
  additional_instructions: string;
}

export default function IdeasPage() {

  const [updateIdeas, setUpdateIdeas] = useState<boolean>(true);
  const [ideas, setIdeas] = useState<Idea[]>([]);

  const [updateIdeaGens, setUpdateIdeaGens] = useState<boolean>(true);
  const [ideaGens, setIdeaGens] = useState<IdeaGenerator[]>([]);

  const [ideaGen, setIdeaGen] = useState<IdeaGenerator>({
    id: "",
    model: "",
    n_ideas: 0,
    n_words: 0,
    additional_instructions: "",
  });

  const [ideaGenToDelete, setIdeaGenToDelete] = useState<string | null>(null);
  const [ideaToDelete, setIdeaToDelete] = useState<string | null>(null);

  const [generatedIdeas, setGeneratedIdeas] = useState<Idea[]>([]);
  const [selectedIdeas, setSelectedIdeas] = useState<Idea[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  
  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/ideas");
      const data = await response.json();
      setIdeas(data);

      setUpdateIdeas(false);
    })();
  }, [updateIdeas]);

  useEffect(() => {
    (async () => {
      const response = await fetch("http://127.0.0.1:5001/idea_gens");
      const data = await response.json();
      setIdeaGens(data);

      setUpdateIdeaGens(false);
    })();
    
  }, [updateIdeaGens]);
  
  return (
    <Stack direction="row" sx={{ flexGrow: 1, height: "100%" }}>
      <NoScrollbarList>
        {ideas.map((idea) => 
          <ListItem
            key={idea.id}
            sx={{
              borderBottom: "1px solid",
              borderColor: "divider"
            }}
            secondaryAction={
              <Stack direction="row" spacing={2}>
                <IconButton edge="end" onClick={() => setIdeaToDelete(idea.id)}>
                  <DeleteIcon />
                </IconButton>
              </Stack>
            }
          >
            {idea.text}
          </ListItem>
          
      )}
      </NoScrollbarList>
      <Divider orientation="vertical" flexItem />
      <Stack sx={{ width: 400, flexShrink: 0}}>
        <Box padding={2}>
          <TextField label="id"
            fullWidth sx={{pb: 2}}
            value={ideaGen.id}
            onChange={(e) => setIdeaGen({...ideaGen, id: e.target.value})}
          />
          <TextField
            label="model"
            fullWidth
            sx={{pb: 2}}
            value={ideaGen.model}
            onChange={(e) => setIdeaGen({...ideaGen, model: e.target.value})} 
          />
          <Stack direction="row" pb={2} spacing={2}>
            <TextField
              label="n words"
              fullWidth
              value={ideaGen.n_words.toString()}
              onChange={(e) => {
                const nWords = parseInt(e.target.value);

                if (isNaN(nWords)) {
                  return;
                }

                setIdeaGen({...ideaGen, n_words: nWords})
              }}
            />
            <TextField
              label="n ideas"
              fullWidth
              value={ideaGen.n_ideas.toString()}
              onChange={(e) => {
                const nIdeas = parseInt(e.target.value);

                if (isNaN(nIdeas)) {
                  return;
                }

                setIdeaGen({...ideaGen, n_ideas: nIdeas})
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
            value={ideaGen.additional_instructions}
            onChange={(e) => setIdeaGen({...ideaGen, additional_instructions: e.target.value})}
          />
          <Stack direction="row" pt={2} spacing={2}>
            <Button
              variant="outlined"
              fullWidth
              disabled={isGenerating}
              onClick={async () => {
                setIsGenerating(true);

                try {

                  const response = await fetch("http://127.0.0.1:5001/generate_ideas", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify(ideaGen),
                  });
                  const data = await response.json();
                  setGeneratedIdeas(data.ideas);
                  setSelectedIdeas([]);

                } finally {
                  setIsGenerating(false);
                }
              }}
            >{isGenerating ? "generating" : "generate"}</Button>
            <Button 
              variant="outlined"
              fullWidth
              onClick={async () => {
                await fetch("http://127.0.0.1:5001/save_idea_gen", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify(ideaGen),
                });

                setUpdateIdeaGens(true);
              }}
            >save</Button>
          </Stack>
        </Box>
        <Divider />
        <NoScrollbarList>
          {ideaGens.map((ideaGen) => (
            <ListItem
              key={ideaGen.id}
              disablePadding
              secondaryAction={
                <IconButton
                  edge="end"
                  onClick={() => setIdeaGenToDelete(ideaGen.id)}
                ><DeleteIcon /></IconButton>
              }
            >
              <ListItemButton onClick={() => setIdeaGen(ideaGen)}>
                {ideaGen.id}
              </ListItemButton>
            </ListItem>
          ))}
        </NoScrollbarList>
      </Stack>
      <ConfirmDeleteDialog
        open={ideaGenToDelete !== null}
        onClose={() => setIdeaGenToDelete(null)}
        onConfirm={async () => {
          if (ideaGenToDelete) {
            await fetch("http://127.0.0.1:5001/delete_idea_gen", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ id: ideaGenToDelete }),
            });
            
            setUpdateIdeaGens(true);
            setIdeaGenToDelete(null);
          }
        }}
      />
      <ConfirmDeleteDialog
        open={ideaToDelete !== null}
        onClose={() => setIdeaToDelete(null)}
        onConfirm={async () => {
          if (ideaToDelete) {
            await fetch("http://127.0.0.1:5001/delete_idea", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ id: ideaToDelete }),
            });
            
            setUpdateIdeas(true);
            setIdeaToDelete(null);
          }
        }}
      />

      <Dialog
        open={generatedIdeas.length > 0}
        onClose={() => setGeneratedIdeas([])}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Generated Ideas</DialogTitle>
        <DialogContent>
          <List>
            {generatedIdeas.map((idea) => {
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
              await fetch("http://127.0.0.1:5001/save_ideas", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify(selectedIdeas),
              });
              
              setGeneratedIdeas([]);
              setSelectedIdeas([]);
              setUpdateIdeas(true);
            }}
          >
            save selected
          </Button>
        </DialogActions>
      </Dialog>

    </Stack>
  )
}