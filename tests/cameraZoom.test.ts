import test from "node:test";
import assert from "node:assert/strict";
import {zoomCrop} from "../src/features/camera/utils/framing.ts";
import {calculateAlignment} from "../src/features/overlay/utils/alignmentEngine.ts";
test("full portrait frame uses actual viewport aspect",()=>assert.deepEqual(zoomCrop(1080,1920,9/16,1),{x:0,y:0,w:1080,h:1920}));
test("digital zoom crops the same centered area shown by preview",()=>assert.deepEqual(zoomCrop(1920,1080,16/9,2),{x:480,y:270,w:960,h:540}));
test("40x zoom is bounded to valid pixels",()=>{const r=zoomCrop(1920,1080,9/16,40);assert(r.w>=1&&r.h>=1&&r.x+r.w<=1920&&r.y+r.h<=1080)});
test("alignment scales and shifts the two subject anchors",()=>{const r=calculateAlignment({x:50,y:30},{x:50,y:70},{x:60,y:20},{x:60,y:80},{width:100,height:100});assert.equal(r.scale,150);assert.equal(r.x,10);assert.equal(r.y,0);assert.equal(r.rotation,0)});
