import json, re, sys, unicodedata, os
from pathlib import Path
from difflib import SequenceMatcher
src=Path('src/CharacterDemo.tsx').read_text()
cues=json.loads(re.search(r'^const cues:\[number,string\]\[\]=(.+);$',src,re.M)[1])
ends=[x[0] for x in cues[1:]]+[29.71]
known=[(i,w) for i,(_,line) in enumerate(cues) for w in re.findall(r'[\u0600-\u06ff]+',line) if re.search(r'[^،۔؟]',w)]
if len(sys.argv)>1 and sys.argv[1] in ('small','medium'):
 from faster_whisper import WhisperModel
 model=WhisperModel(sys.argv[1],device='cpu',compute_type='int8',cpu_threads=4)
 segments,_=model.transcribe('/tmp/character-urdu.wav',language='ur',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
 words=[(w.word.strip(),w.start,w.end) for seg in segments for w in (seg.words or []) if w.end>w.start]
 Path('/tmp/urdu-'+sys.argv[1]+'.json').write_text(json.dumps(words,ensure_ascii=False))
 sys.exit()
def norm(s):
 s=unicodedata.normalize('NFKC',s).translate(str.maketrans('يىكۀةآأإ','ییکہہااا'))
 return ''.join(c for c in s if unicodedata.category(c)=='Lo')
def aligned(path):
 raw=json.loads(path.read_text()) if path.exists() else []
 a=[(norm(w),s,e) for w,s,e in raw if norm(w)]
 expected=[norm(w) for _,w in known]
 hit={}
 for block in SequenceMatcher(None,expected,[x[0] for x in a],autojunk=False).get_matching_blocks():
  for k in range(block.size):
   ix=block.a+k; phrase=known[ix][0]; _,start,end=a[block.b+k]; lo,hi=cues[phrase][0],ends[phrase]
   if lo-.42<=(start+end)/2<=hi+.32 and min(hi,end)-max(lo,start)>.045:
    hit[ix]=(max(lo,start),min(hi,end))
 return hit
small=aligned(Path('/tmp/urdu-small.json')); medium=aligned(Path('/tmp/urdu-medium.json'))
if len(sys.argv)>1 and sys.argv[1]=='accepted': sys.exit(0 if len(small)>=.78*len(known) else 1)
best,model=(medium,'medium') if len(medium)>len(small) else (small,'small')
if len(best)<.57*len(known): best={};model=None
result=[]
for p,(start,_) in enumerate(cues):
 ids=[i for i,(j,w) in enumerate(known) if j==p]; end=ends[p]
 anchors={k:best[i] for k,i in enumerate(ids) if i in best}
 for k,i in enumerate(ids):
  if k in anchors:
   a,b=anchors[k]; kind='whisper-'+model
   if k-1 in anchors: a=max(a,anchors[k-1][1])
  else:
   left=max([x for x in anchors if x<k],default=-1);right=min([x for x in anchors if x>k],default=len(ids));
   lo=start if left<0 else anchors[left][1]; hi=end-.08 if right==len(ids) else anchors[right][0]
   a=lo+(hi-lo)*(k-left-1)/(right-left-1); b=lo+(hi-lo)*(k-left)/(right-left-1)-.035;kind='caption-even'
  if b<=a+.018:
   if k not in anchors: continue
   b=min(end,a+.018)
  result.append(dict(word=known[i][1],start=round(a,3),end=round(b,3),phrase=p,source=kind))
for item in result:
 assert cues[item['phrase']][0]-.001<=item['start']<item['end']<=ends[item['phrase']]+.001, item
summary=dict(source=('faster-whisper-'+model if model else 'caption-even-fallback'),whisperWords=sum(x['source'].startswith('whisper') for x in result),interpolatedWords=sum(x['source']=='caption-even' for x in result),expectedWords=len(known),smallMatches=len(small),mediumMatches=len(medium))
Path('public/word-timings.json').write_text(json.dumps(dict(**summary,words=result),ensure_ascii=False,indent=2)+'\n')
print(json.dumps(summary)); print(' | '.join(f"{w['word']} {w['start']:.2f}–{w['end']:.2f}" for w in result))
if os.getenv('GITHUB_STEP_SUMMARY'):
 with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f: f.write('Word timing: '+json.dumps(summary)+'\n\n')
