import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
import test from "node:test";
import { URL, fileURLToPath } from "node:url";

const handler = fileURLToPath(
  new URL("../../.codex/hooks/architecture.mjs", import.meta.url),
);

function session(t) {
  const cwd = mkdtempSync(join(tmpdir(), "architinker-hook-test-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = spawnSync("git", ["init", "--quiet"], { cwd, encoding: "utf8" });
  assert.equal(git.status, 0, git.stderr);

  const source = join(cwd, "apps/learner/src");
  mkdirSync(source, { recursive: true });
  writeFileSync(join(source, "probe.ts"), "export {};");
  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify({
      scripts: {
        "check:architecture":
          "node -e \"console.error('fixture boundary failure'); process.exit(1)\"",
      },
    }),
  );

  const sessionId = randomUUID();
  return {
    editSource: (value = true) =>
      writeFileSync(
        join(source, "probe.ts"),
        `export const changed = ${value};`,
      ),
    editDocs: () =>
      writeFileSync(join(cwd, "README.md"), "# Read-only architecture\n"),
    send(event, alreadyContinued = false) {
      const result = spawnSync(process.execPath, [handler], {
        cwd: source,
        encoding: "utf8",
        input: JSON.stringify({
          cwd: source,
          session_id: sessionId,
          hook_event_name: event,
          stop_hook_active: alreadyContinued,
        }),
      });
      assert.ifError(result.error);
      assert.equal(result.status, 0, result.stderr);
      return JSON.parse(result.stdout);
    },
  };
}

test("a relevant edit surfaces the architecture diagnostic for one continuation", (t) => {
  const hook = session(t);
  assert.deepEqual(hook.send("UserPromptSubmit"), {});
  hook.editSource();
  const response = hook.send("Stop");
  assert.equal(response.decision, "block");
  assert.match(response.reason, /fixture boundary failure/);

  hook.send("UserPromptSubmit");
  hook.editSource(false);
  assert.deepEqual(hook.send("Stop", true), {});
});

test("documentation edits and pre-existing source edits do not trigger the check", (t) => {
  const hook = session(t);
  hook.editSource();
  hook.send("UserPromptSubmit");
  hook.editDocs();
  assert.deepEqual(hook.send("Stop"), {});
});
