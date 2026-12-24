import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ChristmasNote } from "./christmas-note";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ChristmasNote />
  </StrictMode>,
);
