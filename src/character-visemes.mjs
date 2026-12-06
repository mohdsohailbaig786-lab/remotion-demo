const classify=(ch,prev,next)=>{
 if('مبپ'.includes(ch))return [0,.68];
 if('اآأع'.includes(ch)||ch==='ہ'&&!next)return [2,ch==='ع'?1.05:1.8];
 if(ch==='و')return [3,1.68];
 if('یےئی'.includes(ch))return [4,1.58];
 if('سشصزژثظفچج'.includes(ch))return [4,.82];
 if('ھحخغ'.includes(ch))return [1,.74];
 return [1,.85];
};
export function buildVisemes(words,fps=24,frames=714){
 const states=Array(frames).fill(0),duration=Array(frames).fill(0);
 for(const {word,start,end} of words){
  const chars=[...word.normalize('NFKC')].filter(x=>/\p{L}/u.test(x));
  const poses=chars.map((ch,i)=>classify(ch,chars[i-1],chars[i+1]));
  if(!poses.length)continue;
  const a=start*fps,b=end*fps,span=b-a,total=poses.reduce((s,p)=>s+p[1],0);
  let cursor=a;
  for(const [p,weight] of poses){const edge=cursor+span*weight/total;for(let f=Math.max(0,Math.floor(cursor));f<Math.min(frames,Math.ceil(edge));f++){const overlap=Math.min(f+1,edge)-Math.max(f,cursor);if(overlap>duration[f]){states[f]=p;duration[f]=overlap;}}cursor=edge;}
 }
 return states;
}
