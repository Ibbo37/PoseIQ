export const ratios = ["Full","3:4","4:3","9:16","1:1","16:9"] as const;
export type Ratio = typeof ratios[number];
export function ratioValue(ratio:Ratio){if(ratio==="Full")return 3/4;const [w,h]=ratio.split(":").map(Number);return w/h;}
export function centerCrop(width:number,height:number,ratio:Ratio){return zoomCrop(width,height,ratioValue(ratio),1)}
export function zoomCrop(width:number,height:number,aspect:number,zoom=1){
 const z=Math.max(1,zoom);
 const baseW=Math.min(width, height*aspect),baseH=Math.min(height,width/aspect);
 const w=Math.max(1,Math.round(baseW/z)),h=Math.max(1,Math.round(baseH/z));
 return {x:Math.floor((width-w)/2),y:Math.floor((height-h)/2),w,h};
}
