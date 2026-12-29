import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { DemoModeProvider } from "./lib/demoMode";
import { GameModeProvider } from "./lib/gameMode";
import "./index.css";
import "./stitch-skin.css";
import "./world-paper.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <DemoModeProvider>
        <GameModeProvider>
          <App />
        </GameModeProvider>
      </DemoModeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
