/* Human Atlas stage for Anatomy View.
   The 3D engine (vendor/human-atlas-engine.js, built from scripts/human-atlas-engine, adapted from healthbuddy-3d, MIT)
   and the model (assets/models/atlas/, BodyParts3D 4.0 CC BY 4.0 + Z-Anatomy organs CC BY-SA 4.0) load only when the
   view opens. Exposes window.HumanAtlas = {Stage, load, supported}. */
(function(){
const {useState,useEffect,useRef,useMemo}=React;
const BASE='assets/models/atlas/';
let enginePromise=null,atlasPromise=null;
function loadEngine(){
  if(window.HumanAtlasEngine)return Promise.resolve(window.HumanAtlasEngine);
  if(!enginePromise)enginePromise=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/human-atlas-engine.js';s.async=true;s.onload=()=>window.HumanAtlasEngine?ok(window.HumanAtlasEngine):no(new Error('engine'));s.onerror=()=>{enginePromise=null;no(new Error('The 3D engine could not be loaded.'));};document.head.appendChild(s);});
  return enginePromise;
}
function load(){
  if(!atlasPromise)atlasPromise=loadEngine().then(E=>E.loadAtlas(BASE+'atlas.json.gz')).then(a=>{
    const byId=new Map(a.parts.map(p=>[p.id,p])),byArea={};
    a.parts.forEach(p=>{if(p.area&&!p.organ)(byArea[p.area]=byArea[p.area]||[]).push(p.id);});
    return {...a,byId,byArea};
  }).catch(e=>{atlasPromise=null;throw e;});
  return atlasPromise;
}
let glOk=null;
function supported(){if(typeof DecompressionStream==='undefined'||typeof ResizeObserver==='undefined')return false;if(glOk===null){try{const c=document.createElement('canvas');glOk=!!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){glOk=false;}}return glOk;}
const SYS=[['skeletal','Skeleton','#e2d9ba'],['muscular','Muscles','#a85b50'],['cardiac','Heart','#b96760'],['arterial','Arteries','#c05245'],['venous','Veins','#527c9f'],['nervous','Nervous system','#d8b565'],['respiratory','Respiratory','#b98991'],['digestive','Digestive','#b8916b'],['urinary','Urinary','#b47961'],['endocrine','Endocrine','#c5a09a'],['reproductive','Reproductive','#bda098'],['lymphatic','Lymphatic','#879f7c'],['sensory','Sensory organs','#b0c8ce'],['connective','Connective tissue','#aec3bb'],['integumentary','Body surface','#ba9b7d']];
const SYSNAME=Object.fromEntries(SYS.map(s=>[s[0],s[1]]));
const ALL=SYS.map(s=>s[0]).filter(s=>s!=='integumentary');
const PRESETS=[['All',ALL],['Muscles',['muscular','skeletal']],['Skeleton',['skeletal']],['Organs',['cardiac','respiratory','digestive','urinary','endocrine','reproductive','nervous','lymphatic']]];
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
const glass={background:'rgba(255,255,255,.86)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)',border:'1px solid rgba(15,23,42,.08)',borderRadius:12,boxShadow:'0 6px 20px rgba(15,23,42,.08)'};
const sbtn=on=>({font:'600 11.5px/1 var(--font)',padding:'7px 10px',borderRadius:9,border:'1px solid '+(on?'var(--t-500)':'var(--t-100)'),background:on?'var(--t-500)':'var(--surface)',color:on?'#fff':'var(--t-600)',cursor:'pointer',whiteSpace:'nowrap'});

function Stage({atlas,visible,setVisible,selected,xray,isolate,tints,focusKey,frameIds,only,groups,onPick,onHover,onConcept,onError,narrow}){
  const host=useRef(null),api=useRef(null);
  const [progress,setProgress]=useState(0),[panel,setPanel]=useState(null),[explode,setExplode]=useState(0),[view,setView]=useState('front'),[rotate,setRotate]=useState(false),[reset,setReset]=useState(0),[q,setQ]=useState('');
  const cb=useRef({});cb.current={onPick,onHover,onError};
  useEffect(()=>{
    const E=window.HumanAtlasEngine;if(!E||!atlas||!host.current)return;
    const a=E.mount(host.current,{atlas,base:BASE,onSelect:id=>cb.current.onPick(id?atlas.byId.get(id):null),onHover:id=>cb.current.onHover(id?atlas.byId.get(id):null),onProgress:setProgress,onError:m=>cb.current.onError(m)});
    if(!a)return;api.current=a;return()=>{a.dispose();api.current=null;};
  },[atlas]);
  useEffect(()=>{api.current&&api.current.set({visible,selected,xray,isolate:isolate&&selected.length>0,explode,view,rotate,reset,tints,only:only||null,groups:groups||null});},[visible,selected,xray,isolate,explode,view,rotate,reset,tints,only,groups]);
  useEffect(()=>{if(!api.current)return;if(focusKey&&selected.length)api.current.focus(selected);else if(frameIds&&frameIds.length)api.current.focus(frameIds);else api.current.home();},[focusKey]);
  const counts=useMemo(()=>{const c={};atlas&&atlas.parts.forEach(p=>c[p.system]=(c[p.system]||0)+1);return c;},[atlas]);
  const results=useMemo(()=>{if(!atlas)return [];const t=q.toLowerCase().trim();if(!t)return ['heart','brain','liver','lungs','thyroid gland','stomach','kidney','pancreas','femur','biceps brachii'].map(n=>atlas.concepts.find(c=>c.name===n)).filter(Boolean);return atlas.concepts.filter(c=>c.name.toLowerCase().includes(t)).sort((x,y)=>x.name.length-y.name.length).slice(0,40);},[atlas,q]);
  const toggle=id=>setVisible(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);
  const top=narrow?8:12;
  return <div style={{position:'absolute',inset:0}}>
    <div ref={host} style={{position:'absolute',inset:0}}/>
    <div style={{position:'absolute',left:top,top,display:'flex',gap:6,zIndex:2}}>
      {!only&&<button onClick={()=>setPanel(p=>p==='sys'?null:'sys')} aria-expanded={panel==='sys'} style={{...sbtn(panel==='sys'),...(panel==='sys'?{}:glass),display:'flex',alignItems:'center',gap:6}}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M8 1.8 1.8 5 8 8.2 14.2 5z"/><path d="m1.8 8 6.2 3.2L14.2 8M1.8 11 8 14.2l6.2-3.2"/></svg>Systems</button>}
      <button onClick={()=>setPanel(p=>p==='find'?null:'find')} aria-expanded={panel==='find'} style={{...sbtn(panel==='find'),...(panel==='find'?{}:glass),display:'flex',alignItems:'center',gap:6}}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.6 3.6"/></svg>Find a structure</button>
    </div>
    {panel==='sys'&&!only&&<div style={{...glass,position:'absolute',left:top,top:top+40,zIndex:3,width:narrow?'calc(100% - 16px)':250,maxHeight:'calc(100% - 140px)',overflow:'auto',padding:10}}>
      <div style={{display:'flex',gap:5,flexWrap:'wrap',marginBottom:8}}>{PRESETS.map(([l,v])=><button key={l} onClick={()=>setVisible(v)} style={sbtn(same(visible,v))}>{l}</button>)}</div>
      {SYS.filter(s=>counts[s[0]]).map(([id,name,col])=>{const on=visible.includes(id);return <label key={id} style={{display:'flex',alignItems:'center',gap:8,padding:'6px 4px',borderTop:'1px solid var(--line)',cursor:'pointer',font:'500 12.5px/1.2 var(--font)',color:on?'var(--ink)':'var(--faint)'}}>
        <span style={{width:10,height:10,borderRadius:3,background:col,opacity:on?1:.4,flex:'none'}}/><span style={{flex:1}}>{name}</span><span style={{font:'500 10.5px/1 var(--font)',color:'var(--faint)'}}>{counts[id]}</span>
        <input type="checkbox" checked={on} onChange={()=>toggle(id)} aria-label={'Show '+name} style={{accentColor:'var(--t-500)',width:16,height:16}}/></label>;})}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:6,font:'400 11px/1.3 var(--font)',color:'var(--faint)'}}><span>{atlas?atlas.parts.filter(p=>visible.includes(p.system)).length.toLocaleString():0} pieces visible</span><button onClick={()=>setVisible([])} style={{...sbtn(false),padding:'5px 8px'}}>Hide all</button></div>
    </div>}
    {panel==='find'&&<div style={{...glass,position:'absolute',left:top,top:top+40,zIndex:3,width:narrow?'calc(100% - 16px)':300,padding:10}}>
      <input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Heart, femur, thyroid…" aria-label="Search named anatomical structures" style={{width:'100%',boxSizing:'border-box',border:'1.5px solid var(--t-100)',borderRadius:9,padding:'9px 10px',font:'500 13px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)',outline:'none'}}/>
      <div role="listbox" style={{maxHeight:narrow?200:280,overflow:'auto',marginTop:6}}>{results.length?results.map(c=><button key={c.id} role="option" onClick={()=>{onConcept(c);setPanel(null);setQ('');}} style={{display:'flex',justifyContent:'space-between',gap:8,width:'100%',textAlign:'left',background:'none',border:'none',borderTop:'1px solid var(--line)',padding:'8px 4px',cursor:'pointer',font:'500 12.5px/1.3 var(--font)',color:'var(--ink)'}}><span style={{textTransform:'capitalize'}}>{c.name}</span><span style={{color:'var(--faint)',fontSize:11,flex:'none'}}>{c.elements.length} {c.elements.length===1?'piece':'pieces'}</span></button>):<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)',padding:'8px 4px'}}>No structures match your search.</div>}</div>
    </div>}
    <div style={{...glass,position:'absolute',left:'50%',transform:'translateX(-50%)',bottom:top,zIndex:2,display:'flex',alignItems:'center',gap:narrow?6:10,padding:narrow?'7px 8px':'8px 12px',width:narrow?'calc(100% - 16px)':'auto',boxSizing:'border-box'}}>
      <div style={{display:'flex',gap:3}}>{[['front','F','Front view'],['three-quarter','¾','Three-quarter view'],['side','S','Side view'],['back','B','Back view']].map(([v,l,t])=><button key={v} title={t} aria-label={t} aria-pressed={view===v} disabled={explode>.8&&v!=='front'} onClick={()=>{setView(v);setReset(r=>r+1);setRotate(false);}} style={{...sbtn(view===v),padding:'6px 0',width:28,opacity:explode>.8&&v!=='front'?.4:1}}>{l}</button>)}</div>
      <label style={{display:'flex',alignItems:'center',gap:6,flex:1,minWidth:narrow?0:150,font:'600 10.5px/1 var(--font)',color:'var(--t-600)',whiteSpace:'nowrap'}}>{narrow?'Explode':'Explode anatomy'}<input type="range" min="0" max="100" step="1" value={Math.round(explode*100)} onChange={e=>{const v=+e.target.value;setExplode(v/100);if(v>80)setView('front');setRotate(false);}} aria-label="Explode anatomy" className="ap-slider" style={{flex:1,minWidth:60,'--p':Math.round(explode*100)+'%','--c':'#14b8a6'}}/><span style={{width:30,textAlign:'right'}}>{Math.round(explode*100)}%</span></label>
      <button title={rotate?'Pause rotation':'Rotate body'} aria-label={rotate?'Pause rotation':'Rotate body'} disabled={explode>=.4} onClick={()=>setRotate(r=>!r)} style={{...sbtn(rotate),padding:'6px 8px'}}>{rotate?'❚❚':'⟳'}</button>
      <button title="Reset view" aria-label="Reset view" onClick={()=>{setExplode(0);setView('front');setRotate(false);setReset(r=>r+1);}} style={{...sbtn(false),padding:'6px 8px'}}>↺</button>
    </div>
    {progress<100&&<div role="status" style={{...glass,position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',zIndex:4,padding:'12px 16px',width:230,font:'600 12.5px/1.3 var(--font)',color:'var(--ink)'}}>Preparing the anatomy<div style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)',margin:'3px 0 8px'}}>{progress}% · {atlas?atlas.parts.length.toLocaleString():'2,239'} pieces</div><div style={{height:4,borderRadius:99,background:'var(--line)',overflow:'hidden'}}><div style={{height:'100%',width:progress+'%',background:'var(--t-500)',transition:'width .3s'}}/></div></div>}
  </div>;
}
window.HumanAtlas={Stage,load,supported,SYSNAME,ALL};
})();
