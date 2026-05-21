import React from "react";
import ReactDOM from "react-dom/client";
import { ChakraProvider } from "@chakra-ui/react";
import { AuthProvider } from "../contexts/AuthContext";
import AppUI from "../features/ui/AppUI";
import "./index.css";

const rootElement = document.getElementById("root");
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <ChakraProvider>
        <AuthProvider>
          <AppUI />
        </AuthProvider>
      </ChakraProvider>
    </React.StrictMode>,
  );
}
