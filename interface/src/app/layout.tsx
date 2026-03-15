"use client";

import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Stack from "@mui/material/Stack";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import Divider from "@mui/material/Divider";
import theme from './theme';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <Stack direction="row" sx={{height: "100vh"}}>
              <List>
                <ListItemButton sx={{pl: 3, pr: 3}} href="ideas">Ideas</ListItemButton>
                <Divider />
                <ListItemButton sx={{pl: 3, pr: 3}} href="scripts">Scripts</ListItemButton>
                <Divider />
                <ListItemButton sx={{pl: 3, pr: 3}} href="videos">Videos</ListItemButton>
                <Divider />
              </List>
              <Divider orientation="vertical" flexItem />
              {children}
            </Stack>
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}