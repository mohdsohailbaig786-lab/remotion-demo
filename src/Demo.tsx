import React, {useEffect} from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, random, staticFile, useCurrentFrame, useVideoConfig, useDelayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {useLayoutEffect} from 'react';
function Rig({f}:{f:number}){const {camera}=useThree(); useLayoutEffect(()=>{camera.position.set(.44*Math.sin(f/108),.28*Math.cos(f/123),7.2+.23*Math.sin(f/84));camera.lookAt(0,0,0);},[camera,f]);return null;}
function Emblem3D({f,amp,closing=false}:{f:number; amp:number; closing?:boolean}){
 const s=closing?(.78+unit((f-620)/100)*.4):1;
 return <ThreeCanvas width={560} height={560} camera={{position:[0,0,7.2],fov:35}} gl={{alpha:true,antialias:true}}><Rig f={f}/><ambientLight intensity={.75}/><directionalLight position={[3,4,5]} color="#ffd392" intensity={3.2+amp*1.5}/><directionalLight position={[-3,-1,2]} color="#ea8c39" intensity={2.2}/><directionalLight position={[0,-3,-5]} color="#fff0bf" intensity={3.6}/>
 <group rotation={[.40+.24*Math.sin(f/40),f*.014,.18+f*.004]} scale={s}>
 {[1.72,1.45,1.1].map((r,i)=><mesh key={r} position={[0,0,(i-1)*.17]} rotation={[i===1?.47:0,0,i*.58]}><torusGeometry args={[r,i===0?.058:.033,10,104]}/><meshStandardMaterial color={i===0?'#cf903f':'#fae1a2'} metalness={.62} roughness={.29} emissive="#44250d" emissiveIntensity={.38+amp}/></mesh>)}
 <mesh rotation={[f*.013,.43+f*.01,Math.PI/4]}><octahedronGeometry args={[.62,0]}/><meshStandardMaterial color="#f4b96a" metalness={.5} roughness={.25} emissive="#884814" emissiveIntensity={.3+amp}/></mesh>
 {Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <mesh key={i} position={[1.58*Math.sin(a),1.58*Math.cos(a),.08*Math.sin(a*3)]}><sphereGeometry args={[i%3===0?.048:.021,8,6]}/><meshBasicMaterial color={i%3===0?'#fff0bc':'#a56d39'}/></mesh>})}
 </group></ThreeCanvas>;
}
const grain="url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.88' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.53'/%3E%3C/svg%3E\")";

const gold='#e9b763', ivory='#ffe6b2';
// Source: shorts-render-kit/akhirat-ghulami.html; original 3.5-second lead removed.
const cues:[number,string][]=[[0.99,"السلام علیکم"],[3.15,"میں آخرت ہوں"],[5.22,"آج میں دنیا کے ہر انسان سے"],[8.17,"ایک سیدھی، صاف بات کہنا چاہتا ہوں"],[12.24,"دھیان سے سنو، کیونکہ یہ بات"],[14.65,"تمہاری زندگی کا رخ بدل سکتی ہے"],[18.51,"دنیا نے تمہیں اپنا غلام بنا لیا ہے"],[21.69,"اور تم یہ مانتے نہیں"],[23.73,"پہلے پیسہ چاہیے، پھر اور پیسہ"],[26.88,"پھر عزت، پھر شہرت"]];
const unit=(x:number)=>Math.max(0,Math.min(1,x));
const ramp=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const seeds=Array.from({length:64},(_,i)=>[random('x'+i),random('y'+i),random('z'+i),random('t'+i)]);
const label:React.CSSProperties={fontFamily:'Arial,sans-serif',fontSize:20,letterSpacing:7,color:'#c89759'};
const urdu:React.CSSProperties={fontFamily:'DemoNastaliq,serif',direction:'rtl',lineHeight:1.92,color:ivory,textShadow:'0 0 28px #e2a65080,0 5px 25px #000'};
const Rule=({width=320}:{width?:number})=><div style={{margin:'auto',width,height:2,background:'linear-gradient(90deg,transparent,#ebb761,transparent)'}}/>;
function Seal({f,size=420,opacity=1}:{f:number;size?:number;opacity?:number}){return <svg viewBox="-250 -250 500 500" width={size} height={size} style={{overflow:'visible',opacity,filter:'drop-shadow(0 0 16px #e6a44677)'}} aria-hidden>
<defs><linearGradient id="seal-ink" x2="1" y2="1"><stop stopColor="#fff2c9"/><stop offset=".48" stopColor="#bf7a2d"/><stop offset="1" stopColor="#edc778"/></linearGradient></defs>
<circle r="213" fill="none" stroke="#b98548" opacity=".55" strokeDasharray="1 8"/><circle r="191" fill="none" stroke="#b98548" opacity=".45"/><circle r="157" fill="none" stroke="#ffd58d" opacity=".25"/>
<g transform={'rotate('+f*0.36+')'} fill="none" stroke="url(#seal-ink)"><circle r="199" strokeWidth="2" strokeDasharray="190 123 190 747"/>{[0,45].map(a=><rect key={a} x="-91" y="-91" width="182" height="182" transform={'rotate('+a+')'} strokeWidth="1.7"/>)}</g>
<path d="M0 -64 Q12 -12 62 0 Q12 12 0 64 Q-12 12 -62 0 Q-12 -12 0 -64Z" fill="#ffe1a3"/><circle r="8" fill="#fff8e6"/>
</svg>}
export const Demo=()=>{
 const f=useCurrentFrame();const {fps,durationInFrames:d}=useVideoConfig();const {delayRender,continueRender,cancelRender}=useDelayRender();
 useEffect(()=>{const id=delayRender('Load committed Nastaliq font'); const url=staticFile('fonts/NotoNastaliqUrdu-Regular.ttf');new FontFace('DemoNastaliq','url('+url+')').load().then(font=>{document.fonts.add(font);continueRender(id);}).catch(err=>cancelRender(err));},[delayRender,continueRender,cancelRender]);
 const data=useAudioData(staticFile('narration.mp3'));
 const bins=data?visualizeAudio({fps,frame:f,audioData:data,numberOfSamples:32,smoothing:true}):Array(32).fill(0);
 const amp=unit(Math.sqrt(bins.slice(1,14).reduce((a,b)=>a+b*b,0)/13)*3.25);
 const beat=Math.max(0,...[74,634].map(c=>1-Math.abs(f-c)/21));
 const t=f/fps,p=f/(d-1),fog=0.5+0.5*Math.sin(f/94);
 const intro=1-ramp(f,63,86),main=ramp(f,61,85)*(1-ramp(f,616,650)),out=ramp(f,616,650),black=ramp(f,d-19,d-1);
 const settle=(start:number)=>spring({fps,frame:Math.max(0,f-start),config:{damping:21,stiffness:106,mass:0.85}});
 const center='540px 910px';
 return <AbsoluteFill style={{background:'#080706',color:gold,overflow:'hidden'}}>
 <Audio src={staticFile('narration.mp3')} trimAfter={d} volume={frame=>unit((d-frame)/12)}/>
 <AbsoluteFill style={{background:'radial-gradient(ellipse at '+(48+10*Math.sin(f/160))+'% 40%,rgba(101,60,32,'+(.34+amp*.46)+') 0%,#15100d 35%,#080706 66%)'}}/>
 <AbsoluteFill style={{opacity:.19,background:'repeating-conic-gradient(from '+(f*.11)+'deg at 50% 44%,transparent 0deg,#c5894533 5deg,transparent 14deg,transparent 35deg)',maskImage:'radial-gradient(ellipse at 50% 44%,#000,transparent 72%)'}}/>
 <AbsoluteFill style={{opacity:.6,background:'radial-gradient(ellipse at 50% 47%,transparent 34%,#000 100%)'}}/>
 {[['clouds',62,250],['storm',222,396],['silhouette',367,551],['sunrise',522,650]].map(([clip,a,b])=>{const start=Number(a),end=Number(b),len=end-start,local=f-start;return <Sequence key={clip} from={start} durationInFrames={len} layout="none"><AbsoluteFill style={{opacity:.51*ramp(f,start,start+28)*(1-ramp(f,end-27,end)),overflow:'hidden'}}><OffthreadVideo muted src={staticFile('footage/'+clip+'.mp4')} style={{width:'100%',height:'100%',objectFit:'cover',transform:'translate('+12*Math.sin(f/72)+'px,'+13*Math.cos(f/98)+'px) scale('+(1.065+.085*local/len)+')',filter:'brightness('+(0.67+amp*.12)+')'}}/></AbsoluteFill></Sequence>})}
 <AbsoluteFill style={{pointerEvents:'none',opacity:.54,background:'radial-gradient(ellipse at 50% 48%,transparent 24%,#050303 87%)'}}/>
 {seeds.map(([x,y,z,w],i)=>{const a=0.25+z*2;return <i key={i} style={{position:'absolute',left:1080*x+18*Math.sin(f/85+x*15),top:((1920*y-f*(.18+z*.65)+1920)%1920)+amp*8*z,width:a,height:a,borderRadius:'50%',background:z>.83?ivory:'#af783c',boxShadow:z>.9?'0 0 12px #ffce82':undefined,opacity:(.13+.45*w)*(.48+.34*Math.sin(f/31+w*35)**2+amp*.3)}}/>})}
 <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{position:'absolute',inset:0,opacity:.55}} aria-hidden><path d="M65 172 V75 H185 M895 75 H1015 V172 M65 1748 V1845 H185 M895 1845 H1015 V1748" fill="none" stroke="#aa733a" strokeWidth="2"/><path d="M83 148 V94 H149 M931 94 H997 V148 M83 1772 V1826 H149 M931 1826 H997 V1772" fill="none" stroke="#62402a"/></svg>
 <div style={{position:'absolute',left:0,right:0,top:110,textAlign:'center',...label}}>MOTION STUDY &nbsp; / &nbsp; 02</div>
 <AbsoluteFill style={{opacity:intro,alignItems:'center',justifyContent:'center',paddingBottom:170}}>
 <div style={{opacity:ramp(f,0,18),transform:'scale('+(.72+.28*settle(0))+')'}}>{f<87&&<Emblem3D f={f} amp={amp}/>}</div>
 <div style={{marginTop:-45,fontFamily:'Georgia,serif',fontWeight:600,fontSize:116,letterSpacing:-5,color:ivory,opacity:ramp(f,12,39),transform:'translateY('+54*(1-settle(13))+'px)',textShadow:'0 0 45px #d7904677'}}>Code se Video</div>
 <div style={{...label,marginTop:33,opacity:ramp(f,25,52)}}>BUILT FRAME BY FRAME</div>
 <div lang="ur" style={{position:'absolute',top:1420,...urdu,fontSize:58,opacity:ramp(f,20,35)}}>{cues[0][1]}</div>
 </AbsoluteFill>
 <AbsoluteFill style={{opacity:main}}>
 <div style={{position:'absolute',left:185+26*Math.sin(f/95),top:455+12*Math.cos(f/107),opacity:.085+amp*.07,transformOrigin:center}}><Seal f={-f*.5} size={710}/></div>
 <div style={{position:'absolute',left:100,right:100,top:508,textAlign:'center',...label,opacity:.85}}>• &nbsp; THE NARRATION &nbsp; •</div>
 <div style={{position:'absolute',left:120,right:120,top:602}}><Rule width={350+20*fog}/></div>
 <div aria-hidden style={{position:'absolute',left:165,right:165,top:1080,height:140,display:'flex',alignItems:'center',justifyContent:'space-around',opacity:.12+amp*.11,maskImage:'linear-gradient(90deg,transparent,#000 20%,#000 80%,transparent)'}}>{bins.map((b,i)=><div key={i} style={{height:8+Math.min(125,220*b),width:2,background:gold,boxShadow:'0 0 9px #ecac52'}}/>)}</div>
 {cues.map(([start,txt],i)=>{if(!i)return null;const a=start*fps,b=(cues[i+1]?.[0]??d/fps)*fps;const hit=[4,6,8].includes(i)?Math.max(0,1-Math.abs(f-a-7)/14):0;const k=ramp(f,a-3,a+5)*(1-ramp(f,b-6,b+3));if(!k)return null;return <div key={start} lang="ur" dir="rtl" style={{position:'absolute',top:665,left:108,right:108,height:540,display:'grid',placeItems:'center',textAlign:'center',...urdu,fontSize:txt.length>36?86:100,opacity:k,filter:'blur('+((1-k)*5)+'px) brightness('+(1+hit*.34+amp*.08)+')',transform:'translateY('+(32*(1-settle(a)))+'px) scale('+(1+hit*.065)+')'}}><span>{txt}</span></div>})}
 <div style={{position:'absolute',left:120,right:120,top:1260}}><Rule width={310+50*fog}/></div>
 </AbsoluteFill>
 <AbsoluteFill style={{opacity:out,alignItems:'center',justifyContent:'center'}}>
 {[0,1,2,3].map(i=>{const x=unit((f-606-i*14)/100);return <div key={i} style={{position:'absolute',width:270+1110*x,height:270+1110*x,border:'1px solid #edb772',borderRadius:'50%',opacity:.65*Math.sin(x*Math.PI),boxShadow:'0 0 24px #cf8c3650'}}/>})}
 <div style={{position:'absolute',top:274,transform:'scale(.74)',opacity:.84}}>{f>=613&&<Emblem3D f={f} amp={amp} closing/>}</div>
 <div style={{position:'absolute',top:790,...urdu,fontSize:105,transform:'translateY('+(38*(1-settle(619)))+'px)'}} lang="ur" dir="rtl">دھیان سے سنو</div>
 <div style={{position:'absolute',top:1060}}><Rule/></div>
 <div style={{position:'absolute',top:1150,...urdu,fontSize:59,opacity:ramp(f,627,646)}} lang="ur" dir="rtl">{t>=26.88?cues[9][1]:cues[8][1]}</div>
 </AbsoluteFill>
 <div style={{position:'absolute',left:118,right:118,bottom:154,height:2,background:'#544035'}}><div style={{height:2,width:(100*p)+'%',background:'linear-gradient(90deg,#8a5126,#ffe9ab)',boxShadow:'0 0 13px #eeb967'}}/><div style={{position:'absolute',left:(100*p)+'%',top:-3,width:7,height:7,transform:'rotate(45deg)',background:ivory,boxShadow:'0 0 12px #ffdc9a'}}/></div>
 <div style={{position:'absolute',left:118,right:118,bottom:193,display:'flex',justifyContent:'space-between',...label,fontSize:15,letterSpacing:4}}><span>CODE TO VIDEO</span><span>{String(Math.floor(t)).padStart(2,'0')} / 30</span></div>
 <AbsoluteFill style={{pointerEvents:'none',opacity:.095,backgroundImage:grain,backgroundSize:'164px 164px',backgroundPosition:(f*37%164)+'px '+(f*53%164)+'px',mixBlendMode:'screen'}}/>
 {beat>0&&<AbsoluteFill style={{pointerEvents:'none',opacity:beat*.36,background:'linear-gradient(113deg,transparent '+(13+(f<300?f-53:f-613)*2)+'%,#f6b65870 '+(27+(f<300?f-53:f-613)*2)+'%,transparent '+(40+(f<300?f-53:f-613)*2)+'%)'}}/>}
 <AbsoluteFill style={{background:'#000',opacity:black}}/>
 </AbsoluteFill>;
};
