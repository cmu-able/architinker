import { fileURLToPath } from "node:url";
import type { DriversEdDevelopmentView } from "@architinker/drivers-ed";
import react from "@vitejs/plugin-react";
import type { ComponentProps } from "react";
import { defineConfig } from "vite";
import { loadBank } from "../../tools/content/drivers-ed.ts";

export default defineConfig(({ command, mode, isPreview }) => {
  const usesPreviewBuild = mode === "drivers-ed-preview";
  let previewStages: ComponentProps<typeof DriversEdDevelopmentView>["stages"];
  if (!isPreview && (command === "serve" || usesPreviewBuild)) {
    const bankPath = new URL(
      "../../content/drivers-ed/bank.yaml",
      import.meta.url,
    );
    const { bank } = loadBank(
      fileURLToPath(bankPath),
      fileURLToPath(new URL("taxonomy.yaml", bankPath)),
    );
    // shortcut: use two synthetic questions until the approved bank is wired in.
    previewStages = ["synthetic-storage", "synthetic-cancellation"].map(
      (id) => {
        const stage = bank.questions.find((question) => question.id === id)
          ?.stages[0];
        if (!stage)
          throw new Error(`Missing Driver’s Ed preview stage for ${id}.`);
        return stage;
      },
    );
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
      __DRIVERS_ED_PREVIEW_STAGES__:
        JSON.stringify(previewStages) ?? "undefined",
    },
  };
});
