import console from "node:console";
import { readFileSync } from "node:fs";
import process from "node:process";
import { parse } from "yaml";
import * as z from "zod";
import { bankSchema, taxonomySchema } from "../../content/drivers-ed/schema.ts";

const defaultBank = "content/drivers-ed/bank.yaml";

function readYaml<T>(path: string, schema: z.ZodType<T>): T {
  let source: unknown;
  try {
    source = parse(readFileSync(path, "utf8"), { maxAliasCount: 0 });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${path}: ${message}`, { cause: error });
  }

  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues
        .map((issue) => `${path}: ${issue.path.join(".")}: ${issue.message}`)
        .join("\n"),
    );
  }
  return parsed.data;
}

export function loadBank(
  bankPath: string,
  taxonomyPath = "content/drivers-ed/taxonomy.yaml",
) {
  const bank = readYaml(bankPath, bankSchema);
  const taxonomy = readYaml(taxonomyPath, taxonomySchema);
  const errors: string[] = [];
  const bankError = (path: string, message: string) =>
    errors.push(`${bankPath}: ${path}: ${message}`);

  for (const [id, concept] of Object.entries(taxonomy.concepts)) {
    for (const misconception of concept.misconceptions) {
      if (!Object.hasOwn(taxonomy.misconceptions, misconception)) {
        errors.push(
          `${taxonomyPath}: concepts.${id}.misconceptions: unknown ID ${misconception}`,
        );
      }
    }
  }

  const questions = new Map(
    bank.questions.map((question) => [question.id, question]),
  );
  if (questions.size !== bank.questions.length) {
    bankError("questions", "question IDs must be unique");
  }

  function checkReferences(
    path: string,
    ids: string[],
    definitions: Record<string, unknown>,
  ) {
    for (const id of ids) {
      if (!Object.hasOwn(definitions, id)) bankError(path, `unknown ID ${id}`);
    }
  }

  for (const [index, question] of bank.questions.entries()) {
    const path = `questions.${index}`;
    const {
      revision,
      evidence_version: evidence,
      change_kind: change,
    } = question;
    if (
      evidence > revision ||
      (change === "initial" && revision !== 1) ||
      (change === "editorial" && evidence >= revision) ||
      (change === "substantive" && evidence < 2)
    ) {
      bankError(
        path,
        "revision and evidence_version conflict with change_kind",
      );
    }
    if (
      (question.status === "reviewed" || question.status === "approved") &&
      !question.review
    ) {
      bankError(
        `${path}.review`,
        "reviewed and approved questions require review metadata",
      );
    }

    checkReferences(`${path}.concepts`, question.concepts, taxonomy.concepts);
    checkReferences(
      `${path}.qa_subtypes`,
      question.qa_subtypes,
      taxonomy.qa_subtypes,
    );

    if (
      new Set(question.stages.map((stage) => stage.id)).size !==
      question.stages.length
    ) {
      bankError(`${path}.stages`, "stage IDs must be unique within a question");
    }
    for (const [index, stage] of question.stages.entries()) {
      const stagePath = `${path}.stages.${index}`;
      const labels = [...stage.accepted, ...stage.defensible];
      if (new Set(labels).size !== labels.length) {
        bankError(
          stagePath,
          "accepted and defensible labels must be unique and disjoint",
        );
      }
      if (index > 0) {
        if (!stage.additional_context) {
          bankError(
            `${stagePath}.additional_context`,
            "subsequent stages must reveal context",
          );
        }
        if (!Object.keys(stage.assumption_explanations ?? {}).length) {
          bankError(
            `${stagePath}.assumption_explanations`,
            "subsequent stages require an explanation",
          );
        }
      }
      for (const [category, feedback] of Object.entries(stage.feedback)) {
        checkReferences(
          `${stagePath}.feedback.${category}.misconceptions`,
          feedback.misconceptions,
          taxonomy.misconceptions,
        );
      }
      for (const id of stage.related_questions) {
        const related = questions.get(id);
        if (!related) {
          bankError(`${stagePath}.related_questions`, `unknown question ${id}`);
        } else if (
          question.status === "approved" &&
          related.status !== "approved"
        ) {
          bankError(
            `${stagePath}.related_questions`,
            `${id} is unavailable in the approved bundle`,
          );
        }
      }
    }
  }

  if (errors.length) throw new Error(errors.join("\n"));
  return { bank, taxonomy };
}

export function buildBank(bankPath: string, taxonomyPath?: string) {
  const { bank, taxonomy } = loadBank(bankPath, taxonomyPath);
  return {
    activity_id: "drivers-ed",
    bank_version: bank.bank_version,
    taxonomy,
    questions: bank.questions
      .filter((question) => question.status === "approved")
      .sort((first, second) => (first.id < second.id ? -1 : 1)),
  };
}

function sortedKeys(_key: string, value: unknown) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return value;
  }
  const entries: [string, unknown][] = Object.entries(value);
  entries.sort(([first], [second]) => (first < second ? -1 : 1));
  return Object.fromEntries(entries);
}

function run(args: string[]) {
  const [command, argument, ...extra] = args;
  if (!extra.length && command === "schema") {
    const schema =
      argument === "bank"
        ? bankSchema
        : argument === "taxonomy"
          ? taxonomySchema
          : undefined;
    if (schema) {
      console.log(
        JSON.stringify(z.toJSONSchema(schema, { io: "input" }), null, 2),
      );
      return;
    }
  }
  if (!extra.length && (command === "validate" || command === "build-bank")) {
    const path = argument ?? defaultBank;
    if (command === "validate") {
      const { bank } = loadBank(path);
      console.log(`Validated ${bank.questions.length} question(s) in ${path}.`);
    } else {
      console.log(JSON.stringify(buildBank(path), sortedKeys, 2));
    }
    return;
  }
  throw new Error(
    "Usage: drivers-ed.ts validate|build-bank [bank.yaml] or schema bank|taxonomy",
  );
}

if (import.meta.main) {
  try {
    run(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
