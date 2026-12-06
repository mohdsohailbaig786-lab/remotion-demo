import React,{useEffect} from 'react';
import envelope from './character-levels.json';
import {AbsoluteFill,Audio,Img,random,spring,staticFile,useCurrentFrame,useDelayRender,useVideoConfig} from 'remotion';
import {useAudioData,visualizeAudio} from '@remotion/media-utils';
// Same source cue data as Demo, without changing that composition.
const cues:[number,string][]=[[0.99,"السلام علیکم"],[3.15,"میں آخرت ہوں"],[5.22,"آج میں دنیا کے ہر انسان سے"],[8.17,"ایک سیدھی، صاف بات کہنا چاہتا ہوں"],[12.24,"دھیان سے سنو، کیونکہ یہ بات"],[14.65,"تمہاری زندگی کا رخ بدل سکتی ہے"],[18.51,"دنیا نے تمہیں اپنا غلام بنا لیا ہے"],[21.69,"اور تم یہ مانتے نہیں"],[23.73,"پہلے پیسہ چاہیے، پھر اور پیسہ"],[26.88,"پھر عزت، پھر شہرت"]];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const stars=Array.from({length:48},(_,i)=>[random('charX'+i),random('charY'+i),random('charZ'+i)]);
const grain=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`);
const portraits=['base','slight','wide','blink'].map(n=>staticFile('character/'+n+'.jpg'));
const lipStates=(()=>{let p=0,candidate=0,held=0;return envelope.map((x,i)=>{const m=.18*(envelope[i-1]??x)+.67*x+.15*(envelope[i+1]??x);const next=p===0?(m>.17?1:0):p===1?(m>.58?2:m<.095?0:1):(m<.40?1:2);if(next===candidate)held++;else{candidate=next;held=1;}if(held>=2||m>.90&&p<next)p=next;return p;});})();
const mouthMask='radial-gradient(ellipse 18% 12% at 38% 53%,#000 43%,#000c 65%,transparent 100%)';
const eyeMask='radial-gradient(ellipse 22% 7.4% at 37.7% 38.5%,#000 50%,#000c 73%,transparent 100%)';
const photoStyle:React.CSSProperties={position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'cover'};
export const CharacterDemo=()=>{
 const f=useCurrentFrame(),{fps,durationInFrames:d}=useVideoConfig(),t=f/fps;
 const src=staticFile('narration.mp3'),audio=useAudioData(src),{delayRender,continueRender,cancelRender}=useDelayRender();
 useEffect(()=>{const hold=delayRender('Load local Nastaliq');new FontFace('CharacterNastaliq','url('+staticFile('fonts/NotoNastaliqUrdu-Regular.ttf')+')').load().then(font=>{document.fonts.add(font);continueRender(hold);}).catch(err=>cancelRender(err));},[delayRender,continueRender,cancelRender]);
 const bars=audio?visualizeAudio({audioData:audio,frame:f,fps,numberOfSamples:64,smoothing:true}):Array(64).fill(0);
 const low=Math.sqrt(bars.slice(1,12).reduce((v,b)=>v+b*b,0)/11), high=Math.sqrt(bars.slice(12,31).reduce((v,b)=>v+b*b,0)/19);
 const voice=clamp((envelope[f]??0)*.94+Math.min(.06,(low+high)*2));
 const recent=[lipStates[f]??0,lipStates[Math.max(0,f-1)]??0,lipStates[Math.max(0,f-2)]??0];
 const weight=[.54,.31,.15];
 const slight=recent.reduce((a,x,k)=>a+(x===1?weight[k]:0),0),wide=recent.reduce((a,x,k)=>a+(x===2?weight[k]:0),0);
 const blink=Math.max(0,...[82,202,331,463,606].map(at=>[.54,1,1,.48][f-at]??0));
 const i=cues.findLastIndex(([at])=>t>=at),cue=cues[i],p=f/(d-1),fade=Math.min(clamp(f/20),clamp((d-1-f)/17));
 const cueIntro=cue?spring({fps,frame:Math.max(0,f-Math.round(cue[0]*fps)),config:{damping:20,stiffness:132}}):0;
 return <AbsoluteFill style={{background:'#070605',overflow:'hidden'}}>
  <Audio src={src} trimAfter={d} volume={fr=>clamp((d-fr)/10)}/>
  <AbsoluteFill style={{opacity:fade}}>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at '+(49+5*Math.sin(f/110))+'% 41%,rgba(155,87,31,'+(.26+voice*.22)+') 0%,#120d09 38%,#080605 72%)'}}/>
  <AbsoluteFill style={{transform:'translate('+3.6*Math.sin(f/96)+'px,'+2.5*Math.sin(f/115)+'px) scale('+(1.013+.024*p)+')',transformOrigin:'45% 42%',overflow:'hidden'}}>
   <Img src={portraits[0]} style={photoStyle}/>
   <Img src={portraits[1]} style={{...photoStyle,opacity:slight/Math.max(.001,1-wide),maskImage:mouthMask,transform:'translate(-1px,-1px)'}}/>
   <Img src={portraits[2]} style={{...photoStyle,opacity:wide,maskImage:mouthMask,transform:'translate(-1px,-2px)'}}/>
   <Img src={portraits[3]} style={{...photoStyle,opacity:blink,maskImage:eyeMask,transform:'translate(0px,-1px)'}}/>
  </AbsoluteFill>
  <AbsoluteFill style={{background:'linear-gradient(180deg,#0706053b 0%,transparent 16%,transparent 57%,#080605ad 76%,#080605e8 100%)'}}/>
  <AbsoluteFill style={{opacity:.11+voice*.16,background:'radial-gradient(ellipse at 14% 34%,#ca8237,transparent 68%)',mixBlendMode:'screen'}}/>
  <AbsoluteFill style={{background:'repeating-conic-gradient(from '+(f*.08)+'deg at 50% 43%,transparent 1deg,#f6b85c13 8deg,transparent 20deg,transparent 33deg)',maskImage:'radial-gradient(ellipse at center,#000,transparent 72%)'}}/>
  {stars.map(([x,y,k],n)=><div key={n} style={{position:'absolute',left:x*1080+13*Math.sin(f/62+k*6),top:(y*1920-f*(.35+k*.7)+1920)%1920,width:1+k*3,height:1+k*3,borderRadius:'50%',background:'#efb361',boxShadow:k>.68?'0 0 11px #e7a04c':'none',opacity:(.16+k*.28)*(.76+voice*.36)}}/>)}
  <div style={{position:'absolute',left:75,right:75,top:113,display:'flex',alignItems:'center',justifyContent:'space-between',color:'#c69c63',font:'21px Arial',letterSpacing:5}}><span>MOTION STUDY / 03</span><span>THE NARRATOR</span></div>
  <div style={{position:'absolute',left:77,right:77,top:161,height:1,background:'linear-gradient(90deg,#a56f39,transparent 50%,#a56f39)'}}/>
  <div style={{position:'absolute',left:108,right:108,top:1336,height:348,textAlign:'center',borderTop:'1px solid #7c532d70',background:'radial-gradient(ellipse at 50% 44%,#1e130bc9,transparent 73%)'}}>
   <div style={{marginTop:26,color:'#ab804e',font:'17px Arial',letterSpacing:6}}>URDU NARRATION</div>
   {cue&&<div lang="ur" dir="rtl" style={{fontFamily:'CharacterNastaliq,serif',color:'#ffe1a7',fontSize:cue[1].length>33?63:74,lineHeight:1.76,display:'grid',placeItems:'center',minHeight:206,padding:'4px 22px',opacity:clamp(cueIntro*1.33),transform:'translateY('+20*(1-cueIntro)+'px)',textShadow:'0 0 23px #d891415e'}}>{cue[1]}</div>}
  </div>
  <div style={{position:'absolute',left:106,right:106,bottom:145,height:2,background:'#513824'}}><div style={{height:2,width:(p*100)+'%',background:'#e4b16b',boxShadow:'0 0 15px #c88b45'}}/></div>
  <AbsoluteFill style={{pointerEvents:'none',background:'radial-gradient(ellipse at 50% 43%,transparent 52%,#000a 100%)'}}/>
  <AbsoluteFill style={{pointerEvents:'none',opacity:.08,backgroundImage:'url("data:image/svg+xml,'+grain+'")',backgroundPosition:(f*27%140)+'px '+(f*41%140)+'px',mixBlendMode:'screen'}}/>
  </AbsoluteFill>
 </AbsoluteFill>;
};
