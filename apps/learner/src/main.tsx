import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LearnerApp } from "./learner-app.tsx";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LearnerApp />
  </StrictMode>,
);
