import { fileURLToPath } from "node:url";
import { loadBank } from "../../tools/content/drivers-ed.ts";

// Expectations come from validated authoring input, independently of the app's
// compiled bundle, filtering, and saved-session state.
export const { bank: authoredBank, taxonomy } = loadBank(
  fileURLToPath(new URL("../../content/drivers-ed/bank.yaml", import.meta.url)),
);
export const approvedQuestions = authoredBank.questions
  .filter((question) => question.status === "approved")
  .sort((left, right) =>
    left.id < right.id ? -1 : left.id > right.id ? 1 : 0,
  );
