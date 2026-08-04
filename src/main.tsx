import { ChakraProvider } from "@chakra-ui/react";
import React from "react"
import ReactDOM from "react-dom/client"
import { RouterProvider } from "@tanstack/react-router"
import { router } from "./router"
import theme from "./theme"
import "@fontsource/koh-santepheap";
import "@fontsource/inter";
import { BackupManager } from "./components/BackupManager";
import { registerSW } from "virtual:pwa-register";

registerSW({
  immediate: true,
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ChakraProvider  value={theme}>
       <RouterProvider router={router}  />
       <BackupManager />
       {/* <DevTools /> */}
    </ChakraProvider >
  </React.StrictMode>,
)