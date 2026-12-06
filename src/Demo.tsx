import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
export const Demo = () => {
  const f = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const enter = (offset: number) => interpolate(f, [offset, offset+28], [0, 1], {extrapolateLeft:'clamp', extrapolateRight:'clamp'});
  const p = f/(durationInFrames-1);
  return <AbsoluteFill style={{background:'#0b0a09',color:'#f1cb86',fontFamily:'Arial, sans-serif',overflow:'hidden'}}>
    <Audio src={staticFile('narration.mp3')} trimAfter={432} volume={(frame)=>Math.min(1, Math.max(0, (432-frame)/12))}/>
    {[0,1,2].map(i=>{const t=((f+i*80)%240)/240;const size=300+1100*t;return <div key={i} style={{position:'absolute',left:540-size/2,top:930-size/2,width:size,height:size,borderRadius:'50%',border:'2px solid #ce9548',opacity:Math.sin(Math.PI*t)*0.22}}/>;})}
    <div style={{position:'absolute',top:136,left:88,right:88,borderTop:'1px solid #684d2f',paddingTop:24,fontSize:22,letterSpacing:7}}>MOTION STUDY / 01</div>
    <div style={{position:'absolute',top:665,left:88,right:88}}>
      {['Code se','Video'].map((word,i)=><div key={word} style={{opacity:enter(19+i*15),transform:'translateX('+((1-enter(19+i*15))*-85)+'px)',fontSize:i?220:145,fontWeight:800,lineHeight:0.95,letterSpacing:-7,color:i?'#f1cb86':'#f7f0e3'}}>{word}</div>)}
      <div style={{marginTop:48,opacity:enter(60),fontSize:24,letterSpacing:7}}>RENDERED FRAME BY FRAME</div>
    </div>
    {[0,1,2].map(i=><div key={i} style={{position:'absolute',left:88+(i*118),top:1230+i*25,width:(180+i*60)*enter(54+i*12)*(0.82+0.18*Math.sin(f/38+i)),height:i===0?6:3,background:'#d8964b',opacity:0.85-i*0.2}}/>)}
    <div style={{position:'absolute',left:88,right:88,bottom:170,height:3,background:'#493822'}}><div style={{width:(p*100)+'%',height:3,background:'#f1cb86'}}/></div>
    <div style={{position:'absolute',left:88,bottom:112,fontSize:21,letterSpacing:4}}>FRAME {String(f+1).padStart(3,'0')} / {durationInFrames}</div>
  </AbsoluteFill>;
};
