import { fileURLToPath } from "node:url";
import type { DriversEdDevelopmentView } from "@architinker/drivers-ed";
import react from "@vitejs/plugin-react";
import type { ComponentProps } from "react";
import { defineConfig } from "vite";
import { buildBank, loadBank } from "../../tools/content/drivers-ed.ts";

export default defineConfig(({ mode, isPreview }) => {
  const usesPreviewBuild = mode === "drivers-ed-preview";
  let stages: ComponentProps<typeof DriversEdDevelopmentView>["stages"];
  if (!isPreview) {
    const bankPath = fileURLToPath(
      new URL("../../content/drivers-ed/bank.yaml", import.meta.url),
    );
    const taxonomyPath = fileURLToPath(
      new URL("../../content/drivers-ed/taxonomy.yaml", import.meta.url),
    );
    if (usesPreviewBuild) {
      const { bank } = loadBank(bankPath, taxonomyPath);
      stages = ["synthetic-storage", "synthetic-cancellation"].map((id) => {
        const stage = bank.questions.find((question) => question.id === id)
          ?.stages[0];
        if (!stage)
          throw new Error(`Missing Driver’s Ed preview stage for ${id}.`);
        return stage;
      });
    } else {
      const { questions } = buildBank(bankPath, taxonomyPath);
      // M1 practices the initial stage of each question. M2 adds contextual stages.
      stages = questions.flatMap((question) => question.stages.slice(0, 1));
    }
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
      __DRIVERS_ED_STAGES__: JSON.stringify(stages) ?? "undefined",
    },
  };
});
