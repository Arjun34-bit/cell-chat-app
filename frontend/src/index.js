import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";
import { ChakraProvider, extendTheme } from "@chakra-ui/react";
import { BrowserRouter } from "react-router-dom";
import * as serviceWorkerRegistration from "./serviceWorkerRegistration";

import ChatProvider from "./Context/ChatProvider";

const theme = extendTheme({
  fonts: {
    heading: "Inter, sans-serif",
    body: "Inter, sans-serif",
  },
  colors: {
    brand: {
      50: "#F3F1FF",
      100: "#DBEAFE",
      500: "#3B82F6",
      600: "#2563EB",
      700: "#1D4ED8",
      900: "#172554",
    },
  },
  styles: {
    global: {
      body: {
        bg: "#F8F9FC",
        color: "#1D2433",
      },
      "*": { boxSizing: "border-box" },
      "*::placeholder": { color: "#94A3B8" },
    },
  },
  components: {
    Button: {
      baseStyle: { borderRadius: "10px", fontWeight: "600" },
      variants: {
        solid: { bg: "brand.600", color: "white", _hover: { bg: "brand.700" }, _focusVisible: { boxShadow: "0 0 0 3px rgba(81,67,205,.25)" } },
      },
    },
    Input: { baseStyle: { field: { borderRadius: "10px" } } },
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ChakraProvider theme={theme}>
    <BrowserRouter>
      <ChatProvider>
        <App />
      </ChatProvider>
    </BrowserRouter>
  </ChakraProvider>
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://cra.link/PWA
serviceWorkerRegistration.register();

// ReactDOM.render(
//   <ChakraProvider>
//     <BrowserRouter>
//       <ChatProvider>
//         <App />
//       </ChatProvider>
//     </BrowserRouter>
//   </ChakraProvider>,
//   document.getElementById("root")
// );
