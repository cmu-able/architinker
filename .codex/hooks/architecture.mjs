import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  lstatSync,
  readFileSync,
  readlinkSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

const boundaryPaths = [
  "apps/learner/src",
  "apps/learner/package.json",
  "apps/learner/tsconfig.json",
  "activities/drivers-ed/src",
  "activities/drivers-ed/package.json",
  "activities/drivers-ed/tsconfig.json",
  "activities/drivers-ed/tsconfig.domain.json",
  "tools/architecture/check.mjs",
  "tsconfig.base.json",
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
];

function fingerprint(root) {
  const files = execFileSync(
    "git",
    [
      "ls-files",
      "-z",
      "--cached",
      "--others",
      "--exclude-standard",
      "--",
      ...boundaryPaths,
    ],
    {
      cwd: root,
      encoding: "utf8",
    },
  );
  const hash = createHash("sha256");
  for (const file of new Set(files.split("\0").filter(Boolean))) {
    const path = join(root, file);
    hash.update(file).update("\0");
    const info = lstatSync(path, { throwIfNoEntry: false });
    if (info?.isSymbolicLink()) {
      hash.update("link\0").update(readlinkSync(path));
    } else if (info?.isFile()) {
      hash.update("file\0").update(readFileSync(path));
    }
    hash.update("\0");
  }
  return hash.digest("hex");
}

function run({ cwd, session_id, hook_event_name, stop_hook_active }) {
  if (!session_id || !["UserPromptSubmit", "Stop"].includes(hook_event_name)) {
    return {};
  }

  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], {
    cwd,
    encoding: "utf8",
  }).trim();
  const key = createHash("sha256")
    .update(root)
    .update("\0")
    .update(session_id)
    .digest("hex");
  const snapshot = join(tmpdir(), `architinker-architecture-${key}`);

  if (hook_event_name === "UserPromptSubmit") {
    rmSync(snapshot, { force: true });
    writeFileSync(snapshot, fingerprint(root), { mode: 0o600, flag: "wx" });
    return {};
  }

  const before = lstatSync(snapshot, { throwIfNoEntry: false })?.isFile()
    ? readFileSync(snapshot, "utf8")
    : undefined;
  rmSync(snapshot, { force: true });
  if (stop_hook_active || !before || before === fingerprint(root)) {
    return {};
  }

  const check = spawnSync("pnpm", ["check:architecture"], {
    cwd: root,
    encoding: "utf8",
    timeout: 12_000,
  });
  if (check.status === 0) {
    return {};
  }
  if (check.error) {
    return {
      systemMessage: `Architecture hook could not run pnpm check:architecture: ${check.error.message}`,
    };
  }

  const output = [check.stderr, check.stdout].filter(Boolean).join("\n").trim();
  return {
    decision: "block",
    reason: `Review the architecture check failure, correct any violations in scope, and report the result.\n\n${output.slice(0, 4000)}`,
  };
}

let response;
try {
  response = run(JSON.parse(readFileSync(0, "utf8")));
} catch (error) {
  response = {
    systemMessage: `Architecture hook could not check this turn: ${error.message}`,
  };
}
process.stdout.write(`${JSON.stringify(response)}\n`);
