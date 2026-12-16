import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import { test } from "node:test";
import { parse, stringify } from "yaml";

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
  assert.equal(bundle.taxonomy.version, 1);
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
