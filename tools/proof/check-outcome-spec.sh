#!/bin/sh
set -eu

# The pinned launcher is provided by PDD Kit, never by the project.
proof_env="$(pdd-kit tool env)"
[ -n "$proof_env" ] || exit 125
eval "$proof_env"

proof_package=activities/drivers-ed
proof_source="$proof_package/src/domain/classification-outcome"
lsc gen --backend=lean "$proof_source.ts" || exit 125
lsc gen --backend=lean "$proof_source.test.ts" || exit 125

proof_lake="$(node --input-type=module <<'NODE'
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
const pin = readFileSync('activities/drivers-ed/lean-toolchain', 'utf8').trim();
const version = pin.split(':v')[1];
const tools = process.env.PDD_KIT_TOOLS_HOME || join(homedir(), '.pdd-kit', 'tools');
const name = pin.replaceAll('/', '--').replace(':', '---');
const homes = [process.env.ELAN_HOME || join(homedir(), '.elan'), join(tools, 'lean', version)];
const lake = homes.map(home => join(home, 'toolchains', name, 'bin', process.platform === 'win32' ? 'lake.exe' : 'lake')).find(existsSync);
if (!lake) process.exit(125);
process.stdout.write(lake);
NODE
)" || exit 125

proof_log="$(mktemp)"
trap 'rm -f "$proof_log"' EXIT
cd "$proof_package"
"$proof_lake" build '+«classification-outcome.test.proof»'
for proof_refute in src/domain/classification-outcome.refute.lean src/domain/classification-outcome.refute-accepted.lean; do
  if "$proof_lake" env lean "$proof_refute" >"$proof_log" 2>&1; then
    echo "FAIL: the contract proved a deliberately false claim in $proof_refute." >&2
    exit 1
  fi
  # A missing import or broken tool is not a successful refutation.
  if ! grep -F 'grind' "$proof_log" >/dev/null || ! grep -F 'failed' "$proof_log" >/dev/null; then
    cat "$proof_log" >&2
    exit 125
  fi
done
echo 'Contract examples passed; both deliberately false claims were rejected.'
