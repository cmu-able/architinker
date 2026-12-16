import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import test from "node:test";
import ts from "typescript";
import { activityId } from "../src/domain/activity.ts";

const activitySource = resolve(import.meta.dirname, "../src");
const domainSource = resolve(activitySource, "domain");
const learnerSource = resolve(import.meta.dirname, "../../../apps/learner/src");
const publicEntry = resolve(activitySource, "index.ts");

function isInside(directory, file) {
  const path = relative(directory, file);
  return !isAbsolute(path) && path !== ".." && !path.startsWith(`..${sep}`);
}

function importsFrom(directory) {
  const dependencies = [];
  for (const path of globSync(["**/*.ts", "**/*.tsx"], { cwd: directory })) {
    const file = resolve(directory, path);
    const source = ts.preProcessFile(readFileSync(file, "utf8"), true, true);
    for (const reference of source.importedFiles) {
      const id = reference.fileName;
      const { resolvedModule } = ts.resolveModuleName(
        id,
        file,
        { moduleResolution: ts.ModuleResolutionKind.Bundler },
        ts.sys,
      );
      dependencies.push({ file, id, target: resolvedModule?.resolvedFileName });
    }
  }
  return dependencies;
}

test("Driver’s Ed keeps its stable activity ID", () => {
  assert.equal(activityId, "drivers-ed");
});

test("the activity domain imports only its own modules", () => {
  for (const { file, id, target } of importsFrom(domainSource)) {
    assert.ok(
      id.startsWith(".") && target && isInside(domainSource, target),
      `${file} imports ${id} outside the domain`,
    );
  }
});

test("the learner shell and Driver’s Ed communicate through the public entry point", () => {
  const shellImports = importsFrom(learnerSource);
  assert.ok(
    shellImports.some(
      ({ id, target }) =>
        id === "@architinker/drivers-ed" && target === publicEntry,
    ),
  );
  for (const { file, id, target } of shellImports) {
    const referencesActivity =
      id.startsWith("@architinker/drivers-ed/") ||
      (target && isInside(activitySource, target));
    if (referencesActivity) {
      assert.equal(
        id,
        "@architinker/drivers-ed",
        `${file} must use the public activity entry point`,
      );
    }
  }

  for (const { file, id, target } of importsFrom(activitySource)) {
    assert.ok(
      !id.startsWith("@architinker/learner") &&
        !(target && isInside(learnerSource, target)),
      `${file} depends on the learner shell via ${id}`,
    );
  }
});
