const classify=(ch,prev,next)=>{
 if('مبپ'.includes(ch))return [0,.68];
 if('اآأع'.includes(ch)||ch==='ہ'&&!next)return [2,ch==='ع'?1.05:1.8];
 if(ch==='و')return [3,1.68];
 if('یےئی'.includes(ch))return [4,1.58];
 if('سشصزژثظفچج'.includes(ch))return [4,.82];
 if('ھحخغ'.includes(ch))return [1,.74];
 return [1,.85];
};
function letterEvidence(words,fps=24,frames=714){
 const states=Array(frames).fill(0),duration=Array(frames).fill(0);
 for(const {word,start,end} of words){
  const chars=[...word.normalize('NFKC')].filter(x=>/\p{L}/u.test(x));
  const all=chars.flatMap((ch,i)=>'اآأعہویےئی'.includes(ch)?[classify(ch,chars[i-1],chars[i+1])]:[]);
  const nuclei=all.filter(([p],i)=>!i||p!==all[i-1][0]);
  const count=Math.max(1,Math.min(3,nuclei.length,Math.floor((end-start)*fps/6)));
  const poses=nuclei.length?Array.from({length:count},(_,i)=>nuclei[Math.floor((i+.5)*nuclei.length/count)]):[[chars.some(x=>'سشصزژثظفچج'.includes(x))?4:1,1]];
  if(!poses.length)continue;
  const a=start*fps,b=end*fps,span=b-a,total=poses.reduce((s,p)=>s+p[1],0);
  let cursor=a;
  for(const [p,weight] of poses){const edge=cursor+span*weight/total;for(let f=Math.max(0,Math.floor(cursor));f<Math.min(frames,Math.ceil(edge));f++){const overlap=Math.min(f+1,edge)-Math.max(f,cursor);if(overlap>duration[f]){states[f]=p;duration[f]=overlap;}}cursor=edge;}
 }
 return {states,duration};
}
export function buildVisemes(words,fps=24,frames=714){
 const {states,duration}=letterEvidence(words,fps,frames), hold=Math.ceil(fps/4), out=Array(frames).fill(0);
 const spoken=duration.map(x=>x>.25);
 for(let a=0;a<frames;){
  if(!spoken[a]){a++;continue;}
  let b=a+1;
  while(b<frames){if(spoken[b]){b++;continue;}let k=b;while(k<frames&&!spoken[k]&&k-b<hold)k++;if(k===frames||k-b>=hold)break;b=k;}
  for(let f=a;f<b;){
   const edge=b-f<2*hold?b:f+hold;
   const score=[0,0,0,0,0];
   for(let k=f;k<edge;k++)if(spoken[k])score[states[k]]+=duration[k];
   const prev=f>a?out[f-1]:1, pose=score.reduce((best,v,p)=>v>score[best]?p:best,prev);
   out.fill(pose,f,edge); f=edge;
  }
  a=b;
 }
 return out;
}
