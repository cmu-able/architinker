import { fileURLToPath } from "node:url";
import type { DriversEdDevelopmentView } from "@architinker/drivers-ed";
import react from "@vitejs/plugin-react";
import type { ComponentProps } from "react";
import { defineConfig } from "vite";
import { loadBank } from "../../tools/content/drivers-ed.ts";

export default defineConfig(({ command, mode, isPreview }) => {
  const usesPreviewBuild = mode === "drivers-ed-preview";
  let previewStage: ComponentProps<typeof DriversEdDevelopmentView>["stage"];
  if (!isPreview && (command === "serve" || usesPreviewBuild)) {
    const bankPath = new URL(
      "../../content/drivers-ed/bank.yaml",
      import.meta.url,
    );
    const { bank } = loadBank(
      fileURLToPath(bankPath),
      fileURLToPath(new URL("taxonomy.yaml", bankPath)),
    );
    // shortcut: expose one synthetic stage until the approved bank is wired in.
    previewStage = bank.questions.find(
      (question) => question.id === "synthetic-storage",
    )?.stages[0];
    if (!previewStage)
      throw new Error("Missing the Driver’s Ed preview stage.");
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
      __DRIVERS_ED_PREVIEW_STAGE__: JSON.stringify(previewStage) ?? "undefined",
    },
  };
});
