import List from "@mui/material/List";
import React from "react";

export default function NoScrollbarList({
  children,
}: {
  children: React.ReactNode;
}) {

    return <List sx={{
        overflowY: 'auto', 
        flexGrow: 1,
        scrollbarWidth: 'none', // Firefox
        msOverflowStyle: 'none', // IE and Edge
        '&::-webkit-scrollbar': {
          display: 'none', // Chrome, Safari and Opera
        }
      }}>
        {children}
      </List>

}