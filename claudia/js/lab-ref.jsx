/* Lab reference ranges: which range applies to a result, and how the result compares.
   Rules (set by the product owner):
   - The lab report's own range is the primary source. Ranges are never invented.
   - A range from another source is used only when the user adds it with its source and date.
   - Children, pregnancy, sex and cycle phase: a range is applied only when it fits the patient;
     when that cannot be checked, the result is shown as "Not evaluated".
   - Reference intervals, clinical decision limits and the personal baseline are kept separate.
   Exposes window.LabRef. Loaded after organ-atlas.jsx, before lab-import.jsx. */
(function(){
const CKEY='flo_labctx_v1';
const all=()=>{try{return JSON.parse(localStorage.getItem(CKEY))||{};}catch(e){return {};}};
function getCtx(pk){return (pk&&all()[pk])||{};}
function setCtx(pk,c){if(!pk)return;const a=all();a[pk]={...(a[pk]||{}),...c};try{localStorage.setItem(CKEY,JSON.stringify(a));}catch(e){}window.dispatchEvent(new Event('flo-labs-change'));}

/* Tests whose reference intervals are known to differ in pregnancy, childhood, by sex or by cycle phase.
   Used only to decide when to ask or hold back, never to supply a range. */
const PREG=new Set(['tsh','ft4','ft3','hgb','cbc','alp','creatinine','egfr','bun','albumin','e2','prog','prl','lh','fsh','ttest','shbg','cortisol','ferritin','calcium','tg','ldl','hdl','glucose','hba1c','aldo','renin','dheas','amh']);
const CHILD=new Set(['alp','creatinine','egfr','hgb','cbc','igf1','ttest','ftest','e2','lh','fsh','dheas','shbg','prog','amh','calcium','bun','bili']);
const SEX=new Set(['hgb','cbc','creatinine','egfr','ferritin','ttest','ftest','e2','prog','lh','fsh','shbg','dheas','prl','ggt','alt','hdl','amh']);

const norm=s=>String(s||'').replace(/İ/g,'i').replace(/I/g,'i').toLowerCase().replace(/ı/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c');
const NUM='(\\d+(?:[.,]\\d+)?)';
const RANGE=new RegExp(NUM+'\\s*[-–—]\\s*'+NUM+'|([<>≤≥]=?)\\s*'+NUM);
const AGE=/(?:[<>≤≥]\s*)?\d+\s*(?:[-–]\s*\d+\s*)?(?:yaş|yas|years|yrs|yıl|y)(?![a-zA-Z])(?:\s*(?:ve üzeri|ve uzeri|and over|\+|or older))?/gi;
const toNum=s=>{const n=parseFloat(String(s).replace(',','.'));return isNaN(n)?null:n;};
const LABELS='[EKMF](?=\\s*:)|erkek|kadin|kadın|male|female|men|women|cocuk|çocuk|child|children|pediatri|pediatric|yetiskin|yetişkin|adult|gebe|gebelik|pregnan|non-?pregnant|[123]\\.?\\s*trimester|first trimester|second trimester|third trimester|trimester|folik|follic|ovul|luteal|postmenop|post-menop|premenop|yenidogan|yenidoğan|newborn|ergen|adolescent|\\d+\\s*[-–]\\s*\\d+\\s*(?:yas|yaş|years|yrs|y)(?![a-zA-Z])';

/* Population a range label refers to. */
function popOf(label){
  const l=norm(label),p={};
  if(/female|women|kadin|\bf\b|\bk\b/.test(l))p.sex='female';else if(/\bmale\b|\bmen\b|erkek|\bm\b|\be\b/.test(l))p.sex='male';
  if(/non-?pregnant|gebe olmayan/.test(l))p.pregnant=false;
  else if(/gebe|gebelik|pregnan|trimester/.test(l)){p.pregnant=true;const t=l.match(/\b([123])\.?\s*(?:trimester|tm)|(first|second|third)\s*trimester|\bt([123])\b/);if(t)p.trimester=+(t[1]||t[3]||({first:1,second:2,third:3})[t[2]]);}
  const ar=l.match(/(\d+)\s*[-–]\s*(\d+)\s*(?:yas|years|yrs|y)\b/);if(ar){p.ageMin=+ar[1];p.ageMax=+ar[2];}
  const ao=l.match(/(?:>|≥|over|uzeri)\s*(\d+)\s*(?:yas|years|yrs|y)\b|(\d+)\s*(?:yas|years|yrs|y)\s*(?:ve uzeri|and over|\+|or older)/);if(ao)p.ageMin=+(ao[1]||ao[2]);
  if(/cocuk|child|pediatri|yenidogan|newborn|ergen|adolescent|infant|bebek/.test(l))p.child=true;
  if(/yetiskin|adult/.test(l))p.adult=true;
  if(/folik|follic/.test(l))p.phase='follicular';else if(/ovul/.test(l))p.phase='ovulatory';else if(/luteal/.test(l))p.phase='luteal';else if(/postmenop|post-menop/.test(l))p.phase='postmenopausal';
  return p;
}
const popSize=p=>Object.keys(p).length;
const POPTXT=p=>{const t=[];if(p.sex)t.push(p.sex==='male'?'male':'female');if(p.child)t.push('children');if(p.adult)t.push('adults');if(p.ageMin!=null||p.ageMax!=null)t.push((p.ageMin!=null?p.ageMin:0)+(p.ageMax!=null?'–'+p.ageMax:'+')+' years');if(p.pregnant===true)t.push(p.trimester?'pregnancy, trimester '+p.trimester:'pregnancy');if(p.pregnant===false)t.push('not pregnant');if(p.phase)t.push(p.phase+' phase');return t.join(', ');};

/* Split the reference text printed for one test into candidate ranges, each with its population. */
function parseRanges(text){
  if(!text)return [];
  const re=new RegExp('(?=\\b(?:'+LABELS+'))','gi');
  const raw=String(text).replace(re,'\n').split(/\s*(?:;|\n|\|)\s*|\s+\/\s+/).map(s=>s.trim()).filter(Boolean);
  /* a piece without numbers to compare (a label, "1.", an age group) belongs to the next piece */
  const segs=[];let carry='';raw.forEach(x=>{if(!RANGE.test(x.replace(AGE,' '))){carry+=(carry?' ':'')+x;return;}segs.push((carry?carry+' ':'')+x);carry='';});
  const out=[];
  segs.forEach(seg=>{const m=seg.replace(AGE,' ').match(RANGE);if(!m)return;
    let low=null,high=null;if(m[1]!=null){low=toNum(m[1]);high=toNum(m[2]);}else{const v=toNum(m[4]);if(/[>≥]/.test(m[3]))low=v;else high=v;}
    const label=seg.replace(m[0],' ').replace(/[:()]/g,' ').replace(/\s+/g,' ').trim();
    out.push({low,high,label,pop:popOf(label),text:seg});});
  /* a population word on its own segment followed by a bare range ("Kadın" / "0,5-0,9") */
  return out;
}

/* Patient context for a record: what the report said at the time, then the saved profile. */
function ptFor(rec,ctx){
  const p={...(rec&&rec.pt||{})};ctx=ctx||{};
  if(!p.sex&&ctx.sex)p.sex=ctx.sex;
  if(p.age==null&&ctx.birthYear){const y=(rec&&rec.dateSort?+rec.dateSort.slice(0,4):new Date().getFullYear());p.age=y-ctx.birthYear;p.ageApprox=true;}
  return p;
}
function fits(c,pt){
  const p=c.pop,need=[];let ok=true;
  if(p.sex){if(!pt.sex)need.push('sex');else if(pt.sex!==p.sex)ok=false;}
  if(p.child||p.adult||p.ageMin!=null||p.ageMax!=null){if(pt.age==null)need.push('age');else{const a=pt.age;if(p.child&&a>=18)ok=false;if(p.adult&&a<18)ok=false;if(p.ageMin!=null&&a<p.ageMin)ok=false;if(p.ageMax!=null&&a>p.ageMax)ok=false;}}
  if(p.pregnant===true){if(pt.pregnant==null)need.push('pregnancy');else if(!pt.pregnant)ok=false;else if(p.trimester){if(!pt.trimester)need.push('trimester');else if(pt.trimester!==p.trimester)ok=false;}}
  if(p.pregnant===false&&pt.pregnant===true)ok=false;
  if(p.phase&&pt.pregnant===true)return {ok:false,need:[]}; /* cycle-phase ranges do not apply in pregnancy */
  if(p.phase){if(!pt.phase)need.push('phase');else if(pt.phase!==p.phase)ok=false;}
  return {ok,need};
}
/* Pick the printed range that applies. */
function choose(cands,pt){
  if(!cands||!cands.length)return {state:'none'};
  if(cands.length===1&&!popSize(cands[0].pop))return {state:'ok',range:cands[0]};
  const f=cands.map(c=>({c,...fits(c,pt)})).filter(x=>x.ok);
  const need=[...new Set(f.flatMap(x=>x.need))];
  if(need.length)return {state:'needs',need};
  if(!f.length)return {state:'nomatch'};
  let best=f.filter(x=>!x.need.length);
  if(pt.pregnant){const pr=best.filter(x=>x.c.pop.pregnant===true);if(pr.length)best=pr;}
  const top=Math.max(...best.map(x=>popSize(x.c.pop)));best=best.filter(x=>popSize(x.c.pop)===top);
  const same=best.every(x=>x.c.low===best[0].c.low&&x.c.high===best[0].c.high);
  if(!same)return {state:'ambiguous'};
  return {state:'ok',range:best[0].c};
}
const NEEDTXT={sex:'sex',age:'age',pregnancy:'whether you were pregnant',trimester:'the pregnancy trimester',phase:'the menstrual cycle phase'};

const S={within:['Within reference interval','#065f46','#d1fae5'],below:['Below reference interval','#b45309','#fef3c7'],above:['Above reference interval','#b91c1c','#fee2e2'],ne:['Not evaluated','#475569','#f1f5f9'],rep:['Reported normal','#065f46','#d1fae5']};

/* Evaluate one saved result. Returns {key,label,color,bg,reason,range,source,warnings}. */
function evaluate(rec,ctx){
  const pt=ptFor(rec,ctx),w=[...(rec.verify&&!rec.verified?rec.verify:[])],k=rec.key;
  const out=(st,reason,extra)=>({key:st,label:S[st][0],color:S[st][1],bg:S[st][2],reason:reason||'',warnings:w,pt,...(extra||{})});
  if(rec.value==null){if(rec.reported==='in'&&/normal|within/i.test(rec.text||''))return out('rep','As written in your health record.');return out('ne','No numeric result.');}
  if(w.length)return out('ne','Needs your check before it is compared: '+w.join('; ')+'.');
  /* 1. ranges printed on the report, 2. a single range (report or entered by you), 3. a range you added from another source */
  let range=null,source=null;
  const cands=rec.ranges&&rec.ranges.length?rec.ranges:(rec.low!=null||rec.high!=null)?[{low:rec.low,high:rec.high,label:rec.rangeLabel||'',pop:rec.rangePop||{},text:rec.rangeText||''}]:[];
  if(cands.length){
    const ch=choose(cands,pt);
    if(ch.state==='needs')return out('ne','The report gives different ranges for different groups. Add '+ch.need.map(n=>NEEDTXT[n]).join(' and ')+' to pick the right one.',{need:ch.need});
    if(ch.state==='nomatch'){const kid=pt.age!=null&&pt.age<18;return out('ne',kid&&cands.every(c=>c.pop&&c.pop.adult)?'The report only prints an adult range. Adult ranges are not applied to a child automatically.':pt.pregnant===true&&!cands.some(c=>c.pop&&c.pop.pregnant===true)?'The report prints no pregnancy range for this test. Non-pregnancy ranges are not applied in pregnancy automatically.':'None of the ranges printed on the report fits the patient details on file.');}
    if(ch.state==='ambiguous')return out('ne','More than one printed range could apply. Choose the right one in the result details.');
    if(rec.rangePick!=null&&cands[rec.rangePick])range=cands[rec.rangePick];else range=ch.range;
    source=rec.rangeSource==='user'?'Entered by you from the lab report':rec.rangeSource==='report'||/^PDF|^Image/.test(rec.source||'')?'Lab report'+(rec.lab?' ('+rec.lab+')':''):'Entered by you';
  }else if(rec.ext&&(rec.ext.low!=null||rec.ext.high!=null)){
    if(rec.ext.unit&&rec.unit&&norm(rec.ext.unit)!==norm(rec.unit))return out('ne','The external range is in '+rec.ext.unit+' but the result is in '+rec.unit+'. Units are not converted.');
    range={low:rec.ext.low,high:rec.ext.high,pop:rec.ext.pop||{},label:''};source='External reference: '+rec.ext.src+(rec.ext.date?' ('+rec.ext.date+')':'');
  }else return out('ne',pt.age!=null&&pt.age<18?'Reference range unavailable – clinical verification required.':'Reference range unavailable – verification required.');
  /* special populations: do not stretch a range to a group it was not made for */
  const p=range.pop||{},fromReport=/^Lab report/.test(source||'');
  if(pt.age!=null&&pt.age<18&&CHILD.has(k)&&!(p.child||p.ageMax!=null&&p.ageMax<18)&&(p.adult||!fromReport))return out('ne','The patient is a child and this range is not marked for children.',{range,source});
  if(pt.pregnant&&PREG.has(k)&&p.pregnant!==true&&!rec.rangeConfirmed)return out('ne','This range is not marked for pregnancy, and this test changes in pregnancy. Confirm with the lab that it applies.',{range,source,canConfirm:true});
  if(range.low==null&&range.high==null)return out('ne','No limits could be read from the range.');
  const v=rec.value;const st=range.low!=null&&v<range.low?'below':range.high!=null&&v>range.high?'above':'within';
  const notes=[];if(pt.ageApprox&&popSize(p))notes.push('Age estimated from your birth year.');
  if(pt.age!=null&&pt.age<18&&CHILD.has(k)&&!popSize(p)&&fromReport)notes.push('The patient is a child. The lab printed this range on the report, but check it is the paediatric range.');
  return out(st,'',{range,source,notes});
}
const fmtRange=(r,unit)=>!r?'':(r.low!=null&&r.high!=null?r.low+' – '+r.high:r.low!=null?'≥ '+r.low:r.high!=null?'≤ '+r.high:'')+(unit?' '+unit:'');

/* B. Clinical decision limits: thresholds used in specific clinical decisions. Not reference intervals.
   Each comes with its source; only compared when the unit matches exactly (no conversion). */
const DL={
  hba1c:{unit:'%',bands:[[null,5.7,'Below 5.7%'],[5.7,6.5,'5.7–6.4%: prediabetes range'],[6.5,null,'6.5% or higher: diabetes threshold']],src:'American Diabetes Association, “Diagnosis”',url:'https://diabetes.org/about-diabetes/diagnosis',checked:'13 Dec 2026',note:'Used by clinicians for diagnosis, normally confirmed by a repeat test. Not used this way in pregnancy.'},
  glucose:{unit:'mg/dL',bands:[[null,100,'Below 100 mg/dL'],[100,126,'100–125 mg/dL: prediabetes range (fasting)'],[126,null,'126 mg/dL or higher: diabetes threshold (fasting)']],src:'American Diabetes Association, “Diagnosis”',url:'https://diabetes.org/about-diabetes/diagnosis',checked:'13 Dec 2026',note:'Applies only to a fasting sample, and not in pregnancy.',fasting:true},
  egfr:{unit:'mL/min/1.73m²',bands:[[90,null,'G1: 90 or more'],[60,90,'G2: 60–89'],[45,60,'G3a: 45–59'],[30,45,'G3b: 30–44'],[15,30,'G4: 15–29'],[null,15,'G5: below 15']],src:'KDIGO 2024 Clinical Practice Guideline for CKD, GFR categories',url:'https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf',checked:'13 Dec 2026',note:'A category describes kidney filtration. Chronic kidney disease is only considered when changes last more than 3 months, together with other findings. Adult equations; not for children.'},
};
const unitKey=u=>norm(u).replace(/[µμ]/g,'u').replace(/\s/g,'').replace(/,/g,'.').replace(/\/dk\b|\/dak/g,'/min').replace(/m2$/,'m²');
function decision(rec,pt){
  const d=DL[rec.key];if(!d||rec.value==null)return null;
  if(unitKey(rec.unit)!==unitKey(d.unit))return {d,band:null,why:'The result is in '+(rec.unit||'an unknown unit')+'; these limits are in '+d.unit+'. Units are not converted.'};
  if(rec.key==='glucose'&&rec.pt&&rec.pt.fasting===false)return {d,band:null,why:'Not a fasting sample.'};
  if(pt&&pt.pregnant&&rec.key!=='egfr')return {d,band:null,why:'Not used this way in pregnancy.'};
  if(rec.key==='egfr'&&pt&&pt.age!=null&&pt.age<18)return {d,band:null,why:'Adult categories; not for children.'};
  const v=rec.value,band=d.bands.find(([lo,hi])=>(lo==null||v>=lo)&&(hi==null||v<hi));
  return {d,band:band?band[2]:null,why:rec.key==='glucose'&&!(rec.pt&&rec.pt.fasting)?'Fasting status not recorded.':''};
}

/* C. Personal baseline: the user's own earlier results for the same test, same unit only. */
function baseline(rs){
  const v=rs.filter(r=>r.value!=null);if(v.length<2)return null;
  const [l,...prev]=v,same=prev.filter(r=>unitKey(r.unit)===unitKey(l.unit));
  if(!same.length)return {note:'Earlier results use a different unit, so they are not compared.'};
  const p=same[0],d=l.value-p.value,pct=p.value?d/p.value*100:null,mean=same.reduce((s,r)=>s+r.value,0)/same.length;
  return {prev:p,change:d,pct,mean:same.length>=2?mean:null,n:same.length};
}

window.LabRef={getCtx,setCtx,parseRanges,popOf,POPTXT,choose,evaluate,decision,baseline,fmtRange,ptFor,DL,NEEDTXT,PREG,CHILD,SEX,S,norm};
})();
