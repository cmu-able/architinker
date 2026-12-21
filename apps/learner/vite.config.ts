import { fileURLToPath } from "node:url";
import type { DriversEdDevelopmentView } from "@architinker/drivers-ed";
import react from "@vitejs/plugin-react";
import type { ComponentProps } from "react";
import { defineConfig } from "vite";
import { buildBank, loadBank } from "../../tools/content/drivers-ed.ts";

function loadPreviewBank(bankPath: string, taxonomyPath: string) {
  const { bank } = loadBank(bankPath, taxonomyPath);
  const questions = ["synthetic-storage", "synthetic-cancellation"].map(
    (id) => {
      const question = bank.questions.find((question) => question.id === id);
      if (!question)
        throw new Error(`Missing Driver’s Ed preview question for ${id}.`);
      return question;
    },
  );
  return questions;
}

export default defineConfig(({ mode, isPreview }) => {
  const usesPreviewBuild = mode === "drivers-ed-preview";
  let questions: NonNullable<
    ComponentProps<typeof DriversEdDevelopmentView>["questions"]
  > = [];
  if (!isPreview) {
    const bankPath = fileURLToPath(
      new URL("../../content/drivers-ed/bank.yaml", import.meta.url),
    );
    const taxonomyPath = fileURLToPath(
      new URL("../../content/drivers-ed/taxonomy.yaml", import.meta.url),
    );
    const compiledQuestions = usesPreviewBuild
      ? loadPreviewBank(bankPath, taxonomyPath)
      : buildBank(bankPath, taxonomyPath).questions;
    questions = compiledQuestions.map(({ stages }) => ({ stages }));
  }

  return {
    base: "./",
    plugins: [react()],
    build: {
      outDir: usesPreviewBuild
        ? "node_modules/.cache/drivers-ed-preview"
        : "dist",
    },
    define: {
      __DRIVERS_ED_QUESTIONS__: JSON.stringify(questions),
    },
  };
});
