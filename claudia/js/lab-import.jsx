/* Lab report import: reads a lab report in the browser, PDF with pdf.js (vendor/pdfjs, Apache-2.0) or JPG/PNG with
   Tesseract OCR (vendor/tesseract, Apache-2.0), finds known tests with value, unit and the reference text printed by the lab,
   reads patient details that decide which printed range applies, flags anything uncertain, and asks the user to review
   before anything is saved. The file never leaves the device. Values and ranges come only from the report.
   Exposes window.LabImport = {Button, Dialog, parse}. Loaded after lab-ref.jsx. */
(function(){
const {useState,useRef,useEffect}=React;
/* Test-name patterns (Turkish and English). Order matters: specific names first. */
const ALIASES=[
  ['hba1c',/hba1c|hb\s?a1c|\ba1c\b|glike?(?:lize|ozile) hemoglobin|glycated h/i],
  ['ftest',/(serbest|free)\s+testosteron/i],['ttest',/testosteron/i],
  ['ft4',/(serbest|free)\s*t4|\bs?ft4\b|\bst4\b/i],['ft3',/(serbest|free)\s*t3|\bs?ft3\b|\bst3\b/i],
  ['tpo',/tpo/i],['tsh',/\btsh\b|tiroid stim|thyroid[- ]stim|thyrotropin/i],
  ['cpep',/c[- ]?pept/i],['insulin',/[iİı]ns[üu]lin/i],['glucose',/glukoz|glucose|kan şekeri/i],
  ['alt',/^alt\b|\bsgpt\b|alanin/i],['ast',/^ast\b|\bsgot\b|aspartat/i],['ggt',/\bggt\b|gama glutamil|gamma[- ]?glutamyl/i],
  ['alp',/^alp\b|alkalen|alkaline phos/i],['bili',/bilirubin(?!.*(direkt|direct|indirekt|indirect))/i],['albumin',/alb[üu]min/i],
  ['egfr',/\be?gfr\b/i],['creatinine',/kreatinin|creatinine/i],['bun',/\bbun\b|[üu]re azotu|urea nitrogen/i],
  ['sodium',/sodyum|sodium|^na\b/i],['potassium',/potasyum|potassium|^k\b/i],['calcium',/kalsiyum|calcium|^ca\b/i],
  ['ldl',/\bldl\b/i],['hdl',/\bhdl\b/i],['tg',/trigliserid|triglycerid/i],
  ['ferritin',/ferritin/i],['vitd',/vitamin\s*d|d vitamini|25[- ]?\(?oh\)?|25[- ]hidroksi|25[- ]hydroxy/i],['b12',/b\s?12|kobalamin|cobalamin/i],
  ['hgb',/^h(a)?emoglobin\b|^hgb\b|^hb\b/i],['cortisol',/kortizol|cortisol/i],['pth',/parathormon|parathyroid hormone|\bpth\b/i],
  ['shbg',/shbg/i],['e2',/estradiol|\be2\b/i],['prog',/progesteron/i],['lh',/^lh\b/i],['fsh',/^fsh\b/i],['prl',/prolaktin|prolactin/i],
  ['acth',/acth/i],['amh',/\bamh\b|anti[- ]?m[üu]ller/i],['aldo',/aldosteron/i],['renin',/\brenin\b/i],['bnp',/\bbnp\b|natri[üu]retik|natriuretic/i],['troponin',/troponin/i],['dheas',/dhea/i],['igf1',/igf[- ]?1|somatomedin/i],['lipase',/lipaz|lipase/i],
];
const NUM=/^[<>≤≥]?\s*\d+(?:[.,]\d+)?$/;
const toNum=s=>{const n=parseFloat(String(s).replace(/[<>≤≥\s]/g,'').replace(',','.'));return isNaN(n)?null:n;};
const RANGE=/(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)|([<>≤≥]=?)\s*(\d+(?:[.,]\d+)?)/;
const POPW=/erkek|kad[iı]n|\bmale\b|female|\bmen\b|women|[çc]ocuk|child|pediat|yeti[şs]kin|adult|gebe|pregnan|trimester|folik|follic|ovul|luteal|menop|ya[şs]\b|years|^[EKMF]\s*:/i;
function isoDate(s){const m=s.match(/(\d{1,2})[./](\d{1,2})[./](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');const n=s.match(/(\d{4})-(\d{2})-(\d{2})/);return n?n[0]:null;}
const tr=s=>(window.LabRef?LabRef.norm(s):String(s).toLowerCase());

/* Group text pieces into lines by their y position, then into cells by x gaps.
   items: {s,x,y,w,h,conf}; y grows upward (pdf.js) so lines are sorted top to bottom by -y. */
function linesOf(items,gapOf){
  const rows=[];items.filter(i=>i.s&&i.s.trim()).forEach(i=>{const tol=Math.max(2.5,(i.h||0)*.45);let r=rows.find(r=>Math.abs(r.y-i.y)<tol);if(!r){r={y:i.y,cells:[]};rows.push(r);}r.cells.push({...i,s:i.s.trim()});});
  rows.sort((a,b)=>b.y-a.y);
  return rows.map(r=>{r.cells.sort((a,b)=>a.x-b.x);const cells=[];r.cells.forEach(c=>{const last=cells[cells.length-1];if(last&&c.x-(last.x+last.w)<gapOf(c,last)){last.s+=' '+c.s;last.w=c.x+c.w-last.x;last.h=Math.max(last.h||0,c.h||0);last.conf=Math.min(last.conf,c.conf);}else cells.push({...c});});return cells.map(c=>({s:c.s,conf:c.conf==null?100:c.conf}));});
}

/* Patient details printed on the report (never the name). */
function patientOf(text,sampleDate){
  const t=tr(text),p={};
  const sx=t.match(/(?:cinsiyet|sex|gender)\s*[:\-]?\s*(erkek|kadin|male|female|e|k|m|f)\b/);if(sx)p.sex=/^(kadin|female|k|f)$/.test(sx[1])?'female':'male';
  const ag=t.match(/(?:yas|age)\s*[:\-]?\s*(\d{1,3})\b/);if(ag)p.age=+ag[1];
  const db=t.match(/(?:dogum tarihi|date of birth|dob|birth date)\s*[:\-]?\s*(\d{1,2}[./]\d{1,2}[./]\d{4}|\d{4}-\d{2}-\d{2})/);
  if(db){const iso=isoDate(db[1]);if(iso){p.birth=iso;const ref=sampleDate||new Date().toISOString().slice(0,10);let a=+ref.slice(0,4)-+iso.slice(0,4);if(ref.slice(5)<iso.slice(5))a--;p.age=a;}}
  if(/gebelik|gebe\b|pregnan/.test(t)){
    if(/gebelik\s*[:\-]?\s*(yok|hayir|no)\b|pregnan\w*\s*[:\-]?\s*(no|none)\b|gebe degil|not pregnant/.test(t))p.pregnant=false;
    else{const wk=t.match(/(?:gebelik haftasi|gestational age|hafta|week)\s*[:\-]?\s*(\d{1,2})/),tm=t.match(/(?:trimester|gebelik donemi)\s*[:\-]\s*([123])\b|(first|second|third)\s*trimester\s*(?:pregnan|gebe)/);
      if(wk||tm||/gebelik\s*[:\-]?\s*(var|evet|yes)\b|pregnan\w*\s*[:\-]?\s*yes/.test(t)){p.pregnant=true;if(wk&&+wk[1]>=1&&+wk[1]<=42){const w=+wk[1];p.trimester=w<14?1:w<28?2:3;p.week=w;}else if(tm)p.trimester=+(tm[1]||({first:1,second:2,third:3})[tm[2]]);}}}
  const fs=t.match(/(?:aclik|fasting)\s*(?:durumu|status)?\s*[:\-]?\s*(evet|var|yes|hayir|yok|no|tok)\b/);if(fs)p.fasting=/evet|var|yes/.test(fs[1]);
  return p;
}

function parseLines(lines,B){
  const found=[],skipped=[],notes=[];let date=null,lab=null,last=null,since=9;const head=[];
  lines.forEach((cells,li)=>{
    const ss=cells.map(c=>c.s),text=ss.join(' ');since++;
    if(li<25||!found.length)head.push(text);
    if(!date&&/numune|sample|collect|al[ıi]nma|tarih|date/i.test(text)&&!/do[gğ]um|birth/i.test(text)){const d=isoDate(text);if(d)date=d;}
    if(!lab&&/laborat/i.test(text)&&ss.length<=2&&text.length<70)lab=text;
    const vi=ss.findIndex((c,i)=>i>0&&NUM.test(c));
    if(vi<1){
      /* continuation of the last test's reference text, or a note */
      if(last&&since<=3&&RANGE.test(text)&&(POPW.test(text)||!/[a-zçğıöşü]{4,}/i.test(text.replace(POPW,'')))){last.rangeText+=(last.rangeText?'\n':'')+text;since=0;return;}
      if(/^\s*(\*|not\b|note\b|a[çc][ıi]klama|yorum|comment)/i.test(text)){if(last&&since<=3)last.refNote=(last.refNote?last.refNote+' ':'')+text;else notes.push(text);}
      return;}
    const name=ss.slice(0,vi).join(' ');const hit=ALIASES.find(([,re])=>re.test(name));
    if(!hit){if(name.length<60&&!/sayfa|page|tarih|date|ya[şs]|age|test|referans|reference/i.test(name))skipped.push(name);last=null;return;}
    const key=hit[0];if(!B[key]){last=null;return;}
    const rest=cells.slice(vi+1);let unit='',rt=[];
    rest.forEach(c=>{if(RANGE.test(c.s)||POPW.test(c.s))rt.push(c.s);else if(!unit&&!rt.length&&!/^[YDHLN↑↓*]$/i.test(c.s)&&!NUM.test(c.s))unit=c.s;});
    if(found.some(f=>f.key===key)){last=null;return;} /* keep the first row for each test */
    const conf=Math.min(cells[vi].conf,...cells.slice(0,vi).map(c=>c.conf),...rest.map(c=>c.conf));
    last={key,name,raw:ss[vi],value:toNum(ss[vi]),unit:unit||'',unitGuess:!unit,rangeText:rt.join(' '),conf,ok:true};found.push(last);since=0;
  });
  const pt=patientOf(head.join('\n'),date);
  found.forEach(f=>{
    const v=[];
    if(/^[<>≤≥]/.test(f.raw))v.push('the result is reported as a limit ('+f.raw+'), not an exact value');
    if(f.unitGuess)v.push('no unit was found next to the result');
    if(f.conf<80)v.push('the text was hard to read in the image');
    f.ranges=window.LabRef?LabRef.parseRanges(f.rangeText):[];
    if(f.rangeText&&!f.ranges.length)v.push('the reference text could not be read: “'+f.rangeText+'”');
    if(f.ranges.length===1&&!Object.keys(f.ranges[0].pop).length){f.low=f.ranges[0].low;f.high=f.ranges[0].high;}
    f.verify=v;f.verified=false;
  });
  return {found,skipped,date,lab,pt,notes};
}

/* ---- readers: text PDFs with pdf.js, images with Tesseract OCR; both run on this device */
const vend=p=>new URL('vendor/'+p,location.href).href;
let pdfjsP=null;
function loadPdfjs(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  if(!pdfjsP)pdfjsP=new Promise((ok,no)=>{const base=vend('pdfjs/');
    const t=setTimeout(()=>{pdfjsP=null;no(new Error('The PDF reader could not be loaded.'));},20000);
    window.addEventListener('flo-pdfjs-ready',()=>{clearTimeout(t);window.pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';ok(window.pdfjsLib);},{once:true});
    const s=document.createElement('script');s.type='module';s.textContent='import * as p from "'+base+'pdf.min.mjs";window.pdfjsLib=p;window.dispatchEvent(new Event("flo-pdfjs-ready"));';document.head.appendChild(s);});
  return pdfjsP;
}
let tessP=null;
function loadTesseract(){
  if(window.Tesseract)return Promise.resolve(window.Tesseract);
  if(!tessP)tessP=new Promise((ok,no)=>{const s=document.createElement('script');s.src=vend('tesseract/tesseract.min.js');s.onload=()=>ok(window.Tesseract);s.onerror=()=>{tessP=null;no(new Error('The image reader could not be loaded.'));};document.head.appendChild(s);});
  return tessP;
}
async function readPdf(file){
  const lib=await loadPdfjs();const data=new Uint8Array(await file.arrayBuffer());
  const doc=await lib.getDocument({data,isEvalSupported:false,disableFontFace:true}).promise;let lines=[];
  for(let i=1;i<=Math.min(doc.numPages,10);i++){const pg=await doc.getPage(i);const tc=await pg.getTextContent();
    lines=lines.concat(linesOf(tc.items.map(it=>({s:it.str,x:it.transform[4],y:it.transform[5]-(i*2000),w:it.width||0,h:it.height||Math.abs(it.transform[3])||8,conf:100})),()=>3));}
  doc.destroy();return lines;
}
async function readImage(file,onStep){
  const T=await loadTesseract();onStep&&onStep('Starting the image reader…');
  const w=await T.createWorker(['tur','eng'],1,{workerPath:vend('tesseract/worker.min.js'),corePath:vend('tesseract/core/'),langPath:vend('tesseract/lang/'),gzip:true,workerBlobURL:false,
    logger:m=>{if(m.status==='recognizing text'&&onStep)onStep('Reading the image… '+Math.round(m.progress*100)+'%');}});
  try{await w.setParameters({preserve_interword_spaces:'1'});
    const {data}=await w.recognize(file,{},{blocks:true});const items=[];
    (data.blocks||[]).forEach(b=>(b.paragraphs||[]).forEach(p=>(p.lines||[]).forEach(l=>(l.words||[]).forEach(wd=>{const bb=wd.bbox;items.push({s:wd.text,x:bb.x0,y:-(bb.y0+bb.y1)/2,w:bb.x1-bb.x0,h:bb.y1-bb.y0,conf:wd.confidence});}))));
    return linesOf(items,(c,l)=>Math.max(8,Math.max(c.h||0,l.h||0,12)*.9));}
  finally{await w.terminate();}
}
const isPdf=f=>/pdf/i.test(f.type)||/\.pdf$/i.test(f.name),isImg=f=>/^image\/(png|jpe?g)$/i.test(f.type)||/\.(png|jpe?g)$/i.test(f.name);
async function parse(file,B,onStep){
  const lines=isPdf(file)?await readPdf(file):await readImage(file,onStep);
  return {...parseLines(lines,B),textFound:lines.length>0,kind:isPdf(file)?'PDF':'Image'};
}

/* ---- UI */
const box={position:'fixed',inset:0,zIndex:950,background:'rgba(15,23,42,.45)',display:'flex',alignItems:'center',justifyContent:'center',padding:12};
const btn={background:'var(--t-500)',border:'none',borderRadius:10,padding:'9px 14px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer',whiteSpace:'nowrap'};
const ghost={...btn,background:'var(--surface)',color:'var(--t-600)',border:'1px solid var(--t-100)'};
const inp={width:'100%',boxSizing:'border-box',border:'1px solid var(--line)',borderRadius:7,padding:'5px 6px',font:'500 12px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)'};
const lbl={font:'700 9.5px/1.2 var(--font)',color:'var(--faint)',letterSpacing:'.6px',textTransform:'uppercase'};
const Pill=({e})=><span title={e.reason} style={{font:'600 10.5px/1.2 var(--font)',padding:'4px 8px',borderRadius:99,background:e.bg,color:e.color,whiteSpace:'nowrap'}}>{e.label}</span>;

function recOf(x,pt,date,res,fname){
  return {key:x.key,value:x.value,raw:x.raw,unit:x.unit,low:x.low,high:x.high,ranges:x.ranges,rangeText:x.rangeText,rangePick:x.pick==null?null:x.pick,rangeSource:x.edited?'user':'report',
    refNote:x.refNote||null,verify:x.verify,verified:x.verified,dateSort:date,date:null,text:null,reported:null,lab:res.lab||null,
    pt:{sex:pt.sex||null,age:pt.age==null||pt.age===''?null:+pt.age,pregnant:pt.pregnant==null?null:pt.pregnant,trimester:pt.pregnant&&pt.trimester?+pt.trimester:null,fasting:pt.fasting==null?null:pt.fasting,phase:pt.phase||null},
    source:res.kind+': '+(res.lab||fname)};
}

function Dialog({pk,file,onClose}){
  const FL=window.FloLabs,B=FL?FL.biomarkers:{},LR=window.LabRef;
  const [st,setSt]=useState(file?'reading':'pick'),[step,setStep]=useState(''),[res,setRes]=useState(null),[err,setErr]=useState(''),[fname,setFname]=useState(''),[date,setDate]=useState(''),[saved,setSaved]=useState(0),[pt,setPt]=useState({});
  const fileRef=useRef(null);
  const onFile=async f=>{if(!f)return;setFname(f.name);setErr('');setSt('reading');setStep(isPdf(f)?'Reading '+f.name+'…':'Loading the image reader (about 15 MB the first time)…');
    try{if(f.size>15e6)throw new Error('This file is larger than 15 MB.');if(!isPdf(f)&&!isImg(f))throw new Error('Choose a PDF, JPG or PNG file.');
      const r=await parse(f,B,setStep);
      if(!r.textFound)throw new Error(r.kind==='PDF'?'No text was found in this PDF. If it is a scan, save it as a JPG or PNG and try again.':'No text could be read from this image.');
      if(!r.found.length)throw new Error('No known lab tests were found in this file.');
      const have=FL.userResults(pk);r.found.forEach(x=>{x.dup=have.some(h=>h.key===x.key&&h.value===x.value&&h.dateSort===(r.date||''));if(x.dup)x.ok=false;});
      const saved=LR?LR.getCtx(pk):{};setPt({sex:r.pt.sex||saved.sex||'',age:r.pt.age!=null?r.pt.age:saved.birthYear&&r.date?+r.date.slice(0,4)-saved.birthYear:'',pregnant:r.pt.pregnant,trimester:r.pt.trimester||'',fasting:r.pt.fasting,phase:'',fromReport:r.pt});
      setRes(r);setDate(r.date||new Date().toISOString().slice(0,10));setSt('review');}
    catch(e){console.warn(e);setErr(e.message||'This file could not be read.');setSt('pick');}};
  useEffect(()=>{if(file)onFile(file);},[]);
  const upd=(i,k,v)=>setRes(r=>({...r,found:r.found.map((x,j)=>j===i?{...x,[k]:v,...(k==='low'||k==='high'?{edited:true,ranges:[{low:k==='low'?v:x.low,high:k==='high'?v:x.high,label:'',pop:{},text:''}],pick:null}:{})}:x)}));
  const save=()=>{let n=0;res.found.forEach(x=>{if(!x.ok||x.value==null)return;FL.add(pk,recOf(x,pt,date,res,fname));n++;});
    if(LR){const c={};if(pt.sex)c.sex=pt.sex;if(res.pt.birth)c.birthYear=+res.pt.birth.slice(0,4);if(Object.keys(c).length)LR.setCtx(pk,c);}
    setSaved(n);setSt('done');};
  const evals=res&&LR?res.found.map(x=>LR.evaluate(recOf(x,pt,date,res,fname),{})):[];
  const needs=new Set(evals.flatMap(e=>e.need||[]));
  const pregRel=res&&res.found.some(x=>LR&&LR.PREG.has(x.key));
  const n=res?res.found.filter(x=>x.ok).length:0;
  const sel={...inp,width:'auto',minWidth:90};
  const ptField=(k,label,el,need)=><label style={{display:'flex',flexDirection:'column',gap:3,font:'600 11px/1.3 var(--font)',color:need?'#b45309':'var(--faint)'}}>{label}{need&&' (needed)'}{el}</label>;
  return <div style={box} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><div role="dialog" aria-modal="true" aria-label="Import lab report" style={{background:'var(--surface)',borderRadius:16,width:'min(860px,100%)',maxHeight:'94vh',display:'flex',flexDirection:'column',boxShadow:'0 20px 60px rgba(0,0,0,.25)'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 16px',borderBottom:'1px solid var(--line)'}}><div><div style={{font:'700 15px/1.2 var(--font)',color:'var(--ink)'}}>Import lab report</div><div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:2}}>PDF, JPG or PNG. The file is read on this device and is not uploaded.</div></div><button aria-label="Close" onClick={onClose} style={{width:28,height:28,borderRadius:99,border:'none',background:'var(--t-50)',color:'var(--t-600)',cursor:'pointer'}}>✕</button></div>
    <div style={{padding:16,overflow:'auto'}}>
      {st==='pick'&&<div>
        <div style={{font:'400 13px/1.55 var(--font)',color:'var(--ink)',marginBottom:12}}>Choose a lab report. Health Flo looks for known tests and reads each value with the reference range printed by your lab. You check everything before it is saved.</div>
        <input ref={fileRef} type="file" accept="application/pdf,.pdf,image/png,image/jpeg,.png,.jpg,.jpeg" aria-label="Lab report file" onChange={e=>onFile(e.target.files[0])} style={{display:'none'}}/>
        <button onClick={()=>fileRef.current&&fileRef.current.click()} style={btn}>Choose file</button>
        {err&&<div role="alert" style={{marginTop:12,font:'500 12.5px/1.5 var(--font)',color:'#92400e',background:'#fef3c7',borderRadius:10,padding:'9px 12px'}}>{err}</div>}
      </div>}
      {st==='reading'&&<div role="status" style={{font:'500 13px/1.5 var(--font)',color:'var(--faint)'}}>{step||'Reading…'}</div>}
      {st==='review'&&res&&<div>
        <div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--ink)',marginBottom:12}}><b>{res.found.length}</b> tests found in <b>{res.lab||fname}</b>{res.kind==='Image'?' (read from an image: check each value)':''}. Compare with your report and untick anything that is wrong.</div>
        <div style={{background:'var(--bg)',borderRadius:12,padding:'10px 12px',marginBottom:12}}>
          <div style={{...lbl,marginBottom:8}}>Patient details used to pick the right range</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:10,alignItems:'flex-end'}}>
            {ptField('sex','Sex',<select value={pt.sex||''} onChange={e=>setPt(p=>({...p,sex:e.target.value}))} style={sel}><option value="">Not given</option><option value="female">Female</option><option value="male">Male</option></select>,needs.has('sex'))}
            {ptField('age','Age at test',<input type="number" min="0" max="120" value={pt.age===''||pt.age==null?'':pt.age} onChange={e=>setPt(p=>({...p,age:e.target.value===''?'':+e.target.value}))} style={{...inp,width:80}}/>,needs.has('age'))}
            {(pregRel||pt.pregnant!=null)&&pt.sex!=='male'&&ptField('preg','Pregnant at test',<select value={pt.pregnant==null?'':pt.pregnant?'yes':'no'} onChange={e=>setPt(p=>({...p,pregnant:e.target.value===''?null:e.target.value==='yes'}))} style={sel}><option value="">Not given</option><option value="no">No</option><option value="yes">Yes</option></select>,needs.has('pregnancy'))}
            {pt.pregnant&&ptField('tri','Trimester',<select value={pt.trimester||''} onChange={e=>setPt(p=>({...p,trimester:e.target.value?+e.target.value:''}))} style={sel}><option value="">Not given</option><option value="1">1st</option><option value="2">2nd</option><option value="3">3rd</option></select>,needs.has('trimester'))}
            {needs.has('phase')&&ptField('phase','Cycle phase',<select value={pt.phase||''} onChange={e=>setPt(p=>({...p,phase:e.target.value}))} style={sel}><option value="">Not given</option><option value="follicular">Follicular</option><option value="ovulatory">Ovulatory</option><option value="luteal">Luteal</option><option value="postmenopausal">Postmenopausal</option></select>,true)}
            {ptField('fast','Fasting sample',<select value={pt.fasting==null?'':pt.fasting?'yes':'no'} onChange={e=>setPt(p=>({...p,fasting:e.target.value===''?null:e.target.value==='yes'}))} style={sel}><option value="">Not given</option><option value="yes">Yes</option><option value="no">No</option></select>,false)}
            <label style={{display:'flex',flexDirection:'column',gap:3,font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>Test date<input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{...inp,width:150}}/></label>
          </div>
          <div style={{font:'400 11px/1.45 var(--font)',color:'var(--faint)',marginTop:8}}>{Object.keys(res.pt).filter(k=>k!=='birth'&&k!=='week').length?'Filled from the report where it was printed. ':''}Only used to choose between ranges the lab printed. The patient’s name is not stored.</div>
        </div>
        <div role="table" aria-label="Results found" style={{borderTop:'1px solid var(--line)'}}>
          <style>{'@media(max-width:600px){.li-row{grid-template-columns:22px 1fr 1fr!important}.li-row>.li-nm,.li-row>.li-rng{grid-column:2/-1}.li-row>input[aria-label=Value]{grid-column:2}}'}</style>
          {res.found.map((x,i)=>{const e=evals[i],multi=x.ranges&&x.ranges.length>1||x.ranges&&x.ranges.length===1&&Object.keys(x.ranges[0].pop).length;
            return <div role="row" key={x.key} style={{padding:'9px 0',borderBottom:'1px solid var(--line)',opacity:x.ok?1:.5}}>
              <div className="li-row" style={{display:'grid',gridTemplateColumns:'22px minmax(110px,1.3fr) 76px 84px minmax(150px,1.4fr)',gap:6,alignItems:'center'}}>
                <input type="checkbox" checked={x.ok} onChange={ev=>upd(i,'ok',ev.target.checked)} aria-label={'Save '+B[x.key].name} style={{accentColor:'var(--t-500)'}}/>
                <div className="li-nm" style={{minWidth:0}}><div style={{font:'600 12.5px/1.3 var(--font)',color:'var(--ink)'}}>{B[x.key].name}</div><div style={{font:'400 10.5px/1.3 var(--font)',color:'var(--faint)'}}>“{x.name}”{x.dup?' · already saved':''}</div></div>
                <input aria-label="Value" value={x.value==null?'':x.value} onChange={ev=>upd(i,'value',ev.target.value===''?null:toNum(ev.target.value))} style={{...inp,fontWeight:700}}/>
                <input aria-label="Unit" value={x.unit} placeholder="unit" onChange={ev=>upd(i,'unit',ev.target.value)} style={inp}/>
                <div className="li-rng" style={{display:'flex',flexWrap:'wrap',gap:4,alignItems:'center'}}>
                  {multi?<select aria-label="Which printed range applies" value={x.pick==null?'':x.pick} onChange={ev=>upd(i,'pick',ev.target.value===''?null:+ev.target.value)} style={{...inp,width:'100%'}}><option value="">Pick automatically from patient details</option>{x.ranges.map((c,j)=><option key={j} value={j}>{(c.label||LR.POPTXT(c.pop)||'Range')+': '+LR.fmtRange(c,'')}</option>)}</select>
                  :<><input aria-label="Range low" placeholder="low" value={x.low==null?'':x.low} onChange={ev=>upd(i,'low',ev.target.value===''?null:toNum(ev.target.value))} style={{...inp,width:64}}/><span style={{color:'var(--faint)'}}>–</span><input aria-label="Range high" placeholder="high" value={x.high==null?'':x.high} onChange={ev=>upd(i,'high',ev.target.value===''?null:toNum(ev.target.value))} style={{...inp,width:64}}/></>}
                </div>
              </div>
              <div style={{display:'flex',flexWrap:'wrap',gap:8,alignItems:'center',marginTop:6,paddingLeft:28}}>
                {e&&<Pill e={e}/>}
                {x.rangeText?<span style={{font:'400 10.5px/1.4 var(--font)',color:'var(--faint)'}}>Printed range: {x.rangeText.replace(/\n/g,' · ')}</span>:<span style={{font:'400 10.5px/1.4 var(--font)',color:'var(--faint)'}}>No range printed for this test.</span>}
              </div>
              {e&&e.reason&&!x.verify.length&&<div style={{font:'400 11px/1.4 var(--font)',color:'#92400e',marginTop:4,paddingLeft:28}}>{e.reason}</div>}
              {x.verify.length>0&&<div style={{marginTop:6,marginLeft:28,background:'#fef3c7',borderRadius:8,padding:'6px 9px',font:'400 11px/1.45 var(--font)',color:'#92400e'}}>
                Check against the report: {x.verify.join('; ')}.
                <label style={{display:'flex',alignItems:'center',gap:6,marginTop:4,fontWeight:600,cursor:'pointer'}}><input type="checkbox" checked={!!x.verified} onChange={ev=>upd(i,'verified',ev.target.checked)} style={{accentColor:'#b45309'}}/>I checked this against the report</label></div>}
            </div>;})}
        </div>
        <div style={{font:'400 11px/1.5 var(--font)',color:'var(--faint)',marginTop:8}}>Ranges come only from the report. Nothing is converted or filled in. A result without a range that fits is saved as “Not evaluated”.{res.skipped.length?' Not recognised: '+res.skipped.slice(0,8).join(', ')+(res.skipped.length>8?' and '+(res.skipped.length-8)+' more':'')+'.':''}{res.notes.length?' Report notes: '+res.notes.slice(0,3).join(' '):''}</div>
      </div>}
      {st==='done'&&<div style={{font:'500 13.5px/1.6 var(--font)',color:'var(--ink)'}}>{saved} {saved===1?'result was':'results were'} saved. They appear in Health Records under Lab Results, and in the organ explorer.</div>}
    </div>
    <div style={{display:'flex',justifyContent:'flex-end',gap:8,padding:'12px 16px',borderTop:'1px solid var(--line)'}}>
      {st==='review'&&<><button onClick={()=>{setSt('pick');setRes(null);}} style={ghost}>Choose another file</button><button disabled={!n} onClick={save} style={{...btn,opacity:n?1:.5}}>Save {n} {n===1?'result':'results'}</button></>}
      {(st==='done'||st==='pick')&&<button onClick={onClose} style={ghost}>Close</button>}
    </div>
  </div></div>;
}
function Button({pk,label}){
  const [open,setOpen]=useState(false);if(!pk||!window.FloLabs)return null;
  return <><button onClick={()=>setOpen(true)} style={{...ghost,display:'inline-flex',alignItems:'center',gap:6}}><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 1.5H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M9 1.5V6h4.5M8 8.5v4M6 10.5l2 2 2-2"/></svg>{label||'Import lab report'}</button>
    {open&&<Dialog pk={pk} onClose={()=>setOpen(false)}/>}</>;
}
window.LabImport={Button,Dialog,parse,parseLines,patientOf};
})();
