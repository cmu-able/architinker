import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { test } from "node:test";
import { parse, stringify } from "yaml";
import { qualityGuideV1 } from "../../../content/drivers-ed/quality-guide.ts";

test("the quality reference covers the corpus tree and exact practice vocabulary without dangling or cyclic links", () => {
  const entries = new Map(
    qualityGuideV1.entries.map((entry) => [entry.id, entry]),
  );
  assert.equal(
    entries.size,
    qualityGuideV1.entries.length,
    "entry IDs are unique",
  );
  const taxonomy = parse(
    readFileSync("content/drivers-ed/taxonomy.yaml", "utf8"),
  );
  for (const [id, definition] of Object.entries(taxonomy.qa_subtypes)) {
    assert.equal(
      entries.get(id)?.definition,
      definition,
      `shared definition for ${id}`,
    );
  }
  const tree = readFileSync("content/drivers-ed/CORPUS.md", "utf8")
    .split("```text\nQuality attributes\n")[1]
    ?.split("```")[0];
  assert.ok(tree, "the corpus has a navigable quality tree");
  const names = new Set(qualityGuideV1.entries.map((entry) => entry.name));
  for (const line of tree.trimEnd().split("\n")) {
    const name = line.split("── ")[1];
    assert.ok(names.has(name), `tree topic ${name} is available`);
  }
  for (const entry of entries.values()) {
    assert.ok(entry.definition.trim(), `${entry.id} has a definition`);
    for (const related of entry.related)
      assert.ok(entries.has(related), `${entry.id} links to ${related}`);
    const visited = new Set([entry.id]);
    let parent = entry.parent;
    while (parent) {
      assert.ok(entries.has(parent), `${entry.id} has an existing parent`);
      assert.ok(!visited.has(parent), `${entry.id} has no parent cycle`);
      visited.add(parent);
      parent = entries.get(parent).parent;
    }
  }
});

test("every quality reference entry includes a complete teaching lesson", () => {
  for (const entry of qualityGuideV1.entries) {
    const lesson = entry.lesson;
    assert.ok(lesson, `${entry.id} has a teaching lesson`);
    for (const field of [
      "stakeholder",
      "requirement",
      "distinction",
      "architecture",
      "tradeoff",
    ]) {
      assert.ok(lesson[field]?.trim(), `${entry.id} includes ${field}`);
    }
    assert.ok(lesson.questions.length > 0, `${entry.id} asks stakeholders`);
    for (const question of lesson.questions)
      assert.ok(question.trim(), `${entry.id} has no empty questions`);
    for (const field of [
      "source",
      "stimulus",
      "environment",
      "artifact",
      "response",
      "measure",
    ]) {
      assert.ok(
        lesson.scenario[field]?.trim(),
        `${entry.id} scenario includes ${field}`,
      );
    }
  }
});

function runContent(...args) {
  return spawnSync(process.execPath, ["tools/content/drivers-ed.ts", ...args], {
    encoding: "utf8",
  });
}

test("content validation accepts a complete YAML bank and diagnoses missing answer feedback", () => {
  const valid = runContent("validate", "content/drivers-ed/bank.yaml");
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /Validated \d+ question\(s\)/);

  const invalid = runContent(
    "validate",
    "tools/content/tests/fixtures/missing-feedback.yaml",
  );
  assert.equal(invalid.status, 1, invalid.stderr);
  assert.match(invalid.stderr, /missing-feedback\.yaml/);
  assert.match(invalid.stderr, /questions\.0\.stages\.0\.feedback\.QA/);
});

test("the bundle is byte-identical across input order and includes only approved questions", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "drivers-ed-test-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));

  const authored = parse(readFileSync("content/drivers-ed/bank.yaml", "utf8"));
  const draft = authored.questions.find(({ id }) => id === "synthetic-storage");
  assert.equal(draft?.status, "draft");
  const bankVersion = "synthetic-test";
  const approved = {
    ...draft,
    id: "synthetic-approved",
    status: "approved",
    review: { reviewer: "synthetic-test", date: "2000-01-01" },
  };

  const secondApproved = {
    ...approved,
    id: "synthetic-another",
  };

  const firstPath = join(directory, "first.yaml");
  const secondPath = join(directory, "second.yaml");
  const yamlOptions = { aliasDuplicateObjects: false };
  writeFileSync(
    firstPath,
    stringify(
      {
        bank_version: bankVersion,
        questions: [draft, approved, secondApproved],
      },
      yamlOptions,
    ),
  );
  writeFileSync(
    secondPath,
    stringify(
      {
        questions: [secondApproved, approved, draft],
        bank_version: bankVersion,
      },
      yamlOptions,
    ),
  );

  const first = runContent("build-bank", firstPath);
  const second = runContent("build-bank", secondPath);
  assert.equal(first.status, 0, first.stderr);
  assert.equal(second.status, 0, second.stderr);
  assert.equal(first.stdout, second.stdout);
  const bundle = JSON.parse(first.stdout);
  assert.equal(bundle.activity_id, "drivers-ed");
  assert.equal(bundle.bank_version, bankVersion);
  assert.equal(
    bundle.taxonomy.version,
    parse(readFileSync("content/drivers-ed/taxonomy.yaml", "utf8")).version,
  );
  assert.deepEqual(
    bundle.questions.map((question) => question.id),
    ["synthetic-another", "synthetic-approved"],
  );

  const rejected = runContent(
    "build-bank",
    "tools/content/tests/fixtures/missing-feedback.yaml",
  );
  assert.equal(rejected.status, 1, rejected.stderr);
  assert.match(rejected.stderr, /questions\.0\.stages\.0\.feedback\.QA/);
  assert.equal(rejected.stdout, "");
});

test("the approved bundle credits supported functional readings of quality statements", () => {
  const result = runContent("build-bank", "content/drivers-ed/bank.yaml");
  assert.equal(result.status, 0, result.stderr);
  const bundle = JSON.parse(result.stdout);
  for (const id of [
    "ar-053",
    "ar-067",
    "ar-068",
    "ar-073",
    "ar-092",
    "ar-098",
  ]) {
    const question = bundle.questions.find((question) => question.id === id);
    assert.ok(question, id);
    const stage = question.stages[0];
    assert.ok(
      [...stage.accepted, ...stage.defensible].includes("FR"),
      `${id} should credit its supported functional reading`,
    );
    assert.ok(stage.assumption_explanations.FR, id);
    assert.deepEqual(stage.feedback.FR.misconceptions, [], id);
    assert.ok(question.evidence_version >= 2, id);
  }

  const identifiers = bundle.questions.find(({ id }) => id === "ar-093");
  assert.deepEqual(identifiers.stages[0].accepted, ["FR"]);
  assert.ok(identifiers.stages[0].defensible.includes("TC"));
});

test("stakeholder wording with should appears in each classification", () => {
  const result = runContent("build-bank", "content/drivers-ed/bank.yaml");
  assert.equal(result.status, 0, result.stderr);
  const bundle = JSON.parse(result.stdout);
  for (const category of ["TC", "BC", "FR", "QA"]) {
    const examples = bundle.questions.filter(
      ({ stages: [stage] }) =>
        stage.accepted.length === 1 &&
        stage.accepted[0] === category &&
        stage.defensible.length === 0 &&
        /\bshould\b/i.test(stage.statement),
    );
    assert.ok(
      examples.length >= 2,
      `${category} needs independent examples using should without a competing credited category`,
    );
  }
});

test("the approved bank tags every quality reading using scenario-specific concerns", () => {
  const result = runContent("build-bank", "content/drivers-ed/bank.yaml");
  assert.equal(result.status, 0, result.stderr);
  const bundle = JSON.parse(result.stdout);
  const questions = new Map(
    bundle.questions.map((question) => [question.id, question]),
  );

  for (const question of bundle.questions) {
    const hasQualityReading = question.stages.some((stage) =>
      [...stage.accepted, ...stage.defensible].includes("QA"),
    );
    assert.equal(
      question.qa_subtypes.length > 0,
      hasQualityReading,
      question.id,
    );
  }

  for (const [id, tags] of [
    ["ar-064", ["freshness", "data-quality"]],
    ["ar-088", ["data-consistency", "data-quality"]],
    ["ar-072", ["reproducibility"]],
    ["ar-076", ["backward-compatibility", "modifiability"]],
    ["ar-079", ["battery-endurance", "energy-efficiency"]],
    ["ar-050", ["energy-efficiency"]],
    ["ar-051", ["integrability"]],
  ]) {
    for (const tag of tags) {
      assert.ok(questions.get(id).qa_subtypes.includes(tag), `${id}: ${tag}`);
      assert.ok(bundle.taxonomy.qa_subtypes[tag], tag);
    }
  }
  assert.ok(!questions.get("ar-072").qa_subtypes.includes("testability"));
  assert.ok(!questions.get("ar-076").qa_subtypes.includes("coexistence"));
  assert.ok(!questions.get("ar-079").qa_subtypes.includes("availability"));
});
