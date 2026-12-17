import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LearnerApp } from "./learner-app.tsx";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Learner root element is missing.");

createRoot(root).render(
  <StrictMode>
    <LearnerApp />
  </StrictMode>,
);
