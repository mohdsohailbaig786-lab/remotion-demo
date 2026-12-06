import React,{useEffect} from 'react';
import envelope from './character-levels.json';
import {AbsoluteFill,Audio,random,spring,staticFile,useCurrentFrame,useDelayRender,useVideoConfig} from 'remotion';
import {useAudioData,visualizeAudio} from '@remotion/media-utils';
// Same source cue data as Demo, without changing that composition.
const cues:[number,string][]=[[0.99,"السلام علیکم"],[3.15,"میں آخرت ہوں"],[5.22,"آج میں دنیا کے ہر انسان سے"],[8.17,"ایک سیدھی، صاف بات کہنا چاہتا ہوں"],[12.24,"دھیان سے سنو، کیونکہ یہ بات"],[14.65,"تمہاری زندگی کا رخ بدل سکتی ہے"],[18.51,"دنیا نے تمہیں اپنا غلام بنا لیا ہے"],[21.69,"اور تم یہ مانتے نہیں"],[23.73,"پہلے پیسہ چاہیے، پھر اور پیسہ"],[26.88,"پھر عزت، پھر شہرت"]];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const stars=Array.from({length:48},(_,i)=>[random('charX'+i),random('charY'+i),random('charZ'+i)]);
const grain=encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`);
const poses=[[38,1],[38,13],[47,29],[28,24]];
// Schmitt triggers: crossing into a pose and leaving it use different thresholds.
const lipStates=(()=>{let p=0;return envelope.map((x,i)=>{const m=.18*(envelope[i-1]??x)+.67*x+.15*(envelope[i+1]??x);if(p===0)p=m>.16?1:0;else if(p===1)p=m>.55?2:m<.085?0:1;else p=m<.39?1:2;return p;});})();
export const CharacterDemo=()=>{
 const f=useCurrentFrame(),{fps,durationInFrames:d}=useVideoConfig(),t=f/fps;
 const src=staticFile('narration.mp3'),audio=useAudioData(src),{delayRender,continueRender,cancelRender}=useDelayRender();
 useEffect(()=>{const hold=delayRender('Load local Nastaliq');new FontFace('CharacterNastaliq','url('+staticFile('fonts/NotoNastaliqUrdu-Regular.ttf')+')').load().then(font=>{document.fonts.add(font);continueRender(hold);}).catch(err=>cancelRender(err));},[delayRender,continueRender,cancelRender]);
 const bars=audio?visualizeAudio({audioData:audio,frame:f,fps,numberOfSamples:64,smoothing:true}):Array(64).fill(0);
 const low=Math.sqrt(bars.slice(1,12).reduce((v,b)=>v+b*b,0)/11), high=Math.sqrt(bars.slice(12,31).reduce((v,b)=>v+b*b,0)/19);
 const voice=clamp((envelope[f]??0)*.94+Math.min(.06,(low+high)*2)), round=clamp(low/(low+high+.005));
 const state=lipStates[f]??0,previous=lipStates[Math.max(0,f-1)]??0;
 const pose=(n:number)=>n===2&&round>.61?3:n;
 const [w,h]=poses[pose(state)],[pw,ph]=poses[pose(previous)];
 const mouthW=w*.77+pw*.23,mouthH=(h*.76+ph*.24)*(.79+voice*.21),jaw=mouthH*.34;
 const breath=Math.sin(f/40),tilt=1.75*Math.sin(f/72)+.48*Math.cos(f/33);
 const blink=1-.92*Math.max(0,...[82,202,331,463,606].map(at=>Math.max(0,1-Math.abs(f-at)/5)));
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
    <linearGradient id="p-coat" x1="0%" y1="15%" x2="100%" y2="62%"><stop stopColor="#0b0a09"/><stop offset=".67" stopColor="#201b14"/><stop offset="1" stopColor="#110e0c"/></linearGradient>
    <linearGradient id="p-rim" x1="0%" y1="80%" x2="100%" y2="20%"><stop stopColor="#291a11"/><stop offset=".65" stopColor="#694226"/><stop offset="1" stopColor="#e3ab65"/></linearGradient>
    <linearGradient id="p-skin" x1="0%" y1="55%" x2="100%" y2="23%"><stop stopColor="#18110d"/><stop offset=".53" stopColor="#302117"/><stop offset=".86" stopColor="#684733"/><stop offset="1" stopColor="#876044"/></linearGradient>
    <linearGradient id="p-beard" x1="0%" y1="50%" x2="100%" y2="48%"><stop stopColor="#0e0c0b"/><stop offset=".63" stopColor="#191511"/><stop offset="1" stopColor="#473020"/></linearGradient>
    <linearGradient id="p-cap" x1="0%" y1="90%" x2="100%" y2="12%"><stop stopColor="#171410"/><stop offset=".7" stopColor="#5b4b32"/><stop offset="1" stopColor="#b19762"/></linearGradient>
    <radialGradient id="p-halo"><stop stopColor="#b57c35" stopOpacity=".17"/><stop offset="1" stopColor="#b57c35" stopOpacity="0"/></radialGradient>
    <pattern id="p-knit" width="20" height="16" patternUnits="userSpaceOnUse"><path d="M-2 8 Q4 1 10 8 T22 8 M-2 15 Q4 8 10 15 T22 15" fill="none" stroke="#e4c68c" strokeWidth="1.5" opacity=".25"/></pattern>
   </defs>
   <ellipse cx="521" cy="451" rx="395" ry="388" fill="url(#p-halo)" opacity={.57+voice*.34}/>
   <g fill="none" stroke="#af7944" opacity=".21" transform={'translate(517 451) rotate('+f*.065+')'}><circle r="333" strokeWidth="1"/><circle r="353" strokeDasharray="1 13"/><path d="M-328 0 A328 328 0 0 1 -92 -315 M328 0 A328 328 0 0 1 92 315" strokeWidth="2"/></g>
   <g transform={'translate(0 '+(-4*breath)+')'}>
    <path d="M91 924 C111 827 179 771 276 739 C344 716 397 695 429 651 C446 625 454 599 463 567 L595 560 C588 641 610 684 665 708 C749 744 833 748 886 899 C805 960 683 982 510 984 C328 986 187 963 91 924Z" fill="url(#p-coat)" stroke="url(#p-rim)" strokeWidth="3"/>
    <path d="M419 670 C427 695 463 739 520 751 C567 740 630 711 650 700 L618 676 C574 705 535 721 511 722 C484 708 459 681 451 652Z" fill="#382a1c" stroke="#88633b" strokeWidth="2"/>
    <path d="M520 749 C506 810 512 873 516 959 M535 748 C525 807 529 861 530 918 M270 748 C252 790 244 836 246 883 M741 755 C773 789 793 827 802 887" fill="none" stroke="#8f693e" strokeWidth="2.5" opacity=".42"/>
    <circle cx="537" cy="794" r="4" fill="#9c7245"/><circle cx="537" cy="830" r="4" fill="#765434"/>
    <g transform={'rotate('+tilt+' 488 648) translate(0 '+(-1.8*breath)+')'}>
     <path d="M410 253 C440 216 516 197 569 221 C614 242 640 270 649 313 C654 335 652 351 660 371 C666 384 679 396 693 410 C700 417 697 425 688 430 C677 435 666 433 658 433 C661 445 668 453 664 462 C662 470 655 473 648 476 C653 482 661 485 659 495 C656 517 632 543 608 553 C590 561 562 561 542 553 C532 593 532 615 545 655 C520 678 484 674 451 651 C442 608 429 565 407 516 C393 491 380 450 376 413 C329 407 331 343 371 343 C380 343 389 348 396 356 C397 313 397 278 410 253Z" fill="url(#p-skin)" stroke="url(#p-rim)" strokeWidth="3.1"/>
     <path d="M369 353 C343 356 350 398 373 399 C388 399 392 385 385 374 C381 366 374 367 370 374 M641 421 Q662 409 678 415 M595 417 C609 423 615 434 619 442" fill="none" stroke="#ad7a51" strokeWidth="3" opacity=".45" strokeLinecap="round"/>
     <path d={'M381 393 C395 424 404 443 421 454 C439 465 458 462 472 455 C489 474 516 480 542 478 C567 476 584 462 603 456 C619 450 637 451 653 459 C642 473 625 474 607 483 C628 482 644 484 655 492 C653 524 632 550 604 '+(559+jaw)+' C583 '+(574+jaw)+' 558 '+(582+jaw)+' 531 '+(584+jaw)+' C484 '+(582+jaw)+' 446 557 422 527 C400 499 394 473 383 445 C377 428 376 411 381 393Z'} fill="url(#p-beard)" stroke="#71482d" strokeWidth="2.6"/>
     <path d="M429 470 C452 519 484 548 542 554 M444 475 C476 520 499 533 555 544 M464 483 C488 515 517 527 572 531" fill="none" stroke="#7d573a" strokeWidth="2" strokeLinecap="round" opacity=".25"/>
     <path d={'M'+(650-mouthW)+' 479 C'+(629-mouthW*.3)+' '+(474-mouthH*.36)+' 646 '+(474-mouthH*.23)+' 655 478 C650 '+(482+mouthH*.52)+' 635 '+(485+mouthH)+' '+(650-mouthW)+' 479 Z'} fill="#110909" stroke="#a77551" strokeWidth="2.1" strokeLinejoin="round"/>
     {mouthH>9&&<path d={'M'+(654-mouthW*.59)+' '+(483+mouthH*.46)+' Q638 '+(482+mouthH*.87)+' 650 '+(481+mouthH*.3)} fill="none" stroke="#ac6957" strokeWidth="2.8" strokeLinecap="round" opacity=".65"/>}
     <path d="M562 336 C582 323 607 326 629 334" fill="none" stroke="#271810" strokeWidth="7" strokeLinecap="round"/>
     <g transform={'translate(596 356) scale(1 '+blink+')'}><path d="M-25 0 Q-1 -11 25 0 Q1 7 -25 0Z" fill="#1a100c" stroke="#553b2a" strokeWidth="2"/><ellipse cx="7" cy="-.4" rx="4.1" ry="3.2" fill="#997351" opacity=".55"/></g>
     <path d="M379 343 C372 318 364 291 365 260 C362 219 382 177 419 154 C468 119 551 116 606 141 C645 159 663 185 667 219 C671 240 663 269 650 294 C614 269 580 262 534 260 C478 258 430 269 400 299 C392 310 385 326 379 343Z" fill="url(#p-cap)" stroke="url(#p-rim)" strokeWidth="3.5"/>
     <path d="M379 343 C372 318 364 291 365 260 C362 219 382 177 419 154 C468 119 551 116 606 141 C645 159 663 185 667 219 C671 240 663 269 650 294 C614 269 580 262 534 260 C478 258 430 269 400 299 C392 310 385 326 379 343Z" fill="url(#p-knit)" opacity=".62"/>
     <path d="M375 313 C407 261 475 242 534 243 C581 243 614 253 655 274 M384 216 C425 167 503 149 567 160 C603 166 637 181 654 204" fill="none" stroke="#e4bd7a" strokeWidth="2.4" opacity=".49"/>
     <path d="M663 291 C665 320 651 345 660 370 C669 394 702 408 696 420" fill="none" stroke="#f1ba74" strokeWidth="2.8" opacity=".68"/>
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
