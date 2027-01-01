import assert from "node:assert/strict";
import test from "node:test";
import { activityId } from "../src/domain/activity.ts";

test("Drivers Ed keeps its stable activity ID", () => {
  assert.equal(activityId, "drivers-ed");
});
