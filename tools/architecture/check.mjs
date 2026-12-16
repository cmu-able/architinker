/**
 * Enforces ADR 0002 for the learner shell and Driver’s Ed. The shell imports
 * Driver’s Ed through its package entry point, the activity stays independent
 * of the shell, and domain modules import only other domain modules.
 *
 * Resolve imports with each project’s TypeScript configuration so aliases and
 * relative paths are checked against their actual targets. Report violations
 * together and exit nonzero. The separate domain type check in
 * `pnpm check:architecture` catches browser and Node globals.
 */
import console from "node:console";
import { globSync, readFileSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import process from "node:process";
import ts from "typescript";

const learner = resolve("apps/learner");
const activity = resolve("activities/drivers-ed");
const domain = resolve(activity, "src/domain");
const publicEntry = resolve(activity, "src/index.ts");
const activityPackage = "@architinker/drivers-ed";
const shellPackage = "@architinker/learner";

// Relative path segments distinguish descendants from siblings with the same prefix.
function isInside(directory, file) {
  const path = relative(directory, file);
  return !isAbsolute(path) && path !== ".." && !path.startsWith(`..${sep}`);
}

// Keep the import spelling for package rules and the resolved path for file boundaries.
// The spelling also lets us flag direct imports that package exports prevent from resolving.
function importsFrom(project) {
  const config = ts.getParsedCommandLineOfConfigFile(
    resolve(project, "tsconfig.json"),
    {},
    {
      ...ts.sys,
      onUnRecoverableConfigFileDiagnostic(diagnostic) {
        throw new Error(
          ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
        );
      },
    },
  );
  const dependencies = [];
  for (const path of globSync(["src/**/*.ts", "src/**/*.tsx"], {
    cwd: project,
  })) {
    const file = resolve(project, path);
    const source = ts.preProcessFile(readFileSync(file, "utf8"), true, true);
    for (const { fileName: id } of source.importedFiles) {
      const { resolvedModule } = ts.resolveModuleName(
        id,
        file,
        config.options,
        ts.sys,
      );
      dependencies.push({ file, id, target: resolvedModule?.resolvedFileName });
    }
  }
  return dependencies;
}

const violations = [];
let usesPublicEntry = false;
for (const { file, id, target } of importsFrom(learner)) {
  if (id === activityPackage && target === publicEntry) {
    usesPublicEntry = true;
  } else if (
    id === activityPackage ||
    id.startsWith(`${activityPackage}/`) ||
    (target && isInside(activity, target))
  ) {
    violations.push(
      `${relative(".", file)} must use the public activity entry point for ${id}`,
    );
  }
}
if (!usesPublicEntry) {
  violations.push(
    `The learner shell must import ${activityPackage} through its public entry point`,
  );
}

for (const { file, id, target } of importsFrom(activity)) {
  if (
    id === shellPackage ||
    id.startsWith(`${shellPackage}/`) ||
    (target && isInside(learner, target))
  ) {
    violations.push(
      `${relative(".", file)} depends on the learner shell via ${id}`,
    );
  }
  if (
    isInside(domain, file) &&
    !(id.startsWith(".") && target && isInside(domain, target))
  ) {
    violations.push(`${relative(".", file)} imports ${id} outside the domain`);
  }
}

if (violations.length) {
  console.error(violations.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Architecture boundaries passed.");
}
