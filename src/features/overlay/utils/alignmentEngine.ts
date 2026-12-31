export type Point={x:number;y:number};
export type FrameSize={width:number;height:number};
export type AlignmentResult={x:number;y:number;scale:number;rotation:number;flip:boolean};
export function calculateAlignment(a:Point,b:Point,c:Point,d:Point,frame:FrameSize):AlignmentResult{
 if(!(frame.width>0&&frame.height>0))throw new Error("Invalid camera frame.");
 const r=Math.hypot(b.x-a.x,b.y-a.y),t=Math.hypot(d.x-c.x,d.y-c.y);
 if(r<5||t<5)throw new Error("Select two points farther apart.");
 const scale=t/r,theta=Math.atan2(d.y-c.y,d.x-c.x)-Math.atan2(b.y-a.y,b.x-a.x);
 const cx=frame.width/2,cy=frame.height/2,rx=(a.x+b.x)/2-cx,ry=(a.y+b.y)/2-cy;
 const x=(c.x+d.x)/2-cx-scale*(rx*Math.cos(theta)-ry*Math.sin(theta));
 const y=(c.y+d.y)/2-cy-scale*(rx*Math.sin(theta)+ry*Math.cos(theta));
 return {x:x/frame.width*100,y:y/frame.height*100,scale:scale*100,rotation:((theta*180/Math.PI+180)%360+360)%360-180,flip:false};
}
