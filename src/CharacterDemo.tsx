import React,{useEffect} from 'react';
import envelope from './character-levels.json';
import {AbsoluteFill,Audio,random,spring,staticFile,useCurrentFrame,useDelayRender,useVideoConfig} from 'remotion';
import {useAudioData,visualizeAudio} from '@remotion/media-utils';
// Same source cue data as Demo, without changing that composition.
const cues:[number,string][]=[[0.99,"السلام علیکم"],[3.15,"میں آخرت ہوں"],[5.22,"آج میں دنیا کے ہر انسان سے"],[8.17,"ایک سیدھی، صاف بات کہنا چاہتا ہوں"],[12.24,"دھیان سے سنو، کیونکہ یہ بات"],[14.65,"تمہاری زندگی کا رخ بدل سکتی ہے"],[18.51,"دنیا نے تمہیں اپنا غلام بنا لیا ہے"],[21.69,"اور تم یہ مانتے نہیں"],[23.73,"پہلے پیسہ چاہیے، پھر اور پیسہ"],[26.88,"پھر عزت، پھر شہرت"]];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const stars=Array.from({length:48},(_,i)=>[random('charX'+i),random('charY'+i),random('charZ'+i)]);
const grain=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`);
const body='M112 917 Q137 780 245 735 L381 682 Q425 666 429 620 L570 620 Q575 667 619 683 L755 735 Q865 780 888 917 Q754 975 500 984 Q246 975 112 917Z';
const head='M347 420 Q315 379 322 302 Q328 189 432 152 Q513 116 601 158 Q681 199 681 307 Q683 370 653 421 L643 478 Q636 534 596 569 Q560 604 500 615 Q441 604 404 568 Q365 534 357 479Z';
export const CharacterDemo=()=>{
 const f=useCurrentFrame(),{fps,durationInFrames:d}=useVideoConfig(),t=f/fps;
 const src=staticFile('narration.mp3'),audio=useAudioData(src),{delayRender,continueRender,cancelRender}=useDelayRender();
 useEffect(()=>{const hold=delayRender('Load local Nastaliq');new FontFace('CharacterNastaliq','url('+staticFile('fonts/NotoNastaliqUrdu-Regular.ttf')+')').load().then(font=>{document.fonts.add(font);continueRender(hold);}).catch(err=>cancelRender(err));},[delayRender,continueRender,cancelRender]);
 const bars=audio?visualizeAudio({audioData:audio,frame:f,fps,numberOfSamples:64,smoothing:true}):Array(64).fill(0);
 const low=Math.sqrt(bars.slice(1,12).reduce((v,b)=>v+b*b,0)/11), high=Math.sqrt(bars.slice(12,31).reduce((v,b)=>v+b*b,0)/19);
 const voice=clamp((envelope[f]??0)*.94+Math.min(.06,(low+high)*2)), round=clamp(low/(low+high+.005));
 const jaw=2+voice*(88+19*round),wide=35+voice*(37-22*round),breath=Math.sin(f/36),tilt=4.8*Math.sin(f/58)+1.3*Math.cos(f/29);
 const blink=1-.94*Math.max(0,...[57,146,249,331,418,523,642].map(at=>1-Math.abs(f-at)/8));
 const i=cues.findLastIndex(([at])=>t>=at),cue=cues[i],p=f/(d-1),fade=Math.min(clamp(f/20),clamp((d-1-f)/17));
 const cueIntro=cue?spring({fps,frame:Math.max(0,f-Math.round(cue[0]*fps)),config:{damping:20,stiffness:132}}):0;
 return <AbsoluteFill style={{background:'#070605',overflow:'hidden'}}>
  <Audio src={src} trimAfter={d} volume={fr=>clamp((d-fr)/10)}/>
  <AbsoluteFill style={{opacity:fade}}>
  <AbsoluteFill style={{background:'radial-gradient(ellipse at '+(49+5*Math.sin(f/110))+'% 41%,rgba(155,87,31,'+(.26+voice*.22)+') 0%,#120d09 38%,#080605 72%)'}}/>
  <AbsoluteFill style={{background:'repeating-conic-gradient(from '+(f*.08)+'deg at 50% 43%,transparent 1deg,#f6b85c13 8deg,transparent 20deg,transparent 33deg)',maskImage:'radial-gradient(ellipse at center,#000,transparent 72%)'}}/>
  {stars.map(([x,y,k],n)=><div key={n} style={{position:'absolute',left:x*1080+13*Math.sin(f/62+k*6),top:(y*1920-f*(.35+k*.7)+1920)%1920,width:1+k*3,height:1+k*3,borderRadius:'50%',background:'#efb361',boxShadow:k>.68?'0 0 11px #e7a04c':'none',opacity:(.16+k*.28)*(.76+voice*.36)}}/>)}
  <div style={{position:'absolute',left:75,right:75,top:113,display:'flex',alignItems:'center',justifyContent:'space-between',color:'#c69c63',font:'21px Arial',letterSpacing:5}}><span>MOTION STUDY / 03</span><span>THE NARRATOR</span></div>
  <div style={{position:'absolute',left:77,right:77,top:161,height:1,background:'linear-gradient(90deg,#a56f39,transparent 50%,#a56f39)'}}/>
  <svg viewBox="0 0 1000 1000" width="940" height="940" style={{position:'absolute',left:70,top:344,isolation:'isolate'}} aria-hidden="true">
   <defs>
    <linearGradient id="c-body" x1="0%" x2="100%" y2="70%"><stop stopColor="#080707"/><stop offset=".59" stopColor="#16100c"/><stop offset="1" stopColor="#090706"/></linearGradient>
    <radialGradient id="c-face" cx="63%" cy="43%" r="80%"><stop stopColor="#302016"/><stop offset=".58" stopColor="#15100c"/><stop offset="1" stopColor="#090707"/></radialGradient>
    <linearGradient id="c-rim" x1="5%" y1="5%" x2="95%" y2="85%"><stop stopColor="#42281c"/><stop offset=".43" stopColor="#8b572c"/><stop offset=".74" stopColor="#f9bf67"/><stop offset="1" stopColor="#4c2b18"/></linearGradient>
   </defs>
   <g transform={'translate(500 443) rotate('+f*.09+')'} fill="none" stroke="#a9753c"><circle r="342" strokeWidth="1" opacity=".55"/><circle r="361" strokeDasharray="2 13" opacity=".42"/><circle r="311" strokeDasharray="160 490 290 1014" opacity={.26+.25*voice}/></g>
   <g transform={'translate(0 '+(-4*breath)+')'}>
    <path d={body} fill="url(#c-body)" stroke="url(#c-rim)" strokeWidth="3"/>
    <path d="M382 686 L494 814 L620 686 M301 730 L461 902 M699 730 L539 902" fill="none" stroke="#8d5c36" strokeWidth="3" opacity=".4"/>
    <path d="M498 819 l24 25 -24 25 -24 -25Z" fill="#24170e" stroke="#b98549" strokeWidth="2"/><circle cx="498" cy="844" r="5" fill="#efbb78"/>
    <g transform={'rotate('+tilt+' 500 590) translate(0 '+(-2*breath)+')'}>
     <path d={head} fill="none" stroke="#e2a04e" strokeWidth="7" opacity=".25" style={{filter:'blur(9px)'}}/>
     <path d={head} fill="url(#c-face)" stroke="url(#c-rim)" strokeWidth="3.5"/>
     <path d="M331 327 Q329 210 428 163 Q515 124 600 163 Q660 191 674 263 Q637 220 589 204 Q529 232 450 211 Q395 230 331 327Z" fill="#0b0908" stroke="#926038" strokeWidth="2"/>
     <path d="M372 285 Q430 215 497 227 M538 220 Q619 200 659 257" fill="none" stroke="#d3904b" strokeWidth="2" opacity=".32"/>
     <path d="M378 340 Q418 322 458 343 M542 343 Q580 322 623 340" fill="none" stroke="#9e6a40" strokeWidth="4" strokeLinecap="round" opacity=".55"/>
     <g style={{filter:'drop-shadow(0 0 9px #edaa49aa)'}}>{[419,581].map(x=><g key={x} transform={'translate('+x+' 370) scale(1 '+blink+')'}><path d="M-36 0 Q0 -24 36 0 Q0 19 -36 0Z" fill="#a46731"/><path d="M-26 0 Q0 -12 26 0 Q0 9 -26 0Z" fill="#f5c67b"/><circle cx="1" cy="-1" r="6" fill="#fff1ba"/></g>)}</g>
     <path d="M504 382 Q500 419 486 441 Q502 455 524 443" fill="none" stroke="#976038" strokeWidth="3" strokeLinecap="round" opacity=".55"/>
     <path d={'M'+(500-wide)+' 498 Q500 '+(493-jaw*.42)+' '+(500+wide)+' 498 Q500 '+(503+jaw)+' '+(500-wide)+' 498Z'} fill="#070404" stroke="#edb36c" strokeWidth="4" style={{filter:'drop-shadow(0 0 4px #d9924955)'}}/>
     {voice>.09&&<ellipse cx="500" cy={503+jaw*.28} rx={wide*.42} ry={jaw*.18} opacity={voice*.84} fill="#d28767"/>}
     <path d="M472 559 Q500 570 529 558" fill="none" stroke="#a06738" opacity=".32" strokeWidth="3"/>
    </g>
   </g>
  </svg>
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
