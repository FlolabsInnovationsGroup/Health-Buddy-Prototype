/* Lab results table (Health Records) and biomarker detail (Health Records and the organ explorer).
   Shows A. the reference interval and where it came from, B. clinical decision limits (with source), C. the personal baseline,
   kept apart. Uses only saved results. Exposes window.LabResults = {Table, Detail}. Loaded after lab-import.jsx. */
(function(){
const {useState,useEffect}=React;
const lbl={font:'700 9.5px/1.2 var(--font)',color:'var(--faint)',letterSpacing:'.6px',textTransform:'uppercase'};
const btn={background:'var(--t-500)',border:'none',borderRadius:10,padding:'8px 12px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer',whiteSpace:'nowrap'};
const ghost={...btn,background:'var(--surface)',color:'var(--t-600)',border:'1px solid var(--t-100)'};
const inp={boxSizing:'border-box',border:'1px solid var(--line)',borderRadius:8,padding:'6px 8px',font:'500 12px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)'};
/* Shown when the result was taken during pregnancy, so the pregnancy context is visible in the table, not only in the details. */
const PregTag=({e})=>e&&e.pt&&e.pt.pregnant===true?<span title={e.range&&e.range.pop&&e.range.pop.pregnant?'Compared with the pregnancy range printed on the report':'Taken during pregnancy'} style={{display:'inline-flex',alignItems:'center',gap:4,font:'600 10px/1.2 var(--font)',padding:'3px 7px',borderRadius:99,background:'#f3e8ff',color:'#6b21a8',whiteSpace:'nowrap'}}>Pregnancy{e.pt.trimester?' · trimester '+e.pt.trimester:''}</span>:null;
const Pill=({e})=><span className="lr-pill" style={{font:'600 10.5px/1.2 var(--font)',padding:'4px 8px',borderRadius:99,background:e.bg,color:e.color,whiteSpace:'nowrap',display:'inline-flex',alignItems:'center',gap:5}}><span aria-hidden="true">{{within:'●',below:'▼',above:'▲',ne:'○',rep:'●'}[e.key]}</span>{e.label}</span>;
const sortRes=l=>l.slice().sort((a,b)=>(b.dateSort||'').localeCompare(a.dateSort||''));
const useLabs=()=>{const [t,setT]=useState(0);useEffect(()=>{const f=()=>setT(x=>x+1);window.addEventListener('flo-labs-change',f);return()=>window.removeEventListener('flo-labs-change',f);},[]);return t;};
const U=()=>window.FloLabsUtil||{};
const ev=r=>LabRef.evaluate(r,LabRef.getCtx(r.pk));
const Sec=({t,sub,children})=><div style={{marginTop:14}}><div style={{display:'flex',alignItems:'baseline',gap:8,flexWrap:'wrap'}}><span style={{...lbl,color:'var(--t-600)'}}>{t}</span>{sub&&<span style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)'}}>{sub}</span>}</div><div style={{marginTop:6,font:'400 12.5px/1.5 var(--font)',color:'var(--ink)'}}>{children}</div></div>;

/* Where the value sits inside the interval. Drawn only when both limits exist. */
function RangeBar({v,lo,hi,e}){
  if(lo==null||hi==null||v==null||hi<=lo)return null;
  const pad=(hi-lo)*.35,mn=Math.min(lo-pad,v),mx=Math.max(hi+pad,v),x=t=>(t-mn)/(mx-mn)*100;
  return <div aria-hidden="true" style={{position:'relative',height:26,marginTop:8,maxWidth:360}}>
    <div style={{position:'absolute',top:10,left:0,right:0,height:6,borderRadius:99,background:'var(--line)'}}/>
    <div style={{position:'absolute',top:10,left:x(lo)+'%',width:(x(hi)-x(lo))+'%',height:6,borderRadius:99,background:'#a7f3d0'}}/>
    <div style={{position:'absolute',top:4,left:'calc('+x(v)+'% - 7px)',width:14,height:14,borderRadius:99,background:e.color,border:'2px solid #fff',boxShadow:'0 1px 3px rgba(0,0,0,.3)'}}/>
    <span style={{position:'absolute',top:18,left:x(lo)+'%',transform:'translateX(-50%)',font:'500 9.5px/1 var(--font)',color:'var(--faint)'}}>{lo}</span>
    <span style={{position:'absolute',top:18,left:x(hi)+'%',transform:'translateX(-50%)',font:'500 9.5px/1 var(--font)',color:'var(--faint)'}}>{hi}</span>
  </div>;
}
function Spark({rs}){
  const pts=rs.filter(r=>r.value!=null).slice().reverse();if(pts.length<2)return null;
  const vs=pts.map(r=>r.value),mn=Math.min(...vs),mx=Math.max(...vs),W=240,Hh=46,x=i=>8+i*(W-16)/(pts.length-1),y=v=>mx===mn?Hh/2:Hh-6-(v-mn)/(mx-mn)*(Hh-12);
  return <svg width={W} height={Hh} role="img" aria-label="Your results over time" style={{display:'block',marginTop:4}}><polyline fill="none" stroke="var(--t-500)" strokeWidth="2" points={pts.map((r,i)=>x(i)+','+y(r.value)).join(' ')}/>{pts.map((r,i)=><circle key={i} cx={x(i)} cy={y(r.value)} r="3" fill="var(--t-500)"/>)}</svg>;
}
function ExtRange({r,unit}){
  const [o,setO]=useState(false),[f,setF]=useState({low:'',high:'',src:'',date:new Date().toISOString().slice(0,10)});
  const num=v=>v===''?null:parseFloat(String(v).replace(',','.'));const ok=f.src.trim()&&(f.low!==''||f.high!=='');
  if(r.builtin)return null;
  if(!o)return <button onClick={()=>setO(true)} style={{...ghost,marginTop:8}}>Add a range from another source</button>;
  return <div style={{border:'1px solid var(--t-100)',borderRadius:10,padding:10,marginTop:8,background:'var(--t-50)'}}>
    <div style={{font:'400 11.5px/1.45 var(--font)',color:'var(--ink)',marginBottom:8}}>Only use a range from a source you trust, such as the lab’s own test catalogue, for the same test and the same unit (<b>{unit||'no unit'}</b>). It will be shown as an external reference, not as the report’s range.</div>
    <div style={{display:'flex',flexWrap:'wrap',gap:8,alignItems:'flex-end'}}>
      <label style={{font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>Low<input value={f.low} onChange={e=>setF({...f,low:e.target.value})} style={{...inp,display:'block',width:80}}/></label>
      <label style={{font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>High<input value={f.high} onChange={e=>setF({...f,high:e.target.value})} style={{...inp,display:'block',width:80}}/></label>
      <label style={{font:'600 11px/1.3 var(--font)',color:'var(--faint)',flex:'1 1 180px'}}>Source<input value={f.src} onChange={e=>setF({...f,src:e.target.value})} placeholder="e.g. lab’s test catalogue" style={{...inp,display:'block',width:'100%'}}/></label>
      <label style={{font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>Source date<input type="date" value={f.date} onChange={e=>setF({...f,date:e.target.value})} style={{...inp,display:'block'}}/></label>
    </div>
    <div style={{display:'flex',gap:8,marginTop:8}}><button disabled={!ok} style={{...btn,opacity:ok?1:.5}} onClick={()=>{FloLabs.update(r.pk,r.id,{ext:{low:num(f.low),high:num(f.high),unit,src:f.src.trim(),date:f.date}});setO(false);}}>Save range</button><button onClick={()=>setO(false)} style={ghost}>Cancel</button></div>
  </div>;
}

function Detail({k,results,organId,onOrgan,onClose}){
  useLabs();
  const B=FloLabs.biomarkers,O=(window.OrganAtlas||{}).organs||{},H=(window.OrganAtlas||{}).hormones||{},b=B[k];if(!b)return null;
  const rs=sortRes(results.filter(r=>r.key===k)),l=rs[0],u=U();
  if(!l)return <div style={{padding:12}}>No lab result available.</div>;
  const e=ev(l),d=LabRef.decision(l,e.pt),bl=LabRef.baseline(rs),cands=l.ranges&&l.ranges.length>1?l.ranges:null;
  const pt=e.pt||{},ptTxt=[pt.sex&&(pt.sex==='male'?'Male':'Female'),pt.age!=null&&('age '+pt.age+(pt.ageApprox?' (from birth year)':'')),pt.pregnant===true&&('pregnant'+(pt.trimester?', trimester '+pt.trimester:'')),pt.pregnant===false&&'not pregnant',pt.fasting===true&&'fasting sample',pt.fasting===false&&'non-fasting sample',pt.phase&&pt.phase+' phase'].filter(Boolean).join(' · ');
  return <div style={{border:'1.5px solid var(--t-300)',borderRadius:14,padding:14,background:'var(--surface)'}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'flex-start'}}>
      <div><div style={{font:'700 15px/1.3 var(--font)',color:'var(--ink)'}}>{b.name}</div><div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)'}}>Latest result · {u.fmtDate?u.fmtDate(l):l.dateSort} · {l.source}</div></div>
      {onClose&&<button onClick={onClose} aria-label="Close details" style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 16px/1 var(--font)'}}>✕</button>}
    </div>
    <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap',marginTop:10}}><span style={{font:'800 22px/1 var(--font)',color:'var(--ink)'}}>{l.value!=null?(l.raw&&/^\s*[<>≤≥]/.test(l.raw)?l.raw.replace(',','.').trim():l.value):(l.text||'–')}</span><span style={{font:'500 13px/1 var(--font)',color:'var(--faint)'}}>{l.unit}</span><Pill e={e}/><PregTag e={e}/></div>
    {e.reason&&<div style={{font:'400 12px/1.45 var(--font)',color:'#92400e',background:'#fef3c7',borderRadius:8,padding:'6px 9px',marginTop:8}}>{e.reason}</div>}
    {(l.verify||[]).length>0&&!l.verified&&!l.builtin&&<label style={{display:'flex',alignItems:'center',gap:6,marginTop:6,font:'600 11.5px/1.3 var(--font)',color:'#92400e',cursor:'pointer'}}><input type="checkbox" onChange={()=>FloLabs.update(l.pk,l.id,{verified:true})} style={{accentColor:'#b45309'}}/>I checked this against the report</label>}
    {e.canConfirm&&!l.builtin&&<button onClick={()=>FloLabs.update(l.pk,l.id,{rangeConfirmed:true})} style={{...ghost,marginTop:6,whiteSpace:'normal',textAlign:'left'}}>The lab confirmed this range applies in pregnancy</button>}

    <Sec t="A. Reference interval" sub="from the lab report unless marked otherwise">
      {e.range?<><b>{LabRef.fmtRange(e.range,l.unit)}</b>{LabRef.POPTXT(e.range.pop||{})?' · for '+LabRef.POPTXT(e.range.pop):''}<div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)'}}>Source: {e.source}</div><RangeBar v={l.value} lo={e.range.low} hi={e.range.high} e={e}/></>
        :<span>{l.rangeText||l.ranges&&l.ranges.length?'No printed range could be applied.':'Reference range unavailable – verification required.'}</span>}
      {l.rangeText&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:6}}>Printed on the report: {l.rangeText.replace(/\n/g,' · ')}</div>}
      {cands&&!l.builtin&&<label style={{display:'block',marginTop:6,font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>Range that applies<select value={l.rangePick==null?'':l.rangePick} onChange={x=>FloLabs.update(l.pk,l.id,{rangePick:x.target.value===''?null:+x.target.value})} style={{...inp,display:'block',marginTop:3,maxWidth:360,width:'100%'}}><option value="">Pick from patient details</option>{cands.map((c,j)=><option key={j} value={j}>{(c.label||LabRef.POPTXT(c.pop)||'Range')+': '+LabRef.fmtRange(c,'')}</option>)}</select></label>}
      {l.refNote&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--ink)',marginTop:6}}>Lab note: {l.refNote}</div>}
      {e.notes&&e.notes.map((n,i)=><div key={i} style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:4}}>{n}</div>)}
      {!e.range&&!(l.ranges&&l.ranges.length)&&<ExtRange r={l} unit={l.unit}/>}
    </Sec>
    {d&&<Sec t="B. Clinical decision limits" sub="thresholds for specific clinical decisions, not a reference interval">
      {d.band?<b>{d.band}</b>:<span style={{color:'var(--faint)'}}>Not compared. {d.why}</span>}{d.band&&d.why&&<span style={{color:'var(--faint)'}}> · {d.why}</span>}
      <div style={{font:'400 11.5px/1.45 var(--font)',color:'var(--faint)',marginTop:4}}>{d.d.note} Source: <a href={d.d.url} target="_blank" rel="noopener noreferrer" style={{color:'var(--t-600)'}}>{d.d.src}</a> (checked {d.d.checked}).</div>
    </Sec>}
    <Sec t="C. Your baseline" sub="your own earlier results for this test">
      {!bl?<span style={{color:'var(--faint)'}}>One result so far. A baseline needs at least two.</span>:bl.note?<span style={{color:'var(--faint)'}}>{bl.note}</span>:<>
        Previous: <b>{bl.prev.value} {bl.prev.unit}</b> on {u.fmtDate?u.fmtDate(bl.prev):bl.prev.dateSort}. Change: <b>{bl.change>0?'+':''}{+bl.change.toFixed(2)} {l.unit}</b>{bl.pct!=null?' ('+(bl.pct>0?'+':'')+bl.pct.toFixed(0)+'%)':''}.{bl.mean!=null&&<> Average of {bl.n} earlier results: <b>{+bl.mean.toFixed(2)} {l.unit}</b>.</>}
        <Spark rs={rs}/></>}
    </Sec>
    <Sec t="About this test"><div>{b.what}</div>
      {b.organs.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:5,marginTop:6}}>{b.organs.map(o=>O[o]&&(onOrgan?<button key={o} onClick={()=>onOrgan(o)} style={{font:'600 11px/1 var(--font)',padding:'5px 9px',borderRadius:99,border:'1.5px solid '+(o===organId?'var(--t-500)':'var(--t-100)'),background:o===organId?'var(--t-500)':'var(--t-50)',color:o===organId?'#fff':'var(--t-600)',cursor:'pointer'}}>{O[o].name}</button>:<span key={o} style={{font:'600 11px/1 var(--font)',padding:'5px 9px',borderRadius:99,background:'var(--t-50)',color:'var(--t-600)'}}>{O[o].name}</span>))}</div>}
      {b.hormones.length>0&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:6}}>Related hormones: {b.hormones.map(h=>H[h]?H[h].name:h).join(', ')}</div>}
    </Sec>
    {ptTxt&&<Sec t="Patient details at the test">{ptTxt}</Sec>}
    <Sec t="All results">{rs.map(r=>{const x=ev(r);return <div key={r.id} style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'center',padding:'6px 0',borderTop:'1px solid var(--line)',font:'400 12px/1.3 var(--font)'}}>
      <span>{u.fmtDate?u.fmtDate(r):r.dateSort}</span><span style={{fontWeight:600}}>{u.fmtVal?u.fmtVal(r):r.value}</span><Pill e={x}/>
      {!r.builtin&&<button onClick={()=>FloLabs.remove(r.pk,r.id)} aria-label="Delete this result" style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 13px/1 var(--font)'}}>✕</button>}</div>;})}</Sec>
    <div style={{font:'400 11px/1.45 var(--font)',color:'var(--faint)',marginTop:12}}>A single result is not a diagnosis. Lab results need clinical context and a professional’s interpretation.</div>
  </div>;
}

function Profile({pk}){
  useLabs();const c=LabRef.getCtx(pk);
  return <div style={{display:'flex',flexWrap:'wrap',gap:10,alignItems:'flex-end',background:'var(--bg)',borderRadius:12,padding:'10px 12px',marginBottom:12}}>
    <div style={{flex:'1 1 220px',font:'400 11.5px/1.45 var(--font)',color:'var(--faint)'}}><span style={{...lbl,display:'block',marginBottom:4}}>Your details</span>Used only to pick between ranges your lab printed (for example male and female ranges). Pregnancy is asked per report.</div>
    <label style={{font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>Sex<select value={c.sex||''} onChange={e=>LabRef.setCtx(pk,{sex:e.target.value||null})} style={{...inp,display:'block'}}><option value="">Not given</option><option value="female">Female</option><option value="male">Male</option></select></label>
    <label style={{font:'600 11px/1.3 var(--font)',color:'var(--faint)'}}>Birth year<input type="number" min="1900" max={new Date().getFullYear()} value={c.birthYear||''} onChange={e=>LabRef.setCtx(pk,{birthYear:e.target.value?+e.target.value:null})} style={{...inp,display:'block',width:96}}/></label>
  </div>;
}

function Table({pk,mode}){
  useLabs();const [open,setOpen]=useState(null);
  if(!pk||!window.FloLabs||!window.LabRef)return null;
  const B=FloLabs.biomarkers,all=sortRes(FloLabs.forProfile(pk,mode)),latest=[];const seen=new Set();
  all.forEach(r=>{if(seen.has(r.key))return;seen.add(r.key);latest.push(r);});
  const th={...lbl,textAlign:'left',padding:'8px 8px',borderBottom:'1px solid var(--line)',whiteSpace:'nowrap'},td={font:'400 12.5px/1.35 var(--font)',color:'var(--ink)',padding:'9px 8px',borderBottom:'1px solid var(--line)',verticalAlign:'middle'};
  const u=U();
  return <div style={{padding:14}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',marginBottom:10}}>
      <div style={{font:'400 12px/1.45 var(--font)',color:'var(--faint)',flex:'1 1 260px'}}>Latest result for each test. Status compares each result with the reference range printed on its own lab report. Tap a row for details.</div>
      {window.LabImport&&<LabImport.Button pk={pk} label="Import lab report"/>}
    </div>
    <Profile pk={pk}/>
    <style>{'@media(max-width:600px){.lr-tbl{min-width:0!important}.lr-hm{display:none}.lr-um{display:inline!important}.lr-tbl td,.lr-tbl th{padding-left:4px!important;padding-right:4px!important}.lr-tbl .lr-pill{white-space:normal!important;max-width:100px}}'}</style><div style={{overflowX:'auto'}}><table className="lr-tbl" style={{width:'100%',borderCollapse:'collapse',minWidth:560}}>
      <thead><tr><th style={th}>Biomarker</th><th style={th}>Result</th><th className="lr-hm" style={th}>Unit</th><th className="lr-hm" style={th}>Reference range</th><th style={th}>Status</th><th className="lr-hm" style={th}>Date</th></tr></thead>
      <tbody>{latest.map(r=>{const e=ev(r),on=open===r.key;return <React.Fragment key={r.key}>
        <tr onClick={()=>setOpen(on?null:r.key)} style={{cursor:'pointer',background:on?'var(--t-50)':'none'}}>
          <td style={{...td,fontWeight:700,color:'var(--t-600)'}}><button aria-expanded={on} onClick={x=>{x.stopPropagation();setOpen(on?null:r.key);}} style={{background:'none',border:'none',padding:0,font:'inherit',color:'inherit',cursor:'pointer',textAlign:'left'}}>{(B[r.key]||{}).name||r.key}</button>{e.pt&&e.pt.pregnant===true&&<div style={{marginTop:4}}><PregTag e={e}/></div>}</td>
          <td style={{...td,fontWeight:700}}>{r.value!=null?(r.raw&&/^\s*[<>≤≥]/.test(r.raw)?r.raw.replace(',','.').trim():r.value):(r.text||'–')}<span className="lr-um" style={{display:'none',fontWeight:400,color:'var(--faint)',fontSize:11}}> {r.unit||''}<br/>Range: {e.range?LabRef.fmtRange(e.range,''):(r.ranges&&r.ranges.length?'several printed':'unavailable')}</span></td><td className="lr-hm" style={td}>{r.unit||''}</td>
          <td className="lr-hm" style={td}>{e.range?<>{LabRef.fmtRange(e.range,'')}{e.range.pop&&e.range.pop.pregnant&&<div style={{font:'400 10px/1.3 var(--font)',color:'#6b21a8'}}>pregnancy range</div>}</>:<span style={{color:'var(--faint)'}}>{r.ranges&&r.ranges.length?'Several printed':'Unavailable'}</span>}{e.source&&!/^Lab report/.test(e.source)&&<div style={{font:'400 10px/1.3 var(--font)',color:'var(--faint)'}}>{e.source}</div>}</td>
          <td style={td}><Pill e={e}/></td><td className="lr-hm" style={{...td,whiteSpace:'nowrap',color:'var(--faint)'}}>{u.fmtDate?u.fmtDate(r):r.dateSort}</td></tr>
        {on&&<tr><td colSpan={6} style={{padding:'8px 0 12px'}}><Detail k={r.key} results={all} onClose={()=>setOpen(null)}/></td></tr>}
      </React.Fragment>;})}</tbody>
    </table></div>
    {!latest.length&&<div style={{font:'400 13px/1.5 var(--font)',color:'var(--faint)',padding:'14px 0'}}>No lab results yet. Import a lab report to add them.</div>}
    <div style={{display:'flex',flexWrap:'wrap',gap:'6px 14px',marginTop:10,font:'400 11px/1.4 var(--font)',color:'var(--faint)'}}>{['within','below','above','ne'].map(s=><span key={s}><Pill e={{key:s,label:LabRef.S[s][0],color:LabRef.S[s][1],bg:LabRef.S[s][2]}}/></span>)}</div>
  </div>;
}
window.LabResults={Table,Detail,Pill};
})();
