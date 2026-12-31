import {useCallback,useEffect,useRef,useState} from "react";
export function useCountdown(){
 const [seconds,setSeconds]=useState(0);
 const interval=useRef<ReturnType<typeof setInterval>|null>(null);
 const cancel=useCallback(()=>{if(interval.current!==null)clearInterval(interval.current);interval.current=null;setSeconds(0)},[]);
 useEffect(()=>()=>{if(interval.current!==null)clearInterval(interval.current)},[]);
 function start(delay:number,action:()=>void){
  if(interval.current!==null)return;
  if(!delay){action();return}
  let remaining=delay;setSeconds(remaining);
  interval.current=setInterval(()=>{remaining--;setSeconds(remaining);if(remaining<=0){if(interval.current!==null)clearInterval(interval.current);interval.current=null;action()}},1000)
 }
 return {seconds,start,cancel};
}
