/* Lab report import (trial): reads a lab report PDF in the browser with pdf.js (vendor/pdfjs, Apache-2.0),
   finds known tests with their value, unit and the lab's own reference range, and asks the user to review
   before anything is saved. The file never leaves the device. Values and ranges come only from the PDF.
   Exposes window.LabImport = {Button, parse}. Loaded after organ-atlas.jsx. */
(function(){
const {useState,useRef}=React;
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
  ['acth',/acth/i],['dheas',/dhea/i],['igf1',/igf[- ]?1|somatomedin/i],['lipase',/lipaz|lipase/i],
];
const NUM=/^[<>≤≥]?\s*\d+(?:[.,]\d+)?$/;
const toNum=s=>{const n=parseFloat(String(s).replace(/[<>≤≥\s]/g,'').replace(',','.'));return isNaN(n)?null:n;};
const RANGE=/(\d+(?:[.,]\d+)?)\s*[-–—]\s*(\d+(?:[.,]\d+)?)|([<>≤≥]=?)\s*(\d+(?:[.,]\d+)?)/;
function isoDate(s){const m=s.match(/(\d{1,2})[./](\d{1,2})[./](\d{4})/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');const n=s.match(/(\d{4})-(\d{2})-(\d{2})/);return n?n[0]:null;}
/* Group text items into lines by their y position, then into cells by x gaps. */
function linesOf(items){
  const rows=[];items.filter(i=>i.str&&i.str.trim()).forEach(i=>{const x=i.transform[4],y=i.transform[5];let r=rows.find(r=>Math.abs(r.y-y)<2.5);if(!r){r={y,cells:[]};rows.push(r);}r.cells.push({x,s:i.str.trim(),w:i.width||0});});
  rows.sort((a,b)=>b.y-a.y);
  return rows.map(r=>{r.cells.sort((a,b)=>a.x-b.x);const cells=[];r.cells.forEach(c=>{const last=cells[cells.length-1];if(last&&c.x-(last.x+last.w)<3){last.s+=' '+c.s;last.w=c.x+c.w-last.x;}else cells.push({...c});});return cells.map(c=>c.s);});
}
function parseLines(lines,B){
  const found=[],skipped=[];let date=null,lab=null;
  lines.forEach(cells=>{
    const text=cells.join(' ');
    if(!date&&/numune|sample|collect|alınma|tarih|date/i.test(text)){const d=isoDate(text);if(d)date=d;}
    if(!lab&&/laborat/i.test(text)&&cells.length<=2&&text.length<70)lab=text;
    const vi=cells.findIndex((c,i)=>i>0&&NUM.test(c));if(vi<1)return;
    const name=cells.slice(0,vi).join(' ');const hit=ALIASES.find(([,re])=>re.test(name));
    if(!hit){if(name.length<60&&!/sayfa|page|tarih|date|yaş|age/i.test(name))skipped.push(name);return;}
    const key=hit[0];if(!B[key])return;
    const rest=cells.slice(vi+1);let unit='',low=null,high=null,rangeText='';
    rest.forEach(c=>{const m=c.match(RANGE);if(m&&!rangeText){rangeText=c;if(m[1]!=null){low=toNum(m[1]);high=toNum(m[2]);}else{const v=toNum(m[4]);if(/[>≥]/.test(m[3]))low=v;else high=v;}}else if(!unit&&!rangeText&&!/^[YDHL]$/i.test(c)&&!NUM.test(c))unit=c;});
    if(found.some(f=>f.key===key))return; /* keep the first row for each test */
    found.push({key,name,value:toNum(cells[vi]),raw:cells[vi],unit:unit||B[key].unit||'',low,high,rangeText,ok:true});
  });
  return {found,skipped,date,lab};
}
let pdfjsP=null;
function loadPdfjs(){
  if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
  if(!pdfjsP)pdfjsP=new Promise((ok,no)=>{const base=new URL('vendor/pdfjs/',location.href).href;
    const t=setTimeout(()=>{pdfjsP=null;no(new Error('The PDF reader could not be loaded.'));},20000);
    window.addEventListener('flo-pdfjs-ready',()=>{clearTimeout(t);window.pdfjsLib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';ok(window.pdfjsLib);},{once:true});
    const s=document.createElement('script');s.type='module';s.textContent='import * as p from "'+base+'pdf.min.mjs";window.pdfjsLib=p;window.dispatchEvent(new Event("flo-pdfjs-ready"));';document.head.appendChild(s);});
  return pdfjsP;
}
async function parse(file,B){
  const lib=await loadPdfjs();const data=new Uint8Array(await file.arrayBuffer());
  const doc=await lib.getDocument({data,isEvalSupported:false,disableFontFace:true}).promise;let lines=[];
  for(let i=1;i<=Math.min(doc.numPages,10);i++){const pg=await doc.getPage(i);const tc=await pg.getTextContent();lines=lines.concat(linesOf(tc.items));}
  doc.destroy();return {...parseLines(lines,B),textFound:lines.length>0};
}
const box={position:'fixed',inset:0,zIndex:200,background:'rgba(15,23,42,.45)',display:'flex',alignItems:'center',justifyContent:'center',padding:12};
const btn={background:'var(--t-500)',border:'none',borderRadius:10,padding:'9px 14px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer',whiteSpace:'nowrap'};
const ghost={...btn,background:'var(--surface)',color:'var(--t-600)',border:'1px solid var(--t-100)'};
const inp={width:'100%',boxSizing:'border-box',border:'1px solid var(--line)',borderRadius:7,padding:'5px 6px',font:'500 12px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)'};
function Button({pk,label}){
  const FL=window.FloLabs,B=FL?FL.biomarkers:{};
  const [open,setOpen]=useState(false),[st,setSt]=useState('pick'),[res,setRes]=useState(null),[err,setErr]=useState(''),[fname,setFname]=useState(''),[date,setDate]=useState(''),[saved,setSaved]=useState(0);
  const fileRef=useRef(null);
  if(!pk||!FL)return null;
  const reset=()=>{setSt('pick');setRes(null);setErr('');setFname('');setSaved(0);};
  const onFile=async f=>{if(!f)return;setFname(f.name);setErr('');setSt('reading');
    try{if(f.size>15e6)throw new Error('This file is larger than 15 MB.');const r=await parse(f,B);
      if(!r.textFound)throw new Error('No text was found in this PDF. Scanned reports (photos) are not supported yet; enter the results by hand.');
      if(!r.found.length)throw new Error('No known lab tests were found in this PDF.');
      const have=FL.userResults(pk);r.found.forEach(x=>{x.dup=have.some(h=>h.key===x.key&&h.value===x.value&&h.dateSort===(r.date||''));if(x.dup)x.ok=false;});
      setRes(r);setDate(r.date||new Date().toISOString().slice(0,10));setSt('review');}
    catch(e){console.warn(e);setErr(e.message||'This PDF could not be read.');setSt('pick');}};
  const upd=(i,k,v)=>setRes(r=>({...r,found:r.found.map((x,j)=>j===i?{...x,[k]:v}:x)}));
  const save=()=>{const src='PDF: '+(res.lab||fname);let n=0;res.found.forEach(x=>{if(!x.ok||x.value==null)return;FL.add(pk,{key:x.key,value:x.value,unit:x.unit,low:x.low,high:x.high,dateSort:date,date:null,text:null,reported:null,source:src});n++;});setSaved(n);setSt('done');};
  const n=res?res.found.filter(x=>x.ok).length:0;
  return <>
    <button onClick={()=>{reset();setOpen(true);}} style={{...ghost,display:'inline-flex',alignItems:'center',gap:6}}><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 1.5H4a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 4 14.5h8a1.5 1.5 0 0 0 1.5-1.5V6z"/><path d="M9 1.5V6h4.5M8 8.5v4M6 10.5l2 2 2-2"/></svg>{label||'Import lab report (PDF)'}</button>
    {open&&<div style={box} onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}><div role="dialog" aria-modal="true" aria-label="Import lab report" style={{background:'var(--surface)',borderRadius:16,width:'min(760px,100%)',maxHeight:'92vh',display:'flex',flexDirection:'column',boxShadow:'0 20px 60px rgba(0,0,0,.25)'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 16px',borderBottom:'1px solid var(--line)'}}><div><div style={{font:'700 15px/1.2 var(--font)',color:'var(--ink)'}}>Import lab report</div><div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:2}}>Trial feature. The PDF is read on this device and is not uploaded.</div></div><button aria-label="Close" onClick={()=>setOpen(false)} style={{width:28,height:28,borderRadius:99,border:'none',background:'var(--t-50)',color:'var(--t-600)',cursor:'pointer'}}>✕</button></div>
      <div style={{padding:16,overflow:'auto'}}>
        {st==='pick'&&<div>
          <div style={{font:'400 13px/1.55 var(--font)',color:'var(--ink)',marginBottom:12}}>Choose a lab report PDF. Health Flo looks for known tests and reads each value with the reference range printed by your lab. You check everything before it is saved.</div>
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" aria-label="Lab report PDF" onChange={e=>onFile(e.target.files[0])} style={{display:'none'}}/>
          <button onClick={()=>fileRef.current&&fileRef.current.click()} style={btn}>Choose PDF</button>
          {err&&<div role="alert" style={{marginTop:12,font:'500 12.5px/1.5 var(--font)',color:'#92400e',background:'#fef3c7',borderRadius:10,padding:'9px 12px'}}>{err}</div>}
        </div>}
        {st==='reading'&&<div role="status" style={{font:'500 13px/1.5 var(--font)',color:'var(--faint)'}}>Reading {fname}…</div>}
        {st==='review'&&res&&<div>
          <div style={{display:'flex',flexWrap:'wrap',gap:12,alignItems:'flex-end',marginBottom:12}}>
            <div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--ink)',flex:'1 1 260px'}}><b>{res.found.length}</b> tests found in <b>{res.lab||fname}</b>. Check the values against your report and untick anything that is wrong.</div>
            <label style={{font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>Test date<input type="date" value={date} onChange={e=>setDate(e.target.value)} style={{...inp,display:'block',marginTop:3,width:150}}/></label>
          </div>
          <div role="table" aria-label="Results found" style={{borderTop:'1px solid var(--line)'}}>
            {res.found.map((x,i)=>{const lo=x.low,hi=x.high,out=x.value!=null&&((lo!=null&&x.value<lo)||(hi!=null&&x.value>hi));return <div role="row" key={x.key} style={{display:'grid',gridTemplateColumns:'24px minmax(120px,1.4fr) 80px 80px 70px 70px',gap:6,alignItems:'center',padding:'7px 0',borderBottom:'1px solid var(--line)',opacity:x.ok?1:.5}}>
              <input type="checkbox" checked={x.ok} onChange={e=>upd(i,'ok',e.target.checked)} aria-label={'Save '+B[x.key].name} style={{accentColor:'var(--t-500)'}}/>
              <div style={{minWidth:0}}><div style={{font:'600 12.5px/1.3 var(--font)',color:'var(--ink)'}}>{B[x.key].name}</div><div style={{font:'400 10.5px/1.3 var(--font)',color:'var(--faint)'}}>“{x.name}”{x.dup?' · already saved':''}</div></div>
              <input aria-label="Value" value={x.value==null?'':x.value} onChange={e=>upd(i,'value',e.target.value===''?null:toNum(e.target.value))} style={{...inp,fontWeight:700,color:out?'#b91c1c':'var(--ink)'}}/>
              <input aria-label="Unit" value={x.unit} onChange={e=>upd(i,'unit',e.target.value)} style={inp}/>
              <input aria-label="Range low" placeholder="low" value={lo==null?'':lo} onChange={e=>upd(i,'low',e.target.value===''?null:toNum(e.target.value))} style={inp}/>
              <input aria-label="Range high" placeholder="high" value={hi==null?'':hi} onChange={e=>upd(i,'high',e.target.value===''?null:toNum(e.target.value))} style={inp}/>
            </div>;})}
          </div>
          <div style={{font:'400 11px/1.5 var(--font)',color:'var(--faint)',marginTop:8}}>Columns: value, unit, lab range low and high (as printed on the report; empty if the report shows none).{res.skipped.length?' Not recognised: '+res.skipped.slice(0,8).join(', ')+(res.skipped.length>8?' and '+(res.skipped.length-8)+' more':'')+'.':''}</div>
        </div>}
        {st==='done'&&<div style={{font:'500 13.5px/1.6 var(--font)',color:'var(--ink)'}}>{saved} {saved===1?'result was':'results were'} saved. The organ colours and lab tables now use them, and they are listed under Health Records, Lab Results.</div>}
      </div>
      <div style={{display:'flex',justifyContent:'flex-end',gap:8,padding:'12px 16px',borderTop:'1px solid var(--line)'}}>
        {st==='review'&&<><button onClick={reset} style={ghost}>Choose another file</button><button disabled={!n} onClick={save} style={{...btn,opacity:n?1:.5}}>Save {n} {n===1?'result':'results'}</button></>}
        {(st==='done'||st==='pick')&&<button onClick={()=>setOpen(false)} style={ghost}>Close</button>}
      </div>
    </div></div>}
  </>;
}
window.LabImport={Button,parse,parseLines};
})();
