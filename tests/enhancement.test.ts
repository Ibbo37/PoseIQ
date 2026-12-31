import test from "node:test";
import assert from "node:assert/strict";
import { neutral, autoSettings, processPixels } from "../src/features/enhancement/utils/enhancementEngine.ts";
test("neutral preserves RGB and alpha",()=>{const d=new Uint8ClampedArray([25,110,220,255]);processPixels(d,neutral);assert.deepEqual([...d],[25,110,220,255])});
test("dark scene receives positive exposure",()=>{assert.ok(autoSettings(new Uint8ClampedArray([25,25,25,255])).exposure>0)});
test("black and white removes colour without changing alpha",()=>{const d=new Uint8ClampedArray([255,0,0,123]);processPixels(d,{...neutral,saturation:-100});assert.equal(d[0],d[1]);assert.equal(d[1],d[2]);assert.equal(d[3],123)});
