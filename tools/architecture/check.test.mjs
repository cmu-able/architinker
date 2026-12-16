import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import process from "node:process";
import test from "node:test";
import { URL, fileURLToPath } from "node:url";

const checker = fileURLToPath(new URL("./check.mjs", import.meta.url));
const config = JSON.stringify({
  compilerOptions: { moduleResolution: "Bundler" },
  include: ["src"],
});

function runCheck(t, extraFiles = {}) {
  const cwd = mkdtempSync(join(tmpdir(), "architinker-architecture-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const files = {
    "apps/learner/tsconfig.json": config,
    "apps/learner/vite.config.ts": "export {};",
    "apps/learner/src/main.ts": 'import "@architinker/drivers-ed";',
    "activities/drivers-ed/package.json": JSON.stringify({
      name: "@architinker/drivers-ed",
      exports: { ".": "./src/index.ts" },
    }),
    "activities/drivers-ed/tsconfig.json": config,
    "activities/drivers-ed/src/index.ts":
      'export { id } from "./domain/id.ts";',
    "activities/drivers-ed/src/domain/id.ts": 'export const id = "drivers-ed";',
    ...extraFiles,
  };

  for (const [path, content] of Object.entries(files)) {
    const file = join(cwd, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }

  const packages = join(cwd, "apps/learner/node_modules/@architinker");
  mkdirSync(packages, { recursive: true });
  symlinkSync(
    join(cwd, "activities/drivers-ed"),
    join(packages, "drivers-ed"),
    "junction",
  );

  const result = spawnSync(process.execPath, [checker], {
    cwd,
    encoding: "utf8",
  });
  assert.ifError(result.error);
  return result;
}

test("accepts the public activity import and activity-local domain imports", (t) => {
  const result = runCheck(t);
  assert.equal(result.status, 0, result.stderr);
});

test("rejects an activity importing learner configuration outside learner src", (t) => {
  const result = runCheck(t, {
    "activities/drivers-ed/src/invalid.ts":
      'import "../../../apps/learner/vite.config.ts";',
  });
  assert.equal(result.status, 1, result.stderr);
  assert.match(
    result.stderr,
    /depends on the learner shell via .*vite\.config\.ts/,
  );
});

test("rejects a shell import that bypasses the activity package export", (t) => {
  const result = runCheck(t, {
    "apps/learner/src/invalid.ts":
      'import "../../../activities/drivers-ed/src/domain/id.ts";',
  });
  assert.equal(result.status, 1, result.stderr);
  assert.match(
    result.stderr,
    /must use the public activity entry point for .*domain\/id\.ts/,
  );
});

test("rejects an external dependency in the domain", (t) => {
  const result = runCheck(t, {
    "activities/drivers-ed/src/domain/invalid.ts": 'import "react";',
  });
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /imports react outside the domain/);
});
