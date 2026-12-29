import { fileURLToPath } from "node:url";
import type {
  DriversEdDevelopmentView,
  QualityGuideContent,
} from "@architinker/drivers-ed";
import { minimal2023Preset } from "@vite-pwa/assets-generator/config";
import react from "@vitejs/plugin-react";
import type { ComponentProps } from "react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { guidedDistinctionsV1 } from "../../content/drivers-ed/guided-practice.ts";
import { qualityGuideV1 } from "../../content/drivers-ed/quality-guide.ts";
import { buildBank, loadBank } from "../../tools/content/drivers-ed.ts";

const reference: QualityGuideContent = qualityGuideV1;

function loadPreviewBank(bankPath: string, taxonomyPath: string) {
  const { bank, taxonomy } = loadBank(bankPath, taxonomyPath);
  const questions = ["synthetic-storage", "synthetic-cancellation"].map(
    (id) => {
      const question = bank.questions.find((question) => question.id === id);
      if (!question)
        throw new Error(`Missing Driver’s Ed preview question for ${id}.`);
      return question;
    },
  );
  return { questions, taxonomy, bank_version: bank.bank_version };
}

function instructorReportLink(template: string | undefined) {
  if (!template) return;

  const url = URL.parse(template);
  const referenceField =
    url &&
    [...url.searchParams].find(
      ([name, value]) =>
        /^entry\.\d+$/.test(name) && value === "PILOT_QUESTION_REFERENCE",
    )?.[0];
  if (
    !url ||
    url.origin !== "https://docs.google.com" ||
    !/^\/forms\/d\/e\/[\w-]+\/viewform$/.test(url.pathname) ||
    !referenceField
  ) {
    throw new Error(
      "DRIVERS_ED_REPORT_FORM must be a Google Forms prefilled responder link with a PILOT_QUESTION_REFERENCE field.",
    );
  }

  return (reference: string) => {
    const responder = new URL(url.pathname, url.origin);
    responder.searchParams.set("usp", "pp_url");
    responder.searchParams.set(referenceField, reference);
    return responder.href;
  };
}

export default defineConfig(({ mode, isPreview, command }) => {
  const usesPreviewBuild = mode === "drivers-ed-preview";
  let questions: NonNullable<
    ComponentProps<typeof DriversEdDevelopmentView>["questions"]
  > = [];
  let guide: NonNullable<
    ComponentProps<typeof DriversEdDevelopmentView>["guide"]
  > = [];
  let bankVersion = "unavailable";
  if (!isPreview) {
    const bankPath = fileURLToPath(
      new URL("../../content/drivers-ed/bank.yaml", import.meta.url),
    );
    const taxonomyPath = fileURLToPath(
      new URL("../../content/drivers-ed/taxonomy.yaml", import.meta.url),
    );
    const bundle = usesPreviewBuild
      ? loadPreviewBank(bankPath, taxonomyPath)
      : buildBank(bankPath, taxonomyPath);
    bankVersion = bundle.bank_version;
    const reportLink = instructorReportLink(process.env.DRIVERS_ED_REPORT_FORM);
    questions = bundle.questions.map((question) => {
      const {
        id,
        revision,
        evidence_version,
        domain,
        stages,
        concepts,
        qa_subtypes,
      } = question;
      if (!reportLink)
        return {
          id,
          revision,
          evidence_version,
          domain,
          stages,
          concepts,
          qa_subtypes,
        };

      const withReport = (stage: (typeof stages)[number]) => {
        const reference = `${id} · rev ${revision} · stage ${stage.id} · bank ${bundle.bank_version} · accepted ${stage.accepted.join(", ")}`;
        const report = [stage.additional_context, stage.statement, reference]
          .filter(Boolean)
          .join("\n\n");
        return { ...stage, instructorReportUrl: reportLink(report) };
      };

      const [opening, ...later] = stages;
      return {
        id,
        revision,
        evidence_version,
        domain,
        stages: [withReport(opening), ...later.map(withReport)],
        concepts,
        qa_subtypes,
      };
    });
    guide = guidedDistinctionsV1.flatMap((id) => {
      const concept = bundle.taxonomy.concepts[id];
      if (!concept)
        throw new Error(`Unknown Driver’s Ed guided distinction: ${id}.`);
      return questions.some((question) => question.concepts.includes(id))
        ? [{ id, definition: concept.definition }]
        : [];
    });
  }

  return {
    base: "./",
    plugins: [
      react(),
      VitePWA({
        registerType: "prompt",
        injectRegister: false,
        pwaAssets: {
          preset: {
            ...minimal2023Preset,
            transparent: { ...minimal2023Preset.transparent, padding: 0 },
            maskable: { ...minimal2023Preset.maskable, padding: 0 },
            apple: { ...minimal2023Preset.apple, padding: 0 },
          },
          image: "public/icon.svg",
        },
        manifest: {
          id: "./",
          name: "ArchiTinker",
          short_name: "ArchiTinker",
          description: "Software architecture practice with Driver’s Ed.",
          start_url: "./",
          scope: "./",
          display: "standalone",
          theme_color: "#163b4a",
          background_color: "#ffffff",
        },
        workbox: {
          globPatterns: ["**/*.{html,js,css,png,svg,ico}"],
          cleanupOutdatedCaches: true,
          skipWaiting: false,
          clientsClaim: false,
          navigateFallback: "index.html",
        },
      }),
    ],
    build: {
      outDir: usesPreviewBuild
        ? "node_modules/.cache/drivers-ed-preview"
        : "dist",
    },
    define: {
      __PWA_ENABLED__: JSON.stringify(command === "build"),
      __DRIVERS_ED_QUESTIONS__: JSON.stringify(questions),
      __DRIVERS_ED_GUIDE__: JSON.stringify(guide),
      __DRIVERS_ED_REFERENCE__: JSON.stringify(reference),
      __DRIVERS_ED_BANK_VERSION__: JSON.stringify(bankVersion),
    },
  };
});
