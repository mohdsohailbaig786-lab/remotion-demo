import fs from 'node:fs';
const pcm=fs.readFileSync(process.argv[2]);
const sr=24000, fps=24, count=714, span=1000;
const source=fs.readFileSync('src/CharacterDemo.tsx','utf8');
const cues=JSON.parse(source.match(/^const cues:\[number,string\]\[\]=(.+);$/m)[1]).map(([t])=>Math.round(t*fps));
const read=i=>i>=0&&i<pcm.length/4?pcm.readFloatLE(i*4):0;
const n=384, bands=[[180,250,340,450,575],[650,780,940,1150,1380],[1550,1810,2140,2540,2910],[3200,3630,4100,4660,5340,6150,7050]];
// Hann-window Goertzel probes sample four speech bands. Take the RMS over probes per band.
const probes=bands.map(b=>b.map(hz=>2*Math.cos(2*Math.PI*hz/12000)));
const win=Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1)));
const raw=Array.from({length:count},(_,f)=>{
 const samples=win.map((h,i)=>read(f*span+440+2*(i-(n>>1)))*h);
 let sum=0;for(let i=0;i<span;i+=3)sum+=read(f*span+i)**2;
 const rms=Math.sqrt(sum/334);
 const [low,mid,upper,high]=probes.map(probe=>Math.sqrt(probe.reduce((acc,k)=>{let a=0,b=0;for(const x of samples){const d=x+k*a-b;b=a;a=d;}return acc+Math.max(0,a*a+b*b-k*a*b);},0)/probe.length)/n*4);
 return {rms,rounded:Math.log((low+mid*.70+.00025)/(upper+high*.7+.00025)),bright:Math.log((upper*.7+high*1.1+.00018)/(low+mid*.65+.00025))};
});
const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor((a.length-1)*p)];
const gate=Math.max(.0022,q(raw.map(x=>x.rms),.24)*1.65), peak=Math.max(gate*2.7,q(raw.map(x=>x.rms),.88));
const voiced=raw.filter(x=>x.rms>gate*1.5);
const br=q(voiced.map(x=>x.bright),.70), rd=q(voiced.map(x=>x.rounded),.54);
let release=0, last=0, age=0;
const states=raw.map((r,f)=>{
 const phrase=cues.findLastIndex(x=>f>=x-1);
 const nearEnd=cues[phrase+1]!=null&&cues[phrase+1]-f<5;
 const recent=Math.max(...raw.slice(Math.max(0,f-8),f+1).map(x=>x.rms));
 const future=Math.max(...raw.slice(f,Math.min(count,f+3)).map(x=>x.rms));
 const threshold=Math.max(gate*(nearEnd?1.45:1),recent*(nearEnd?.24:.17));
 if(phrase<0||f>count-6||r.rms<threshold&&(r.rms<gate||future<Math.max(gate*1.23,recent*.25))){last=0;age=0;release=0;return 0;}
 const level=Math.max(0,Math.min(1,(r.rms-gate)/(peak-gate)));
 release+= (level-release)*(level>release?.88:.48);
 const dark=r.rounded*.74+(raw[f-1]?.rounded??r.rounded)*.26;
 const sustained=(raw[f-1]?.rounded??0)>rd-.19||(raw[f+1]?.rounded??0)>rd+.12;
 const brightCut=br+(last===4?-.17:0);
 const next=r.bright>brightCut&&release<.87?4:dark>rd+(last===3?-.13:0)&&sustained&&release<.76?3:release>(last===2?.47:.58)?2:1;
 if(next!==last&&age<2&&last!==0&&next!==4){age++;return last;}
 if(next!==last){last=next;age=1;}else age++;
 return last;
});
const names=['closed','slight','wide','rounded','narrow'];
const tally=(a)=>Object.fromEntries(names.map((n,i)=>[n,a.filter(x=>x===i).length]));
console.log('Whole clip:',JSON.stringify(tally(states)));
console.log('Sentence 5.22–12.24s:',JSON.stringify(tally(states.slice(126,294))));
console.log('QC at exact 5–12s:',JSON.stringify(Array.from({length:8},(_,i)=>[(i+5),names[states[(i+5)*24]]])));
if(Object.values(tally(states.slice(126,294))).filter(x=>x>=3).length<4)throw Error('Insufficient mouth variety');
fs.writeFileSync('src/character-poses.json',JSON.stringify(states)+'\n');
