import { ChakraProvider } from "@chakra-ui/react";
import React from "react"
import ReactDOM from "react-dom/client"
import { RouterProvider } from "@tanstack/react-router"
import { router } from "./router"
import theme from "./theme"
import DevTools from "./components/DevTools";
import "@fontsource/koh-santepheap";
import "@fontsource/inter";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ChakraProvider  value={theme}>
       <RouterProvider router={router}  />
       <DevTools />
    </ChakraProvider >
  </React.StrictMode>,
)