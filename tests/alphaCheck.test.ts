import test from "node:test";
import assert from "node:assert/strict";
import { hasUsefulAlpha } from "../src/features/backgroundRemoval/utils/alphaCheck.ts";

test("a subject with transparent space is accepted", () => {
  assert.equal(hasUsefulAlpha(new Uint8ClampedArray([10,20,30,255,0,0,0,0])), true);
});
test("opaque JPG or fake checkerboard is rejected", () => {
  assert.equal(hasUsefulAlpha(new Uint8ClampedArray([200,200,200,255,100,100,100,255])), false);
});
test("empty transparent image is rejected", () => {
  assert.equal(hasUsefulAlpha(new Uint8ClampedArray([0,0,0,0,0,0,0,0])), false);
});
