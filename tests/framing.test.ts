import test from "node:test";
import assert from "node:assert/strict";
import {centerCrop,ratios,ratioValue} from "../src/features/camera/utils/framing.ts";
test("portrait crop uses centered camera pixels",()=>assert.deepEqual(centerCrop(1920,1080,"9:16"),{x:656,y:0,w:608,h:1080}));
test("all composition ratios remain within source",()=>{for(const [w,h] of [[1920,1080],[1080,1920],[640,480]])for(const r of ratios){const c=centerCrop(w,h,r);assert(c.x>=0&&c.y>=0&&c.x+c.w<=w&&c.y+c.h<=h);assert(Math.abs(c.w/c.h-ratioValue(r))<.01)}});
