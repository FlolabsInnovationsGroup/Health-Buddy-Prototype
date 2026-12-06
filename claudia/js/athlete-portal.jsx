(function(){
const {useState,useEffect}=React;
const KEY='flo_checkins_v1';
const pad=n=>String(n).padStart(2,'0');
const isoD=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const offDay=n=>{const d=new Date();d.setDate(d.getDate()-n);return isoD(d);};
const fmtD=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric'});};
function rng(seed){let a=seed*9301+49297;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const PROFILE={1:[7.8,2,4,4,4],2:[7.5,2,4,4,4],3:[8,2,4,4,4],4:[7.6,2,4,4,4],5:[7,3,3,3,3],6:[6.5,4,3,3,3],7:[7.4,2,4,4,4],8:[7.2,3,4,3,4],9:[7.9,2,4,4,4],10:[6.8,3,3,3,3],11:[7.6,2,4,4,4]};
function seedFor(id){
  const r=rng(id),[bs,bso,bm,be,bf]=PROFILE[id],out=[],from=id>=5?0:1;
  for(let k=14;k>=from;k--){
    let e={date:offDay(k),sleep:clamp(Math.round((bs+(r()-.5)*1.4)*2)/2,4,10),sore:clamp(Math.round(bso+(r()-.5)*1.6),1,5),mood:clamp(Math.round(bm+(r()-.5)*1.6),1,5),energy:clamp(Math.round(be+(r()-.5)*1.6),1,5),fuel:clamp(Math.round(bf+(r()-.5)*1.6),1,5),trained:k%7!==0&&k%7!==3,note:''};
    if(id===4&&k<=3&&k>=1){const i=3-k;e.sleep=[5.5,5,5.3][i];e.sore=[4,4,5][i];e.mood=[3,2,2][i];e.energy=2;e.fuel=[3,2,3][i];e.note=['Legs heavy after travel.','Hard to fall asleep.','Tight hamstrings, tired.'][i];}
    if(id===5&&k<=3){e.sore=4;}
    if(id===10&&k<=2){e.mood=2;e.energy=2;}
    const SA={4:[[['Quad',6],['Hamstring',7],['Calf / shin',4]],7,'Sprints, jumping and defensive drills',90,'Legs heavy after travel.'],5:[[['Shoulder',5],['Upper back',3]],6,'Throwing and strength session',60,''],6:[[['Knee',6],['Ankle',4]],5,'Court drills',75,''],2:[[['Calf / shin',3]],3,'Scrimmage',70,'']};
    if(id===4&&k===3){e.areas=[{area:'Hamstring',sev:4}];e.fatigue=5;e.activity='Travel and light shootaround';e.dur=45;}
    if(id===4&&k===2){e.areas=[{area:'Hamstring',sev:5},{area:'Quad',sev:4}];e.fatigue=6;e.activity='Conditioning and drills';e.dur=75;}
    if(SA[id]&&k===1){const s=SA[id];e.areas=s[0].map(([area,sev])=>({area,sev}));e.fatigue=s[1];e.activity=s[2];e.dur=s[3];e.trained=true;if(id===5)e.load='75';if(s[4]&&!e.note)e.note=s[4];}
    if(id===6&&k<=4){e.sore=5;e.mood=2;e.trained=false;}
    out.push(e);
  }
  return out;
}
function enduSeed(id){
  if(id!==11)return {sessions:[],tests:[]};
  const S=[[26,'Endurance',120,38,176,190,86,5,[10,70,30,8,2]],[24,'Intervals',75,22,228,246,92,8,[8,12,18,25,12]],[22,'Recovery',45,13,128,134,84,2,[30,15,0,0,0]],[19,'Tempo',90,28,210,224,90,6,[8,25,40,15,2]],[17,'Endurance',150,48,180,192,87,5,[12,95,35,8,0]],[15,'Threshold',80,24,238,248,91,8,[6,10,20,38,6]],[12,'Recovery',40,11,124,130,85,2,[28,12,0,0,0]],[10,'Endurance',135,43,182,195,88,5,[10,85,32,8,0]],[8,'Intervals',70,21,232,250,93,8,[8,10,15,25,12]],[5,'Tempo',85,26,214,226,90,6,[8,22,38,15,2]],[3,'Recovery',40,12,126,132,85,2,[30,10,0,0,0]],[1,'Endurance',100,31,181,193,88,5,[10,62,24,4,0]]];
  return {sessions:S.map((s,i)=>({id:'s'+i,date:offDay(s[0]),type:s[1],dur:s[2],dist:s[3],ap:s[4],np:s[5],cad:s[6],rpe:s[7],z:s[8]})),tests:[{id:'t0',t:'FTP (20-min test)',v:'225',d:offDay(42)},{id:'t1',t:'FTP (20-min test)',v:'238',d:offDay(14)},{id:'t2',t:'5K time trial',v:'21:30',d:offDay(40)},{id:'t3',t:'5K time trial',v:'20:24',d:offDay(12)},{id:'t4',t:'Max heart rate',v:'191',d:offDay(30)}],gear:[{id:'g0',name:'Road bike',miles:2140,note:'Saddle height 72.5 cm. Tires at 85 psi.'},{id:'g1',name:'Gravel bike',miles:760,note:'Tires at 40 psi.'},{id:'g2',name:'Cycling shoes',miles:480,note:'Cleats replaced in June.'}]};
}
function load(){
  let st=null;try{st=JSON.parse(localStorage.getItem(KEY));}catch(e){}
  const t=offDay(0);
  if(st&&st.seedDate===t&&st.ci&&st.v===5)return st;
  const fresh={seedDate:t,v:5,ci:{},nut:(st&&st.nut)||{},ev:(st&&st.ev)||{},msgs:(st&&st.msgs)||{},ng:(st&&st.ng)||{},cl:(st&&st.cl)||{},res:(st&&st.res)||{},en:(st&&st.en)||{}};
  for(let id=1;id<=11;id++){
    const m={};seedFor(id).forEach(e=>m[e.date]=e);
    if(st&&st.ci&&st.ci[id])st.ci[id].filter(e=>e.user).forEach(e=>m[e.date]=e);
    fresh.ci[id]=Object.values(m);
  }
  return fresh;
}
let state=load();state.ev=state.ev||{};state.msgs=state.msgs||{};state.ng=state.ng||{};state.cl=state.cl||{};state.res=state.res||{};state.en=state.en||{};state.gl=state.gl||{};state.dev=state.dev||{};
const subs=new Set();
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}subs.forEach(f=>f());};
const FloStore={
  entries:id=>[...(state.ci[id]||[])].sort((a,b)=>a.date<b.date?-1:1),
  today:id=>(state.ci[id]||[]).find(e=>e.date===offDay(0))||null,
  save(id,e){const list=(state.ci[id]||[]).filter(x=>x.date!==e.date);list.push({...e,user:true});state.ci[id]=list;persist();},
  ngoals:id=>state.ng[id]||[{id:'g1',goal:'Energy for training',foods:['Oats','Rice','Potatoes']},{id:'g2',goal:'Muscle recovery',foods:['Eggs','Greek yogurt','Fish']}],
  setNgoals(id,l){state.ng[id]=l;persist();},
  coach:id=>state.cl[id]||[['Training performance','How the athlete performed during the session'],['Focus & engagement','Attention, effort, and participation'],['Skills & development','Progress or areas needing improvement']].map(([l,s],i)=>({id:'c'+i,label:l,sub:s,status:'',note:''})),
  setCoach(id,l){state.cl[id]=l;persist();},
  endurance:id=>state.en[id]||enduSeed(id),
  setEndurance(id,v){state.en[id]=v;persist();},
  results:id=>state.res[id]||[],
  addResult(id,r){state.res[id]=[...(state.res[id]||[]),{...r,id:'r'+Date.now()}];persist();},
  msgs:id=>state.msgs[id]||[],
  addMsg(id,text){state.msgs[id]=[...(state.msgs[id]||[]),{text,ts:new Date().toISOString()}];persist();},
  events:id=>state.ev[id]||[],
  addEvent(id,e){state.ev[id]=[...(state.ev[id]||[]),{...e,id:'m'+Date.now()}];persist();},
  delEvent(id,eid){state.ev[id]=(state.ev[id]||[]).filter(e=>e.id!==eid);persist();},
  nut:id=>Object.assign({carbs:0,protein:0,water:0},(state.nut[id]&&state.nut[id][offDay(0)])||{}),
  devEntry:id=>(state.dev[id]&&state.dev[id][offDay(0)])||null,
  setDev(id,v){state.dev[id]={...(state.dev[id]||{}),[offDay(0)]:v};persist();},
  goals:(id,sport)=>{const tr=(GOAL_SETS[sport]||GOAL_SETS.Default).map(([l,d],i)=>({id:i,c:'Training',l,d:d.map(Boolean)})),ex=GOAL_EXTRA.map(([c,l],i)=>({id:c+i,c,l,d:[0,0,0,0,0,0,0].map(Boolean)})),st=state.gl[id];if(!st)return [...tr,...ex];const cs=st.map(x=>x.c||'Training');return [...st.map(x=>x.c?x:{...x,c:'Training'}),...ex.filter(x=>!cs.includes(x.c))];},
  setGoals(id,l){state.gl[id]=l;persist();},
  setNut(id,v){state.nut[id]={...(state.nut[id]||{}),[offDay(0)]:v};persist();}
};
function useStore(){const [,t]=useState(0);useEffect(()=>{const f=()=>t(x=>x+1);subs.add(f);return()=>subs.delete(f);},[]);}

const AX=['Sleep','Recovery','Mood','Energy','Fueling'];
const vec=e=>[Math.min(e.sleep/8.5,1),(6-e.sore)/5,e.mood/5,e.energy/5,e.fuel/5];
const avgVec=l=>AX.map((_,i)=>l.reduce((s,e)=>s+vec(e)[i],0)/l.length);
function analyze(id,back){
  const all=FloStore.entries(id);if(all.length<5)return null;
  const mx=all.length-1-Math.min(back||0,all.length-3),es=all;
  const sc=e=>vec(e).reduce((a,b)=>a+b,0)/5;
  const peak=avgVec([...es].sort((a,b)=>sc(b)-sc(a)).slice(0,5)),cur=avgVec(es.slice(Math.max(0,mx-6),mx+1));
  const diff=peak.reduce((s,p,i)=>s+Math.abs(p-cur[i]),0)/5;
  const sim=clamp(Math.round(100-diff*200),0,100);
  const st=sim>=85?{t:'Close to peak',c:'#059669',bg:'#d1fae5'}:sim>=70?{t:'Slightly off',c:'#b45309',bg:'#fef3c7'}:{t:'Drifting',c:'#b91c1c',bg:'#fee2e2'};
  return {peak,cur,sim,st,es,mx,span:[es[Math.max(0,mx-6)].date,es[mx].date],max:all.length-3};
}
function flagsFor(id){
  const es=FloStore.entries(id).slice(-2),f=[];if(es.length<2)return f;
  const sl=(es[0].sleep+es[1].sleep)/2;
  if(sl<6)f.push('Sleep '+sl.toFixed(1)+'h avg, 2 nights');
  if(es.every(e=>e.sore>=4))f.push('Soreness high 2 days');
  if(es.every(e=>e.mood<=2))f.push('Low mood 2 days');
  if(es.every(e=>e.energy<=2))f.push('Low energy 2 days');
  return f;
}

/* ── shared bits ── */
const apLbl={font:'700 11px/1 var(--font)',color:'var(--faint)',letterSpacing:'1px',textTransform:'uppercase'};
const apBtn={background:'var(--t-500)',border:'none',borderRadius:10,padding:'11px 18px',font:'600 13px/1 var(--font)',color:'#fff',cursor:'pointer',whiteSpace:'nowrap'};
const apLink={background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-500)'};
function Pill({t,c,bg}){return <span style={{font:'600 10px/1 var(--font)',padding:'4px 9px',borderRadius:999,background:bg,color:c,whiteSpace:'nowrap'}}>{t}</span>;}
function Bar({v,max,color}){return <div style={{height:6,background:'var(--line)',borderRadius:99,overflow:'hidden'}}><div style={{height:'100%',width:Math.min(100,v/max*100)+'%',background:color||'var(--t-400)',borderRadius:99,transition:'width .3s'}}/></div>;}

function Radar({peak,cur,color}){
  const S=250,c=S/2,R=78,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/5;return [c+Math.cos(a)*R*v,c+Math.sin(a)*R*v];};
  const poly=vals=>vals.map((v,i)=>pt(i,v).join(',')).join(' ');
  return <svg viewBox={`0 0 ${S} ${S}`} style={{width:'100%',maxWidth:250,display:'block',margin:'0 auto'}}>
    {[.5,1].map(k=><polygon key={k} points={poly(AX.map(()=>k))} fill="none" stroke="var(--line)" strokeWidth="1"/>)}
    {AX.map((_,i)=>{const [x,y]=pt(i,1);return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)"/>;})}
    <polygon points={poly(peak)} fill="rgba(21,147,133,.10)" stroke="var(--t-500)" strokeWidth="1.5" strokeDasharray="4 3"/>
    <polygon points={poly(cur)} fill={color+'33'} stroke={color} strokeWidth="2"/>
    {AX.map((l,i)=>{const [x,y]=pt(i,1.28);return <text key={l} x={x} y={y} textAnchor="middle" dominantBaseline="middle" style={{font:'600 10px var(--font)',fill:'var(--faint)'}}>{l}</text>;})}
  </svg>;
}
const pkArrow={width:28,height:28,borderRadius:8,border:'1px solid var(--line)',background:'var(--surface)',color:'var(--ink)',font:'400 16px/1 var(--font)'};
function PeakCard({id,title}){
  const [back,setBack]=useState(0);
  const a=analyze(id,back);
  return <div className="card" style={{display:'flex',flexDirection:'column'}}>
    <div className="card-hdr"><span className="card-title">{title||'Peak Pattern'}</span>{a&&<Pill {...a.st}/>}</div>
    {a?<>
      <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:2}}><span style={{font:'700 30px/1 var(--font)',color:a.st.c}}>{a.sim}%</span><span style={{font:'400 12px/1.3 var(--font)',color:'var(--faint)'}}>match to your best days</span></div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,margin:'8px 0 0'}}>
        <button onClick={()=>setBack(b=>Math.min(a.max,b+1))} disabled={back>=a.max} aria-label="Previous day" style={{...pkArrow,opacity:back>=a.max?.35:1,cursor:back>=a.max?'default':'pointer'}}>‹</button>
        <span style={{font:'600 12px/1 var(--font)',color:'var(--ink)',minWidth:130,textAlign:'center'}}>{back===0?'Last 7 days':fmtD(a.span[0])+' – '+fmtD(a.span[1])}</span>
        <button onClick={()=>setBack(b=>Math.max(0,b-1))} disabled={back===0} aria-label="Next day" style={{...pkArrow,opacity:back===0?.35:1,cursor:back===0?'default':'pointer'}}>›</button>
        {back>0&&<button onClick={()=>setBack(0)} style={apLink}>Latest</button>}
      </div>
      <Radar peak={a.peak} cur={a.cur} color={a.st.c}/>
      <div style={{display:'flex',gap:14,justifyContent:'center',font:'500 10.5px/1 var(--font)',color:'var(--faint)'}}><span><i style={{display:'inline-block',width:14,borderTop:'2px dashed var(--t-500)',verticalAlign:'middle',marginRight:5}}/>Best 5 days</span><span><i style={{display:'inline-block',width:14,borderTop:'2px solid '+a.st.c,verticalAlign:'middle',marginRight:5}}/>{back===0?'Last 7 days':'7 days shown'}</span></div>
      <div style={{font:'400 10.5px/1.4 var(--font)',color:'var(--faint)',marginTop:10}}>Built from check-in entries. Sample history shown until real entries replace it. Not a performance prediction.</div>
    </>:<div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>Complete a few check-ins to see your pattern.</div>}
  </div>;
}
function Trend({label,data,min,max,fmt,color,invert,h}){
  const last=data[data.length-1];
  return <div className="card">
    <div className="card-hdr"><span className="card-title">{label}</span><span style={{font:'700 16px/1 var(--font)',color:'var(--ink)'}}>{last?fmt(last.v):'—'}</span></div>
    <div style={{display:'flex',alignItems:'flex-end',gap:4,height:h||70}}>
      {data.map((d,i)=>{const n=clamp((d.v-min)/(max-min),0,1),bad=invert?n>=.75:n<=.25;return <div key={i} title={fmtD(d.date)+': '+fmt(d.v)} style={{flex:1,height:Math.max(8,n*100)+'%',borderRadius:3,background:bad?'#f59e0b':color||'var(--t-400)',opacity:i===data.length-1?1:.75}}/>;})}
    </div>
    <div style={{display:'flex',justifyContent:'space-between',font:'400 10px/1 var(--font)',color:'var(--faint)',marginTop:6}}><span>{data[0]?fmtD(data[0].date):''}</span><span>{last?fmtD(last.date):''}</span></div>
  </div>;
}
const TRENDS=[['Sleep (hours)','sleep',4,10,v=>v+'h',null,false],['Soreness (1–5)','sore',1,5,v=>v+'/5',null,true],['Mood (1–5)','mood',1,5,v=>v+'/5',null,false],['Energy (1–5)','energy',1,5,v=>v+'/5',null,false]];
function TrendGrid({id}){
  const es=FloStore.entries(id).slice(-14);
  return <div className="two-col">{TRENDS.map(([l,k,mn,mx,f,c,inv])=><Trend key={k} label={l} min={mn} max={mx} fmt={f} invert={inv} data={es.map(e=>({date:e.date,v:e[k]}))}/>)}</div>;
}

/* ── Athlete: Daily check-in page ── */
const SORE=['None','Light','Moderate','High','Severe'],MOOD=['Low','Down','Okay','Good','Great'],ENG=['Drained','Low','Steady','Good','High'],FUEL=['Poor','Fair','OK','Good','Great'];
function Scale({value,onChange,labels,warn}){
  const bad=warn&&value>=4,col=bad?'#dc2626':'var(--t-500)',pct=(value-1)/4*100;
  return <div>
    <div style={{display:'flex',justifyContent:'flex-end',marginBottom:2}}><span style={{font:'700 12px/1 var(--font)',color:bad?'#b91c1c':'var(--t-600)'}}>{labels[value-1]}</span></div>
    <input type="range" min="1" max="5" step="1" value={value} onChange={e=>onChange(+e.target.value)} className="ap-slider" style={{'--p':pct+'%','--c':col}}/>
    <div style={{display:'flex',justifyContent:'space-between',marginTop:3,font:'400 10px/1 var(--font)',color:'var(--faint)'}}><span>{labels[0]}</span><span>{labels[4]}</span></div>
  </div>;
}
const AREAS=['Neck','Shoulder','Upper back','Chest','Arm / elbow','Wrist / hand','Core','Lower back','Hip / groin','Legs (general)','Quad','Hamstring','Calf / shin','Knee','Ankle','Foot'];
const LOADQ={Baseball:'Throwing volume (pitches)',Softball:'Throwing volume (pitches)',Basketball:'Sprints / jumps (count)',Soccer:'Sprints (count)',Track:'Distance (miles)',Endurance:'Distance (miles)',Football:'Reps / drills (count)'};
const FAT=[['Energized',0,2],['Slightly',3,4],['Moderate',5,6],['Very',7,8],['Extreme',9,10]];
function Slider10({value,onChange,unit,good,bands,min=1}){
  const v=clamp(value??min,min,10),cur=bands&&bands.find(b=>v>=b[1]&&v<=b[2]),hi=bands?v>=7:!good&&v>=7,nums=[];for(let n=min;n<=10;n++)nums.push(n);
  return <div><div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',marginBottom:2}}><span style={{font:'400 10px/1 var(--font)',color:'var(--faint)'}}>{bands?cur[0]:unit[0]+' to '+unit[1]}</span><span style={{font:'700 12px/1 var(--font)',color:hi?'#b91c1c':'var(--t-600)'}}>{v}/10</span></div>
  <input type="range" min={min} max="10" step="1" value={v} onChange={e=>onChange(+e.target.value)} className="ap-slider" style={{'--p':(v-min)/(10-min)*100+'%','--c':hi?'#dc2626':'var(--t-500)'}}/>
  <div style={{display:'flex',justifyContent:'space-between'}}>{nums.map(n=><span key={n} style={{flex:'0 0 22px',width:22,minWidth:0,margin:'0 -2px',textAlign:'center',overflow:'visible',font:(n===v?'700':'400')+' 10px/1 var(--font)',color:n===v?(hi?'#b91c1c':'var(--t-600)'):'var(--faint)'}}>{n}</span>)}</div>
  {bands&&<div style={{display:'flex',marginTop:5,padding:'0 0'}}>{bands.map(b=><span key={b[0]} style={{flex:b[2]-b[1]+1,textAlign:'center',font:'600 10px/1.1 var(--font)',color:b===cur?(hi?'#b91c1c':'var(--t-600)'):'var(--faint)'}}>{b[0]}</span>)}</div>}</div>;
}
const DEV_SRC=['Apple Watch','Garmin','Fitbit','Oura','Other'];
const DEV_CATS=[
['Heart & Cardiovascular',[['rhr','Resting heart rate','bpm',[20,120]],['hravg','Average workout heart rate','bpm',[40,220]],['hrmax','Maximum workout heart rate','bpm',[60,230]],['hrv','Heart rate variability (HRV)','ms',[1,300]],['spo2','Blood oxygen (SpO2)','%',[70,100]]]],
['Activity & Movement',[['steps','Daily steps','steps',[0,100000]],['dist','Distance traveled','mi',[0,100]],['active','Active minutes','min',[0,1440]],['cal','Calories burned','kcal',[0,10000]],['elev','Elevation gain','ft',[0,30000]]]],
['Sleep Measurements',[['deep','Deep sleep','min',[0,600]],['rem','REM sleep','min',[0,600]],['light','Light sleep','min',[0,900]],['eff','Sleep efficiency','%',[0,100]]]],
['Workout Performance',[['pace','Average pace','min/mi',null],['sprint','Sprint times','sec',[1,120]],['wdur','Workout duration','min',[0,600]],['tdist','Training distance','mi',[0,100]],['jump','Jump height','in',[0,60]]]],
['Body Measurements',[['wt','Body weight','lb',[50,600]],['bf','Body fat','%',[1,70]],['mm','Muscle mass','lb',[20,300]]]]];
const nowLocal=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16);};
function DeviceEntries({ath}){
  useStore();const st=FloStore.devEntry(ath.id);
  const [vals,setVals]=useState(()=>st?{...st.vals}:{}),[src,setSrc]=useState(st?st.src:''),[at,setAt]=useState(st?st.at:nowLocal()),[open,setOpen]=useState([]),[mode,setMode]=useState('manual'),[saved,setSaved]=useState(false);
  const [conn,setConn]=useState(()=>{try{return JSON.parse(localStorage.getItem('flo_dev_conn'))||[];}catch(e){return [];}}),[busy,setBusy]=useState(null);
  const toggleConn=n=>{const w=c=>{setConn(c);try{localStorage.setItem('flo_dev_conn',JSON.stringify(c));}catch(e){}};if(conn.includes(n)){w(conn.filter(x=>x!==n));return;}setBusy(n);setTimeout(()=>{w([...conn,n]);setBusy(null);},900);};
  const put=(k,v)=>{setVals(o=>({...o,[k]:v}));setSaved(false);};
  const tog=n=>setOpen(o=>o.includes(n)?o.filter(x=>x!==n):[...o,n]);
  const cnt=Object.values(vals).filter(v=>v!==''&&v!=null).length;
  const save=()=>{FloStore.setDev(ath.id,{src,at,vals:Object.fromEntries(Object.entries(vals).filter(([,v])=>v!==''&&v!=null))});setSaved(true);};
  const inp={width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'9px 44px 9px 11px',font:'400 13px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)',outline:'none'},lb={font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6,display:'block'};
  return <div className="card" style={{display:'flex',flexDirection:'column',alignSelf:'start',position:'sticky',top:16}}>
    <div className="card-hdr"><span className="card-title">Device Entries</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>All optional</span></div>
    <div style={{font:'400 12.5px/1.45 var(--font)',color:'var(--faint)',marginBottom:12}}>Enter measurements from your personal fitness devices.</div>
    <div style={{display:'flex',border:'1px solid var(--line)',borderRadius:10,overflow:'hidden',marginBottom:12}}>{[['connected','Connected'],['manual','Manual']].map(([k,l])=><button key={k} onClick={()=>setMode(k)} style={{flex:1,font:'600 12.5px/1 var(--font)',padding:'10px 12px',border:'none',cursor:'pointer',background:mode===k?'var(--t-500)':'var(--surface)',color:mode===k?'#fff':'var(--faint)'}}>{l}</button>)}</div>
    {mode==='connected'?<div>
      <div style={{font:'400 12px/1.45 var(--font)',color:'var(--faint)',marginBottom:10}}>Connect a wearable and its measurements will sync into your check-in automatically.</div>
      {DEV_SRC.filter(x=>x!=='Other').map(n=>{const on=conn.includes(n),b=busy===n;return <div key={n} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,padding:'11px 0',borderTop:'1px solid var(--line)'}}>
        <div style={{minWidth:0}}><div style={{font:'600 13px/1.2 var(--font)',color:'var(--ink)'}}>{n}</div><div style={{font:'400 11px/1.3 var(--font)',color:on?'#059669':'var(--faint)',marginTop:3}}>{on?'Connected. Syncs with your check-in.':b?'Connecting…':'Not connected'}</div></div>
        <button onClick={()=>toggleConn(n)} disabled={b} style={{flex:'none',font:'600 12px/1 var(--font)',padding:'8px 14px',borderRadius:10,cursor:b?'default':'pointer',border:on?'1px solid var(--line)':'none',background:on?'var(--surface)':'var(--t-500)',color:on?'var(--ink)':'#fff',opacity:b?.6:1,whiteSpace:'nowrap'}}>{on?'Disconnect':b?'…':'Connect'}</button></div>;})}
      <div style={{borderTop:'1px solid var(--line)',paddingTop:10,font:'400 11px/1.45 var(--font)',color:'var(--faint)'}}>No wearable? Switch to Manual to type your measurements in.</div>
    </div>:<>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:12,marginBottom:12}}>
      <label><span style={lb}>Measured on</span><input type="datetime-local" value={at} max={nowLocal()} onChange={e=>{setAt(e.target.value);setSaved(false);}} style={{...inp,padding:'9px 11px'}}/></label>
      <label><span style={lb}>Device source <span style={{fontWeight:400,color:'var(--faint)'}}>(optional)</span></span><select value={src} onChange={e=>{setSrc(e.target.value);setSaved(false);}} style={{...inp,padding:'9px 11px'}}><option value="">Not specified</option>{DEV_SRC.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
    </div>
    {DEV_CATS.map(([name,fields])=>{const isO=open.includes(name),n=fields.filter(([k])=>vals[k]!==undefined&&vals[k]!=='').length;
      return <div key={name} style={{border:'1px solid var(--t-100)',borderRadius:12,overflow:'hidden',marginBottom:8,background:'var(--surface)'}}>
        <button onClick={()=>tog(name)} aria-expanded={isO} style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,background:'var(--t-50)',border:'none',borderBottom:isO?'1px solid var(--t-100)':'none',padding:'13px 14px',cursor:'pointer',textAlign:'left'}}>
          <span style={{font:'700 12.5px/1.2 var(--font)',color:'var(--t-600)',letterSpacing:'.3px',textTransform:'uppercase'}}>{name}</span>
          <span style={{display:'flex',alignItems:'center',gap:10}}>{n>0&&<span style={{font:'600 10.5px/1 var(--font)',padding:'3px 8px',borderRadius:99,background:'var(--t-500)',color:'#fff',whiteSpace:'nowrap'}}>{n} entered</span>}<span style={{color:'var(--faint)',font:'400 12px/1 var(--font)',transform:isO?'rotate(180deg)':'none',transition:'transform .15s'}}>▾</span></span>
        </button>
        {isO&&<div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(150px,1fr))',gap:'10px 12px',padding:'14px'}}>
          {fields.map(([k,l,u,rg])=><label key={k} style={{display:'block'}}><span style={{display:'block',font:'600 11.5px/1.2 var(--font)',color:'var(--ink)',marginBottom:5}}>{l}</span>
            <span style={{position:'relative',display:'block'}}>
              {rg?<input type="number" inputMode="decimal" min={rg[0]} max={rg[1]} step="any" value={vals[k]??''} onChange={e=>put(k,e.target.value)} placeholder="--" style={inp}/>:<input type="text" inputMode="numeric" value={vals[k]??''} onChange={e=>put(k,e.target.value.replace(/[^0-9:]/g,'').slice(0,5))} placeholder="8:30" style={inp}/>}
              <span style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',font:'500 11px/1 var(--font)',color:'var(--faint)',pointerEvents:'none'}}>{u}</span></span></label>)}
        </div>}
      </div>;})}
    <div style={{paddingTop:6,marginTop:4,display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}>
      <button onClick={save} disabled={!cnt} style={{...apBtn,opacity:cnt?1:.45,cursor:cnt?'pointer':'default'}}>{st?'Update measurements':'Save measurements'}</button>
      {saved?<span style={{font:'600 12px/1.3 var(--font)',color:'#059669'}}>Measurements saved.</span>:<span style={{font:'400 11.5px/1.3 var(--font)',color:'var(--faint)'}}>{cnt?cnt+' measurement'+(cnt>1?'s':'')+' entered':'Nothing entered yet'}</span>}
    </div></>}
  </div>;
}
const JOINTS=['Shoulder','Elbow','Wrist','Hip','Knee','Ankle'],INTENS=['Light','Moderate','Hard','Max'];
function Sec({n,t,sub,first}){return <div style={{borderTop:first?'none':'1px solid var(--line)',paddingTop:first?0:14,marginTop:first?0:6,marginBottom:12}}><div style={{font:'700 11px/1 var(--font)',color:'var(--t-500)',letterSpacing:'.9px',textTransform:'uppercase'}}>{n}. {t}</div>{sub&&<div style={{font:'400 12.5px/1.3 var(--font)',color:'var(--faint)',marginTop:5}}>{sub}</div>}</div>;}
function AthleteCheckin({ath,onAI}){
  useStore();
  const ex=FloStore.today(ath.id);
  const [f,setF]=useState(()=>ex?{...ex,mood10:ex.mood10??ex.mood*2,energy10:ex.energy10??ex.energy*2,joints:ex.joints||[],intensity:ex.intensity||'',recNote:ex.recNote||'',areas:ex.areas&&ex.areas.length?ex.areas:ex.area?[{area:ex.area,sev:Math.max(1,ex.areaSore||3)}]:[{area:'',sev:3}]}:{sleep:7.5,sore:2,mood:3,energy:3,fuel:3,trained:true,note:'',recNote:'',activity:'',dur:'',load:'',intensity:'',joints:[],areas:[{area:'',sev:3}],fatigue:0,mood10:6,energy10:6});
  const [saved,setSaved]=useState(false);
  const set=(k,v)=>{setF(o=>({...o,[k]:v}));setSaved(false);};
  const save=()=>{const {area,areaSore,device,devSrc,devMode,fuel10,...rest}=f,ar=(f.areas||[]).filter(x=>x.area),h5=v=>clamp(Math.ceil(v/2),1,5),n=FloStore.nut(ath.id),fuel=(n.carbs+n.protein+n.water)>0?h5(((n.carbs/NGOAL.carbs+n.protein/NGOAL.protein+n.water/NGOAL.water)/3)*10):(f.fuel||3);FloStore.save(ath.id,{...rest,areas:ar,sore:ar.length?h5(Math.max(...ar.map(x=>x.sev))):1,mood:h5(f.mood10),energy:h5(f.energy10),fuel,date:offDay(0)});setSaved(true);};
  const Row=({t,children})=><div style={{marginBottom:11}}><div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>{t}</div>{children}</div>;
  const fld={width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'9px 11px',font:'400 13px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)',outline:'none'};
  const chip=(on)=>({font:'600 12px/1 var(--font)',padding:'8px 12px',borderRadius:99,cursor:'pointer',whiteSpace:'nowrap',border:'1.5px solid '+(on?'var(--t-500)':'var(--line)'),background:on?'var(--t-50)':'var(--surface)',color:on?'var(--t-600)':'var(--ink)'});
  return <div style={{display:'flex',flexDirection:'column',gap:14}}>
  <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.2fr) minmax(0,1fr)',gap:14,alignItems:'stretch'}} className="ap-split">
    <div className="card">
      <div className="card-hdr"><span className="card-title">Daily Check-In</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>{ex?'Submitted — you can update':'About 30 seconds'}</span></div>
      <Sec first n="1" t="Daily Wellness" sub="How are you feeling today?"/>
      <Row t="Hours slept last night">
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <button onClick={()=>set('sleep',Math.max(0,f.sleep-.5))} style={{width:40,height:40,borderRadius:10,border:'1.5px solid var(--line)',background:'var(--surface)',color:'var(--ink)',font:'700 18px/1 var(--font)',cursor:'pointer'}}>−</button>
          <span style={{font:'700 24px/1 var(--font)',minWidth:64,textAlign:'center',color:'var(--ink)'}}>{f.sleep}h</span>
          <button onClick={()=>set('sleep',Math.min(14,f.sleep+.5))} style={{width:40,height:40,borderRadius:10,border:'1.5px solid var(--line)',background:'var(--surface)',color:'var(--ink)',font:'700 18px/1 var(--font)',cursor:'pointer'}}>+</button>
        </div>
      </Row>
      <Row t="Mood"><Slider10 value={f.mood10} onChange={v=>set('mood10',v)} unit={['Low','Great']} good/></Row>
      <Row t="Energy"><Slider10 value={f.energy10} onChange={v=>set('energy10',v)} unit={['Drained','High']} good/></Row>
      <Row t="Fatigue"><Slider10 min={0} value={f.fatigue??0} onChange={v=>set('fatigue',v)} bands={FAT}/></Row>
      <Sec n="2" t="Training & Activity" sub="What did you do today?"/>
      <Row t="Training today"><div style={{display:'flex',gap:8}}>{[[true,'Training Today'],[false,'Rest Day']].map(([v,l])=><button key={l} onClick={()=>set('trained',v)} style={{flex:1,padding:'10px',borderRadius:10,cursor:'pointer',border:'1.5px solid '+(f.trained===v?'var(--t-500)':'var(--line)'),background:f.trained===v?'var(--t-50)':'var(--surface)',color:f.trained===v?'var(--t-600)':'var(--ink)',font:'600 13px/1 var(--font)'}}>{l}</button>)}</div></Row>
      {f.trained&&<>
        <div style={{display:'grid',gridTemplateColumns:'minmax(0,2fr) minmax(0,1fr) minmax(0,1.2fr)',gap:10,marginBottom:11}} className="ap-split">
          <div><div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Activity or drills</div><input value={f.activity||''} onChange={e=>set('activity',e.target.value)} placeholder="e.g. Sprints, jumping and defensive drills" style={fld}/></div>
          <div><div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>Minutes</div><input type="number" min="0" max="600" value={f.dur||''} onChange={e=>set('dur',e.target.value)} placeholder="90" style={fld}/></div>
          <div><div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:6}}>{LOADQ[ath.sport]||'Reps / sprints / jumps'}</div><input type="number" min="0" value={f.load||''} onChange={e=>set('load',e.target.value)} placeholder="Optional" style={fld}/></div>
        </div>
        <Row t="Training intensity (optional)"><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{INTENS.map(x=><button key={x} onClick={()=>set('intensity',f.intensity===x?'':x)} style={chip(f.intensity===x)}>{x}</button>)}</div></Row>
      </>}
      <Sec n="3" t="Physical Recovery" sub="How is your body feeling?"/>
      <div style={{font:'600 12px/1 var(--font)',color:'var(--ink)',marginBottom:8}}>Sore areas</div>
      {f.areas.map((x,i)=><div key={i} style={{marginBottom:14,paddingBottom:i<f.areas.length-1?14:0,borderBottom:i<f.areas.length-1?'1px solid var(--line)':'none'}}>
        <div style={{display:'flex',gap:8,marginBottom:8}}>
          <select value={x.area} onChange={e=>set('areas',f.areas.map((y,k)=>k===i?{...y,area:e.target.value}:y))} style={{...fld,flex:1,minWidth:0}}><option value="">{i?'Choose another area':'None'}</option>{AREAS.filter(n=>n===x.area||!f.areas.some(y=>y.area===n)).map(n=><option key={n} value={n}>{n}</option>)}</select>
          {f.areas.length>1&&<button onClick={()=>set('areas',f.areas.filter((_,k)=>k!==i))} title="Remove area" style={{flex:'none',width:38,borderRadius:10,border:'1.5px solid var(--line)',background:'var(--surface)',color:'var(--faint)',cursor:'pointer',font:'400 16px/1 var(--font)'}}>×</button>}
        </div>
        <div style={{opacity:x.area?1:.45,pointerEvents:x.area?'auto':'none'}}><Slider10 value={x.sev} onChange={v=>set('areas',f.areas.map((y,k)=>k===i?{...y,sev:v}:y))} unit={['Mild','Severe']}/></div>
      </div>)}
      {f.areas.length<AREAS.length&&<button onClick={()=>set('areas',[...f.areas,{area:'',sev:3}])} disabled={!f.areas[f.areas.length-1].area} style={{...apLink,opacity:f.areas[f.areas.length-1].area?1:.4,cursor:f.areas[f.areas.length-1].area?'pointer':'default',padding:'2px 0',marginBottom:12}}>+ Add another sore area</button>}
      <Row t="Joint discomfort (optional)"><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{JOINTS.map(j=>{const on=(f.joints||[]).includes(j);return <button key={j} onClick={()=>set('joints',on?f.joints.filter(x=>x!==j):[...(f.joints||[]),j])} style={chip(on)}>{j}</button>;})}</div></Row>
      <Row t="Recovery notes (optional)"><textarea value={f.recNote||''} onChange={e=>set('recNote',e.target.value)} rows={2} placeholder="Stretching, ice, treatment, how it feels…" style={{...fld,padding:'10px 12px',lineHeight:1.5,resize:'none',background:'var(--bg)'}}/></Row>
      <Sec n="4" t="Coach Notes"/>
      <Row t="Note for your coach (optional)"><textarea value={f.note} onChange={e=>set('note',e.target.value)} rows={2} placeholder="Anything your coach should know?" style={{...fld,padding:'10px 12px',lineHeight:1.5,resize:'none',background:'var(--bg)'}}/></Row>
      <div style={{display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}>
        <button onClick={save} style={apBtn}>{ex||saved?'Update check-in':'Save check-in'}</button>
        {saved&&<span style={{font:'600 12px/1.3 var(--font)',color:'#059669'}}>Saved. Coach Jordan can see this on the team dashboard.</span>}
        {(saved||ex)&&onAI&&<button onClick={onAI} style={{...apBtn,background:'var(--t-50)',color:'var(--t-600)',border:'1px solid var(--t-100)'}}>Get AI insights</button>}
      </div>
    </div>
    <DeviceEntries ath={ath}/>
  </div>
  <div className="two-col" style={{alignItems:'stretch'}}>
    <NutritionToday id={ath.id} ath={ath}/>
    <AthleteGoals key={ath.id} ath={ath}/>
  </div>
  </div>;
}

/* ── Athlete: nutrition page + dashboard card ── */
const NGOAL={carbs:330,protein:150,water:8};
const QUICK=[['Breakfast',60,30,0],['Lunch',80,45,0],['Dinner',90,50,0],['Snack',30,10,0],['Hydration',0,0,1]];
const CARBS={'Egg':1,'Toast (slice)':15,'Bagel':55,'Oatmeal (bowl)':27,'Cereal (bowl)':40,'Greek yogurt (cup)':9,'Protein shake':6,'Granola bar':29,'Peanut butter (tbsp)':3,'Banana':27,'Apple':25,'Avocado (half)':9,'Almonds (oz)':6,'Chicken breast':0,'Salmon fillet':0,'Tuna (can)':0,'Steak':0,'Turkey (serving)':0,'Burger':40,'Pizza (slice)':36,'Sandwich':40,'Pasta (cup)':43,'Rice (cup)':45,'Sweet potato':26,'Potato':37,'Vegetables (cup)':11,'Salad':12,'Fries (serving)':48,'Smoothie':45,'Cheese (slice)':1,'Milk (glass)':12,'Coffee':0,'Water (glass)':0};
function NutritionGoals({id}){
  useStore();
  const list=FloStore.ngoals(id),[inp,setInp]=useState({}),[ng,setNg]=useState(''),[fb,setFb]=useState('');
  const save=l=>FloStore.setNgoals(id,l);
  const addFood=gid=>{const v=(inp[gid]||'').trim();if(!v)return;save(list.map(g=>g.id===gid?{...g,foods:[...g.foods,v]}:g));setInp({...inp,[gid]:''});};
  const rmFood=(gid,i)=>save(list.map(g=>g.id===gid?{...g,foods:g.foods.filter((_,k)=>k!==i)}:g));
  const addGoal=()=>{const v=ng.trim();if(!v)return;save([...list,{id:'g'+Date.now(),goal:v,foods:[]}]);setNg('');};
  const logFood=f=>{const r=estimateFood(f),n=FloStore.nut(id);FloStore.setNut(id,{carbs:n.carbs+r.carbs,protein:n.protein+r.protein,water:n.water+r.water});setFb('Logged '+f+': '+r.carbs+' g carbs, '+r.protein+' g protein');setTimeout(()=>setFb(''),2500);};
  const field={border:'1.5px solid var(--line)',borderRadius:8,padding:'7px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',minWidth:0};
  return <div style={{borderTop:'1px solid var(--line)',marginTop:14,paddingTop:12}}>
    <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between',gap:8,marginBottom:8}}><span style={{...apLbl,whiteSpace:'nowrap'}}>Nutrition goals</span><span style={{font:'400 10.5px/1.2 var(--font)',color:fb?'#059669':'var(--faint)',textAlign:'right',whiteSpace:'nowrap'}}>{fb||'Tap to log'}</span></div>
    {list.map(g=><div key={g.id} style={{marginBottom:10}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:5}}><span style={{font:'600 12.5px/1.2 var(--font)',color:'var(--ink)'}}>{g.goal}</span><button onClick={()=>save(list.filter(x=>x.id!==g.id))} title="Remove goal" style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 14px/1 var(--font)',padding:0}}>×</button></div>
      <div style={{display:'flex',flexWrap:'wrap',gap:6,alignItems:'center'}}>
        {g.foods.map((f,i)=><span key={i} style={{display:'inline-flex',alignItems:'center',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:999}}><button onClick={()=>logFood(f)} style={{background:'none',border:'none',cursor:'pointer',font:'600 11.5px/1 var(--font)',color:'var(--t-600)',padding:'6px 4px 6px 10px'}}>{f}</button><button onClick={()=>rmFood(g.id,i)} title="Remove" style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 13px/1 var(--font)',padding:'0 8px 0 2px'}}>×</button></span>)}
        <input value={inp[g.id]||''} onChange={e=>setInp({...inp,[g.id]:e.target.value})} onKeyDown={e=>e.key==='Enter'&&addFood(g.id)} placeholder="+ add food" style={{...field,width:92}}/>
      </div>
    </div>)}
    <div style={{display:'flex',gap:6,marginTop:4}}><input value={ng} onChange={e=>setNg(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addGoal()} placeholder="New goal (e.g. Hydration)" style={{...field,flex:1}}/><button onClick={addGoal} style={{...apBtn,padding:'0 12px',font:'600 12px/1 var(--font)',opacity:ng.trim()?1:.5}}>Add goal</button></div>
  </div>;
}
function NutritionToday({id,onNav,link,ath}){
  useStore();const n=FloStore.nut(id);
  return <div className="card">
    <div className="card-hdr"><span className="card-title">Nutrition Today</span>{link&&<button className="card-link" onClick={()=>onNav('at-nutrition')}>Log →</button>}</div>
    {[['Carbohydrates',n.carbs,NGOAL.carbs,' g'],['Protein',n.protein,NGOAL.protein,' g'],['Hydration',n.water,NGOAL.water,' glasses']].map(([l,v,g,u])=><div key={l} style={{marginBottom:12}}>
      <div style={{display:'flex',justifyContent:'space-between',font:'500 12px/1 var(--font)',marginBottom:6}}><span style={{color:'var(--ink)'}}>{l}</span><span style={{color:'var(--faint)'}}>{v} / {g}{u}</span></div><Bar v={v} max={g}/>
    </div>)}
    {ath&&<div style={{borderTop:'1px solid var(--line)',marginTop:14,paddingTop:12}}><QuickAddCard ath={ath} bare/></div>}
    <NutritionGoals id={id}/>
  </div>;
}
const FOODS=[[/\begg/,'Egg',70,6],[/toast|bread|slice of bread/,'Toast (slice)',80,3],[/bagel/,'Bagel',280,11],[/oat(meal|s)/,'Oatmeal (bowl)',150,5],[/cereal/,'Cereal (bowl)',200,4],[/greek yogurt|yogurt/,'Greek yogurt (cup)',130,17],[/protein (shake|bar)|shake/,'Protein shake',160,25],[/granola bar|bar\b/,'Granola bar',190,4],[/peanut butter/,'Peanut butter (tbsp)',95,4],[/banana/,'Banana',105,1],[/apple/,'Apple',95,0],[/avocado/,'Avocado (half)',160,2],[/almond|nuts/,'Almonds (oz)',165,6],[/chicken/,'Chicken breast',280,52],[/salmon|fish/,'Salmon fillet',350,34],[/tuna/,'Tuna (can)',120,26],[/steak|beef/,'Steak',400,40],[/turkey/,'Turkey (serving)',200,34],[/burger/,'Burger',540,28],[/pizza/,'Pizza (slice)',285,12],[/sandwich|sub\b|wrap/,'Sandwich',350,20],[/pasta|spaghetti|noodle/,'Pasta (cup)',220,8],[/rice/,'Rice (cup)',205,4],[/sweet potato/,'Sweet potato',110,2],[/potato/,'Potato',160,4],[/broccoli|veggies|vegetable/,'Vegetables (cup)',55,4],[/salad/,'Salad',150,5],[/fries/,'Fries (serving)',365,4],[/smoothie/,'Smoothie',250,6],[/cheese/,'Cheese (slice)',110,7],[/milk/,'Milk (glass)',120,8],[/coffee/,'Coffee',5,0],[/water/,'Water (glass)',0,0,1]];
const NUMW={a:1,an:1,one:1,two:2,three:3,four:4,five:5,half:.5};
function estimateFood(text){
  const parts=text.toLowerCase().split(/,|\+|&|\band\b|\bwith\b/).map(x=>x.trim()).filter(Boolean),items=[];
  parts.forEach(p=>{
    const m=p.match(/(\d+(?:\.\d+)?)/),w=p.split(/\s+/).find(x=>NUMW[x]!==undefined);
    const qty=m?+m[1]:w?NUMW[w]:1,hit=FOODS.find(f=>f[0].test(p));
    if(hit)items.push({label:hit[1],qty,carbs:Math.round((CARBS[hit[1]]||0)*qty),protein:Math.round(hit[3]*qty),water:(hit[4]||0)*qty,guess:false});
    else items.push({label:p.replace(/^\d+(\.\d+)?\s*/,''),qty,carbs:Math.round(30*qty),protein:Math.round(10*qty),water:0,guess:true});
  });
  return {items,carbs:items.reduce((s,i)=>s+i.carbs,0),protein:items.reduce((s,i)=>s+i.protein,0),water:items.reduce((s,i)=>s+i.water,0)};
}
function QuickAddCard({ath,bare}){
  useStore();const n=FloStore.nut(ath.id);
  const [q,setQ]=useState(''),[est,setEst]=useState(null);
  const add=(c,p,w)=>FloStore.setNut(ath.id,{carbs:n.carbs+c,protein:n.protein+p,water:n.water+w});
  const run=()=>{if(q.trim())setEst(estimateFood(q));};
  const log=()=>{add(est.carbs,est.protein,est.water);setEst(null);setQ('');};
  return <div className={bare?undefined:'card'}>
      <div className="card-hdr"><span className="card-title">Quick add</span><button className="card-link" onClick={()=>FloStore.setNut(ath.id,{carbs:0,protein:0,water:0})}>Reset today</button></div>
      <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{QUICK.map(([l,c,p,w])=><button key={l} onClick={()=>add(c,p,w)} style={{font:'600 12px/1 var(--font)',color:'var(--t-600)',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:999,padding:'10px 14px',cursor:'pointer',whiteSpace:'nowrap'}}>+ {l}<span style={{color:'var(--faint)',fontWeight:500}}> {w?'1 glass':c+' g carbs · '+p+'g'}</span></button>)}</div>
      <div style={{borderTop:'1px solid var(--line)',marginTop:16,paddingTop:14}}>
        <div style={{...apLbl,marginBottom:8}}>Describe what you ate</div>
        <div style={{display:'flex',gap:8}}>
          <input value={q} onChange={e=>{setQ(e.target.value);setEst(null);}} onKeyDown={e=>e.key==='Enter'&&run()} placeholder="e.g. 2 eggs, toast and a banana" style={{flex:1,minWidth:0,border:'1.5px solid var(--line)',borderRadius:10,padding:'11px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
          <button onClick={run} style={{...apBtn,padding:'0 16px',opacity:q.trim()?1:.5}}>Estimate</button>
        </div>
        {est&&<div style={{marginTop:12,background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:12,padding:'12px 14px'}}>
          {est.items.map((i,k)=><div key={k} style={{display:'flex',justifyContent:'space-between',gap:10,padding:'5px 0',font:'500 12.5px/1.3 var(--font)',color:'var(--ink)'}}><span>{i.qty!==1?i.qty+' × ':''}{i.label}{i.guess&&<em style={{color:'#b45309',fontStyle:'normal',marginLeft:6,fontSize:11}}>rough guess</em>}</span><span style={{color:'var(--faint)',whiteSpace:'nowrap'}}>{i.water?i.water+' glass':i.carbs+' g carbs · '+i.protein+' g'}</span></div>)}
          <div style={{display:'flex',justifyContent:'space-between',borderTop:'1px solid var(--t-100)',marginTop:6,paddingTop:8,font:'700 13px/1 var(--font)',color:'var(--ink)'}}><span>Total to log</span><span>{est.carbs} g carbs · {est.protein} g protein{est.water?' · '+est.water+' water':''}</span></div>
          <button onClick={log} style={{...apBtn,marginTop:10,width:'100%'}}>Add to today's log</button>
        </div>}
      </div>
      <div style={{font:'400 11px/1.5 var(--font)',color:'var(--faint)',marginTop:14}}>Estimates use typical portions. Targets: {NGOAL.carbs} g carbs, {NGOAL.protein} g protein, {NGOAL.water} glasses of water.</div>
    </div>;
}
function AthleteNutrition({ath}){
  return <div className="two-col" style={{alignItems:'start'}}>
    <NutritionToday id={ath.id}/>
    <QuickAddCard ath={ath}/>
  </div>;
}

/* ── Athlete: dashboard ── */
const QUOTES=[["“Motivation gets you started. Discipline keeps you in the game.”","For training consistency and commitment.","Discipline"],["“Control what you can. Compete with what you’ve got.”","For staying focused on the next play.","Competitive mindset"],["“Bad sessions don’t define you. Your response does.”","For bouncing back from setbacks.","Resilience"],["“You don’t need to be better than everyone. Be better than yesterday’s version of you.”","For individual growth and development.","Progress"],["“Trust the work. Own the moment.”","For pre-game confidence and focus.","Game day"],["“Recovery isn’t falling behind. It’s how you prepare to move forward.”","","Recovery"]];
const GOAL_SETS={Endurance:[['Long ride: 2 h',[0,0,0,0,0,1,0]],['Interval session',[0,1,0,1,0,0,0]],['Cadence drills: 20 min',[1,0,1,0,1,0,0]],['Core and mobility: 15 min',[1,1,0,1,0,0,0]]],Basketball:[['Free throws: 100 made',[1,1,0,1,1,0,0]],['Ball handling: 20 min',[1,1,1,0,1,0,0]],['Shooting form: 150 reps',[0,1,1,1,0,0,0]],['Ankle and knee prep: 10 min',[1,0,1,1,1,0,0]]],Track:[['Warm-up and drills: 15 min',[1,1,0,1,1,0,0]],['Sleep 8+ hours',[1,1,1,0,1,0,0]],['Mobility: 10 min',[0,1,1,1,0,0,0]]],Soccer:[['Passing reps: 100',[1,1,0,1,1,0,0]],['Sleep 8+ hours',[1,1,1,0,1,0,0]],['Mobility: 10 min',[0,1,1,1,0,0,0]]],Default:[['Sleep 8+ hours',[1,1,0,1,1,0,0]],['Hydrate 8 glasses',[1,1,1,0,1,0,0]],['Stretch 10 minutes',[0,1,1,1,0,0,0]]]};
const GOAL_CATS=['Training','Games','Nutrition','Hydration'];
const GOAL_EXTRA=[['Games','Game film review: 20 min'],['Games','Pre-game routine'],['Games','Post-game recovery: 15 min'],['Nutrition','Hit daily protein target'],['Nutrition','Meal before training'],['Nutrition','Meal within an hour after training'],['Hydration','Drink 8 glasses of water'],['Hydration','Water with every meal'],['Hydration','Electrolytes after hard sessions']];
function AthleteGoals({ath}){
  useStore();const g=FloStore.goals(ath.id,ath.sport),wd=(new Date().getDay()+6)%7;
  const t=(i,j)=>FloStore.setGoals(ath.id,g.map(x=>x.id===i?{...x,d:x.d.map((v,k)=>k===j?!v:v)}:x));
  const cell=(v,on)=><button onClick={on} style={{width:17,height:17,borderRadius:5,border:'none',cursor:'pointer',background:v?'var(--t-400)':'var(--line)',display:'flex',alignItems:'center',justifyContent:'center',padding:0,flex:'none'}}/>;
  return <div className="card" style={{padding:0,position:'relative',minHeight:380}}>
    <div style={{position:'absolute',inset:0,overflowY:'auto',padding:'14px 16px'}}>
    <div className="card-hdr" style={{marginBottom:8}}><span className="card-title">Goals</span></div>
    <div style={{display:'flex',alignItems:'baseline',gap:8,background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:10,padding:'6px 10px',marginBottom:2,flexWrap:'wrap'}}><span style={{font:'600 9.5px/1 var(--font)',color:'var(--t-500)',letterSpacing:'.8px',textTransform:'uppercase'}}>Season</span><span style={{font:'700 13px/1.2 var(--font)',color:'var(--ink)'}}>{ath.goal}</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>{ath.sport} · {ath.pos}</span></div>
    {GOAL_CATS.map(c=>{const l=g.filter(x=>x.c===c),dn=l.filter(x=>x.d[wd]).length;return <div key={c} style={{marginTop:8}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,paddingBottom:4}}>
        <span style={{font:'700 11px/1 var(--font)',color:'var(--t-600)',letterSpacing:'.9px',textTransform:'uppercase'}}>{c} <span style={{fontWeight:500,color:'var(--faint)',letterSpacing:0,textTransform:'none',marginLeft:4}}>{dn}/{l.length} today</span></span>
        <div style={{display:'flex',gap:3}}>{'MTWTFSS'.split('').map((d,i)=><span key={i} style={{width:17,textAlign:'center',font:(i===wd?'700':'400')+' 9.5px/1 var(--font)',color:i===wd?'var(--t-600)':'var(--faint)'}}>{d}</span>)}</div>
      </div>
      {l.map(x=><div key={x.id} style={{display:'flex',alignItems:'center',gap:8,padding:'4px 0',borderTop:'1px solid var(--line)'}}><div style={{flex:1,minWidth:0,font:'600 12px/1.2 var(--font)',color:'var(--ink)'}}>{x.l}</div><div style={{display:'flex',gap:3}}>{x.d.map((v,j)=><React.Fragment key={j}>{cell(v,()=>t(x.id,j))}</React.Fragment>)}</div></div>)}
    </div>;})}
    </div>
  </div>;
}
const REFLECT=['What went well in practice today?','What is one thing you want to improve tomorrow?','What gave you energy today?','Where did you push through when it got hard?','What did you learn about your body today?'];
function lsGet(k){try{return JSON.parse(localStorage.getItem(k))||{};}catch(e){return {};}}
function AthleteMotivation({id}){
  const [i,setI]=useState(0);
  const dk='flo_mot_'+id+'_'+new Date().toISOString().slice(0,10);
  const [d,setD]=useState(()=>lsGet(dk)),[ri,setRi]=useState(()=>new Date().getDate()%REFLECT.length);
  const [fEdit,setFEdit]=useState(!lsGet(dk).focus),[rEdit,setREdit]=useState(!lsGet(dk).ans);
  const put=(k,v)=>{const n={...d,[k]:v};setD(n);try{localStorage.setItem(dk,JSON.stringify(n));}catch(e){}};
  const arrow={background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 18px/1 var(--font)',padding:'0 4px'};
  const q=QUOTES[i][0].replace(/^[\u201c"]|[\u201d"]$/g,'');
  const lbl={font:'700 10px/1 var(--font)',color:'var(--t-500)',letterSpacing:'1.2px',textTransform:'uppercase'};
  const inp={flex:1,minWidth:0,border:'1.5px solid var(--line)',borderRadius:10,padding:'9px 11px',font:'400 13px/1.3 var(--font)',color:'var(--ink)',background:'var(--surface)',outline:'none',resize:'none'};
  const sm={background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-600)',padding:0};
  return <div className="card" style={{padding:'14px 18px 16px',display:'flex',flexDirection:'column',gap:12}}>
    <div className="card-hdr" style={{marginBottom:0}}><span className="card-title">Motivation</span><div style={{display:'flex',alignItems:'center',gap:4}}><button onClick={()=>setI((i+QUOTES.length-1)%QUOTES.length)} style={arrow}>‹</button>{QUOTES.map((_,k)=><span key={k} style={{width:6,height:6,borderRadius:'50%',background:k===i?'var(--t-500)':'var(--line)'}}/>)}<button onClick={()=>setI((i+1)%QUOTES.length)} style={arrow}>›</button></div></div>
    <div style={{display:'flex',gap:10,alignItems:'flex-start'}}>
      <span style={{font:'700 40px/0.8 Georgia,serif',color:'var(--t-200)',userSelect:'none',flex:'none'}}>“</span>
      <div style={{minWidth:0}}><div style={{...lbl,marginBottom:6}}>{QUOTES[i][2]}</div><div style={{font:'700 17px/1.35 var(--font)',color:'var(--ink)',letterSpacing:'-.1px',textWrap:'pretty'}}>{q}</div>{QUOTES[i][1]&&<div style={{font:'500 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:6}}>{QUOTES[i][1]}</div>}</div>
    </div>
    <div style={{borderTop:'1px solid var(--line)',paddingTop:12}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:7}}><span style={lbl}>Today's focus</span>{d.focus&&!fEdit&&<button onClick={()=>setFEdit(true)} style={sm}>Edit</button>}</div>
      {fEdit?<form onSubmit={e=>{e.preventDefault();if(d.focus&&d.focus.trim()){put('focus',d.focus.trim());setFEdit(false);}}} style={{display:'flex',gap:8}}><input value={d.focus||''} onChange={e=>setD({...d,focus:e.target.value})} placeholder="One thing I'll focus on today" maxLength={80} style={inp}/><button type="submit" style={apBtn}>Set</button></form>
      :<div style={{background:'var(--t-50)',borderRadius:10,padding:'10px 12px',font:'600 13px/1.35 var(--font)',color:'var(--ink)'}}>{d.focus}</div>}
    </div>
    <div style={{borderTop:'1px solid var(--line)',paddingTop:12}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:7}}><span style={lbl}>Reflection</span>{!d.ans||rEdit?<button onClick={()=>setRi((ri+1)%REFLECT.length)} style={sm}>New question</button>:<button onClick={()=>setREdit(true)} style={sm}>Edit</button>}</div>
      <div style={{font:'500 13px/1.4 var(--font)',color:'var(--ink)',marginBottom:8}}>{REFLECT[ri]}</div>
      {rEdit?<div style={{display:'flex',gap:8,alignItems:'flex-end'}}><textarea rows={2} value={d.ans||''} onChange={e=>setD({...d,ans:e.target.value})} placeholder="A sentence or two is plenty" maxLength={200} style={inp}/><button onClick={()=>{if(d.ans&&d.ans.trim()){put('ans',d.ans.trim());put('q',REFLECT[ri]);setREdit(false);}}} style={apBtn}>Save</button></div>
      :<div style={{font:'400 12.5px/1.45 var(--font)',color:'var(--faint)',background:'var(--t-50)',borderRadius:10,padding:'10px 12px'}}>{d.ans}</div>}
    </div>
  </div>;
}
function TodayEntries({ath,onNav}){
  useStore();const n=FloStore.nut(ath.id),g=FloStore.goals(ath.id,ath.sport),wd=(new Date().getDay()+6)%7;
  const tot=g.reduce((s,x)=>s+x.d.filter(Boolean).length,0),all=g.length*7,dn=g.filter(x=>x.d[wd]).length;
  return <div className="card">
    <div className="card-hdr"><span className="card-title">Fuel & Goals</span><button className="card-link" onClick={()=>onNav('at-checkin')}>Update →</button></div>
    {[['Carbs',n.carbs,NGOAL.carbs,' g'],['Protein',n.protein,NGOAL.protein,' g'],['Hydration',n.water,NGOAL.water,' gl']].map(([l,v,t,u])=><div key={l} style={{marginBottom:9}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:8,font:'500 11.5px/1.2 var(--font)',marginBottom:5}}><span style={{color:'var(--ink)',whiteSpace:'nowrap'}}>{l}</span><span style={{color:'var(--faint)',whiteSpace:'nowrap'}}>{v} / {t}{u}</span></div><Bar v={v} max={t}/>
    </div>)}
    <div style={{borderTop:'1px solid var(--line)',marginTop:12,paddingTop:10}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:8,font:'500 11.5px/1.2 var(--font)',marginBottom:5}}><span style={{color:'var(--ink)',whiteSpace:'nowrap'}}>Goals today</span><span style={{color:'var(--faint)',whiteSpace:'nowrap'}}>{dn} / {g.length}</span></div><Bar v={dn} max={g.length}/>
      <div style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)',marginTop:6}}>{tot} of {all} weekly goal check-offs done</div>
    </div>
  </div>;
}
function AthleteDash({ath,sched,onNav,onAI}){
  useStore();const ex=FloStore.today(ath.id),first=ath.name.split(' ')[0];
  const next=sched.slice(0,3);
  return <div style={{display:'flex',flexDirection:'column',gap:14,maxWidth:1320,width:'100%',margin:'0 auto',paddingBottom:72}}>
    <div style={{...apLbl,padding:'2px 0 0'}}>Welcome back, {first}</div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))',gap:12,alignItems:'stretch'}}>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Daily Check-in</span>{ex&&<Pill t="Done" c="#059669" bg="#d1fae5"/>}</div>
        {ex?<>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginBottom:12}}>{[['Sleep',ex.sleep+'h'],['Soreness',ex.sore+'/5'],['Mood',ex.mood+'/5'],['Energy',ex.energy+'/5']].map(([k,v])=><div key={k} style={{background:'var(--t-50)',borderRadius:10,padding:'9px 11px'}}><div style={{font:'600 9.5px/1 var(--font)',color:'var(--t-500)',textTransform:'uppercase',letterSpacing:'.6px',marginBottom:5}}>{k}</div><div style={{font:'700 17px/1 var(--font)',color:'var(--ink)'}}>{v}</div></div>)}</div>
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button onClick={()=>onNav('at-checkin')} style={apBtn}>Check In</button></div>
        </>:<>
          <div style={{font:'400 13px/1.5 var(--font)',color:'var(--faint)',marginBottom:14}}>You haven't checked in today. Sleep, soreness, mood and energy take about 30 seconds and go straight to your coach.</div>
          <button onClick={()=>onNav('at-checkin')} style={apBtn}>Check In</button>
        </>}
      </div>
      <TodayEntries ath={ath} onNav={onNav}/>
      <div className="card">
        <div className="card-hdr"><span className="card-title">Coming Up</span><button className="card-link" onClick={()=>onNav('at-team')}>Team →</button></div>
        {next.map((s,i)=><div key={s.id} style={{padding:'10px 0 12px',borderTop:i?'1px solid var(--line)':'none'}}>
          <div style={{font:'600 13px/1.2 var(--font)',color:'var(--ink)',whiteSpace:'nowrap',marginBottom:5}}>{s.isGame?'Game':s.type} · {s.date}</div>
          <div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}><Pill t={s.time} c={s.isGame?'#92400e':'var(--t-600)'} bg={s.isGame?'#fef3c7':'var(--t-50)'}/><span style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)'}}>{s.notes} · {s.loc}</span></div>
        </div>)}
      </div>
    </div>
    <div className="two-col" style={{alignItems:'stretch'}}><PeakCard id={ath.id} title="Your Peak Pattern"/><AthleteMotivation id={ath.id}/></div>
  </div>;
}
const PERF={Endurance:[['FTP',225,238,250,' W'],['Weekly hours',6,7.5,10,' h'],['5K time trial',21.5,20.4,19.5,' min']],Basketball:[['Free throw %',72,78,85,'%'],['Vertical jump',28,30,32,' in'],['Assists per game',5.1,6.2,8,'']],Track:[['100m time',11.4,11.2,10.9,' s'],['Reaction off blocks',0.19,0.17,0.15,' s'],['Weekly mileage',18,22,28,' mi']],Soccer:[['Pass accuracy',78,82,88,'%'],['30m sprint',4.5,4.4,4.2,' s'],['Shots on target',38,45,55,'%']],Default:[['Strength index',100,108,120,''],['Speed index',100,104,112,''],['Endurance index',100,106,115,'']]};
function ProgressStats({ath}){
  useStore();
  const es=FloStore.entries(ath.id).slice(-14),w=es.slice(-7),tr=w.filter(e=>e.trained).length,tgt=5;
  const gs=(GOAL_SETS[ath.sport]||GOAL_SETS.Default).map(([l,d])=>[l,d.reduce((s,v)=>s+v,0)]),gtot=gs.reduce((s,g)=>s+g[1],0),gpct=Math.round(gtot/(gs.length*7)*100);
  const pf=PERF[ath.sport]||PERF.Default;
  const pct=(s,c,t)=>clamp((c-s)/(t-s),0,1);
  const overall=Math.round(pf.reduce((s,p)=>s+pct(p[1],p[2],p[3]),0)/pf.length*100);
  const big=(v,c)=><span style={{font:'700 28px/1 var(--font)',color:c||'var(--ink)'}}>{v}</span>;
  return <div className="three-col" style={{alignItems:'stretch'}}>
    <div className="card">
      <div className="card-hdr"><span className="card-title">Training Progress</span></div>
      <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:8}}>{big(tr+' / '+tgt)}<span style={{font:'400 12px/1.3 var(--font)',color:'var(--faint)'}}>sessions this week</span></div>
      <Bar v={tr} max={tgt}/>
      <div style={{...apLbl,margin:'14px 0 7px'}}>Last 14 days</div>
      <div style={{display:'flex',gap:4}}>{es.map(e=><div key={e.date} title={fmtD(e.date)+(e.trained?': trained':': rest')} style={{flex:1,height:22,borderRadius:5,background:e.trained?'var(--t-400)':'var(--line)'}}/>)}</div>
      <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginTop:8}}>{es.filter(e=>e.trained).length} training days, {es.filter(e=>!e.trained).length} rest days. From your daily check-ins.</div>
    </div>
    <div className="card">
      <div className="card-hdr"><span className="card-title">Goal Completion</span></div>
      <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:10}}>{big(gpct+'%','var(--t-500)')}<span style={{font:'400 12px/1.3 var(--font)',color:'var(--faint)'}}>of weekly goals done</span></div>
      {gs.map(([l,n])=><div key={l} style={{marginBottom:9}}><div style={{display:'flex',justifyContent:'space-between',gap:8,font:'500 11.5px/1.3 var(--font)',marginBottom:4}}><span style={{color:'var(--ink)'}}>{l}</span><span style={{color:'var(--faint)',whiteSpace:'nowrap'}}>{n} / 7</span></div><Bar v={n} max={7}/></div>)}
    </div>
    <div className="card">
      <div className="card-hdr"><span className="card-title">Performance Progress</span></div>
      <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:10}}>{big(overall+'%','var(--t-500)')}<span style={{font:'400 12px/1.3 var(--font)',color:'var(--faint)'}}>of the way to targets</span></div>
      {pf.map(([l,s,c,t,u])=><div key={l} style={{marginBottom:9}}><div style={{display:'flex',justifyContent:'space-between',gap:8,font:'500 11.5px/1.3 var(--font)',marginBottom:4}}><span style={{color:'var(--ink)'}}>{l}</span><span style={{color:'var(--faint)',whiteSpace:'nowrap'}}>{s} → <b style={{color:'var(--ink)'}}>{c}{u}</b> / {t}{u}</span></div><Bar v={pct(s,c,t)*100} max={100}/></div>)}
      <div style={{font:'400 10.5px/1.4 var(--font)',color:'var(--faint)',marginTop:6}}>Sample data until results are logged by your coach.</div>
    </div>
  </div>;
}
function AthleteProgress({ath,onAI}){
  useStore();
  return <div style={{display:'flex',flexDirection:'column',gap:14,maxWidth:1320,width:'100%',margin:'0 auto'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:10,flexWrap:'wrap'}}><div style={apLbl}>Last 14 check-ins</div>{onAI&&<button onClick={onAI} style={apBtn}>Get suggestions from Health AI</button>}</div>
    <ProgressStats ath={ath}/>
    <TrendGrid id={ath.id}/>
    <PeakCard id={ath.id} title="Your Peak Pattern"/>
  </div>;
}
const EXTRA=[[11,'NK','Noah Kim','Linebacker'],[12,'ZC','Zoe Carter','Safety'],[13,'BO','Ben Ortiz','Running Back'],[14,'LF','Lena Fischer','Cornerback'],[15,'ES','Eli Santos','Tight End']].map(([id,init,name,pos])=>({id,init,name,pos,status:'Active'}));
const evDate=s=>{const m=s.match(/([A-Za-z]{3})\s+(\d+)/);return '2026-07-'+pad(+m[2]);};
const WEEK=['2026-07-09','2026-07-15'],TODAY_S='2026-07-09';
const longD=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
function allEvents(id,sched){
  const team=sched.map(s=>({key:'t'+s.id,date:evDate(s.date),title:s.type+' · '+s.notes,kind:s.isGame?'game':'team',time:s.time,sub:s.loc,type:s.type}));
  const mine=FloStore.events(id).map(x=>({key:x.id,id:x.id,date:x.date,title:x.title,kind:'mine',time:x.time||'',sub:x.note||'',type:'Personal'}));
  return team.concat(mine).sort((p,q)=>p.date<q.date?-1:p.date>q.date?1:0);
}
const KCOL={game:'#f59e0b',team:'var(--t-400)',mine:'#3b82f6'};
function CalendarModal({ath,sched,onClose}){
  useStore();
  const [sel,setSel]=useState(TODAY_S);
  const [f,setF]=useState({title:'',time:'',note:''});
  const evs=allEvents(ath.id,sched),day=evs.filter(x=>x.date===sel);
  const first=new Date(2026,6,1).getDay(),cells=[...Array(first).fill(null),...Array.from({length:31},(_,i)=>i+1)];
  const add=()=>{if(!f.title.trim())return;FloStore.addEvent(ath.id,{date:sel,title:f.title.trim(),time:f.time.trim(),note:f.note.trim()});setF({title:'',time:'',note:''});};
  const inp={width:'100%',border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',boxSizing:'border-box'};
  return <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:'var(--surface)',borderRadius:16,width:'min(720px,100%)',maxHeight:'92vh',overflowY:'auto',padding:20,boxShadow:'0 20px 50px rgba(0,0,0,.25)',border:'1px solid var(--t-300)'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
        <div><div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)'}}>July 2026</div><div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginTop:4}}>Team events plus your own</div></div>
        <button onClick={onClose} style={{background:'none',border:'none',font:'600 18px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>✕</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:4,marginBottom:6}}>{['S','M','T','W','T','F','S'].map((d,i)=><div key={i} style={{textAlign:'center',font:'600 10px/1 var(--font)',color:'var(--faint)',padding:'4px 0'}}>{d}</div>)}</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:4,marginBottom:10}}>
        {cells.map((d,i)=>{if(!d)return <div key={i}/>;const ds='2026-07-'+pad(d),dv=evs.filter(x=>x.date===ds),on=sel===ds;
          return <button key={i} onClick={()=>setSel(ds)} style={{minHeight:46,borderRadius:9,cursor:'pointer',border:'1.5px solid '+(on?'var(--t-500)':ds===TODAY_S?'var(--t-300)':'var(--line)'),background:on?'var(--t-50)':'var(--surface)',padding:'6px 2px',display:'flex',flexDirection:'column',alignItems:'center',gap:5,color:'var(--ink)',font:(ds===TODAY_S?'700':'500')+' 12px/1 var(--font)'}}>{d}<span style={{display:'flex',gap:3,minHeight:6}}>{dv.slice(0,3).map(x=><i key={x.key} style={{width:6,height:6,borderRadius:'50%',background:KCOL[x.kind]}}/>)}</span></button>;})}
      </div>
      <div style={{display:'flex',gap:14,font:'500 11px/1 var(--font)',color:'var(--faint)',marginBottom:14}}>{[['Team','team'],['Game','game'],['Mine','mine']].map(([l,k])=><span key={k} style={{display:'flex',alignItems:'center',gap:5}}><i style={{width:8,height:8,borderRadius:'50%',background:KCOL[k]}}/>{l}</span>)}</div>
      <div style={{borderTop:'1px solid var(--line)',paddingTop:12}}>
        <div style={{...apLbl,marginBottom:8}}>{longD(sel)}</div>
        {day.length===0&&<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)',marginBottom:10}}>No events. Add one below.</div>}
        {day.map(x=><div key={x.key} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 0',borderBottom:'1px solid var(--line)'}}>
          <i style={{width:8,height:8,borderRadius:'50%',background:KCOL[x.kind],flexShrink:0}}/>
          <div style={{flex:1,minWidth:0}}><div style={{font:'600 13px/1.2 var(--font)',color:'var(--ink)'}}>{x.title}</div><div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:2}}>{[x.time,x.sub].filter(Boolean).join(' · ')}</div></div>
          {x.kind==='mine'&&<button onClick={()=>FloStore.delEvent(ath.id,x.id)} style={{background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'#b91c1c'}}>Delete</button>}
        </div>)}
        <div style={{marginTop:12,display:'grid',gridTemplateColumns:'minmax(0,2fr) minmax(0,1fr)',gap:8}}>
          <input value={f.title} onChange={e=>setF({...f,title:e.target.value})} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="Add your own event (e.g. Physio, Extra film)" style={inp}/>
          <input value={f.time} onChange={e=>setF({...f,time:e.target.value})} placeholder="Time" style={inp}/>
          <input value={f.note} onChange={e=>setF({...f,note:e.target.value})} placeholder="Location or note (optional)" style={{...inp,gridColumn:'1 / -1'}}/>
        </div>
        <button onClick={add} style={{...apBtn,marginTop:10}}>Add to {longD(sel)}</button>
      </div>
    </div>
  </div>;
}
const tsFmt=t=>new Date(t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
function CoachThread({id}){
  useStore();const [t,setT]=useState('');const list=FloStore.msgs(id);
  const send=()=>{if(!t.trim())return;FloStore.addMsg(id,t.trim());setT('');};
  return <div style={{marginTop:14,paddingTop:12,borderTop:'1px solid var(--line)'}}>
    {list.length>0&&<div style={{display:'flex',flexDirection:'column',gap:8,marginBottom:10,maxHeight:200,overflowY:'auto'}}>{list.map((m,i)=><div key={i} style={{alignSelf:'flex-end',maxWidth:'88%',background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:'12px 12px 4px 12px',padding:'9px 12px'}}><div style={{font:'400 13px/1.45 var(--font)',color:'var(--ink)'}}>{m.text}</div><div style={{font:'400 10px/1 var(--font)',color:'var(--faint)',marginTop:5,textAlign:'right'}}>You · {tsFmt(m.ts)}</div></div>)}</div>}
    <div style={{display:'flex',gap:8}}>
      <input value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Leave a comment for Coach Jordan" style={{flex:1,minWidth:0,border:'1.5px solid var(--line)',borderRadius:10,padding:'10px 12px',font:'400 13px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/>
      <button onClick={send} style={{...apBtn,padding:'0 16px',opacity:t.trim()?1:.5}}>Send</button>
    </div>
  </div>;
}
const TEAM_GOALS=[['Win 8 of 12 regular-season games',5,8,'games'],['Team check-in rate above 90%',86,90,'%'],['Team average 7.5 h sleep',7.1,7.5,'h']];
const TEAM_WINS=[['5-game win streak','Jul 3'],['Full-team check-ins for a week','Jun 28'],['Best defensive game of the season','Jun 21'],['Zero missed practices in June','Jun 30']];
function TeamGoalsCard(){
  return <div className="card" style={{flex:1,display:'flex',flexDirection:'column'}}>
    <div className="card-hdr"><span className="card-title">Team Goals</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)',whiteSpace:'nowrap'}}>Season</span></div>
    {TEAM_GOALS.map(([l,v,t,u])=><div key={l} style={{marginBottom:11}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:8,font:'500 12px/1.3 var(--font)',marginBottom:5}}><span style={{color:'var(--ink)'}}>{l}</span><span style={{color:'var(--faint)',whiteSpace:'nowrap'}}>{v} / {t}{u==='games'?'':u}</span></div><Bar v={v} max={t}/>
    </div>)}
    <div style={{...apLbl,margin:'8px 0 8px',paddingTop:12,borderTop:'1px solid var(--line)'}}>Team Achievements</div>
    <div style={{display:'flex',flexDirection:'column',gap:8,flex:1,justifyContent:'space-between'}}>{TEAM_WINS.map(([l,d])=><div key={l} style={{display:'flex',alignItems:'center',gap:10}}>
      <span style={{width:22,height:22,borderRadius:'50%',background:'var(--t-50)',border:'1px solid var(--t-100)',color:'var(--t-500)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 11px/1 var(--font)',flex:'none'}}>✓</span>
      <span style={{flex:1,minWidth:0,font:'600 12.5px/1.3 var(--font)',color:'var(--ink)'}}>{l}</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)',whiteSpace:'nowrap'}}>{d}</span>
    </div>)}</div>
  </div>;
}
function AthleteTeam({ath,roster,sched}){
  useStore();const [calOpen,setCalOpen]=useState(false);
  const team=roster.concat(EXTRA),evs=allEvents(ath.id,sched);
  const col={Active:['#d1fae5','#065f46'],Recovery:['#fef3c7','#92400e'],Injured:['#fee2e2','#991b1b']};
  const week=evs.filter(x=>x.date>=WEEK[0]&&x.date<=WEEK[1]&&x.type!=='Recovery'),next=evs.find(x=>x.kind==='game'&&x.date>=TODAY_S);
  const act=team.filter(a=>a.status==='Active').length;
  const stat=(l,v,s)=><div className="card" style={{padding:'14px 16px'}}><div style={{font:'600 10px/1 var(--font)',color:'var(--t-500)',letterSpacing:'.8px',textTransform:'uppercase',marginBottom:8}}>{l}</div><div style={{font:'700 22px/1 var(--font)',color:'var(--ink)',marginBottom:5}}>{v}</div><div style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)'}}>{s}</div></div>;
  return <div style={{display:'flex',flexDirection:'column',gap:14,maxWidth:1320,width:'100%',margin:'0 auto'}}>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))',gap:12}}>
      {stat('Teammates',team.length,act+' active')}
      {stat('Events This Week',week.length,[...new Set(week.map(x=>x.type))].join(', '))}
      {next?stat('Next Game',longD(next.date),next.title.replace('Game · ','')+' · '+next.time):stat('Next Game','None','Nothing scheduled')}
    </div>
    <div className="two-col" style={{alignItems:'stretch'}}>
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
      <div className="card"><div className="card-hdr"><span className="card-title">Roster</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>{team.length} athletes</span></div>
        <div style={{maxHeight:170,overflowY:'auto'}}>{team.map((a,i)=><div key={a.id} style={{display:'flex',alignItems:'center',gap:10,padding:'9px 0',borderTop:i?'1px solid var(--line)':'none'}}>
          <div style={{width:30,height:30,borderRadius:'50%',background:a.id===ath.id?'var(--t-500)':'var(--t-100)',color:a.id===ath.id?'#fff':'var(--t-600)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 10px/1 var(--font)'}}>{a.init}</div>
          <div style={{flex:1}}><div style={{font:'600 13px/1 var(--font)',color:'var(--ink)'}}>{a.name}{a.id===ath.id?' (you)':''}</div><div style={{font:'400 11px/1 var(--font)',color:'var(--faint)',marginTop:3}}>{a.pos}</div></div>
          <Pill t={a.status} bg={col[a.status][0]} c={col[a.status][1]}/>
        </div>)}</div>
      </div>
      <TeamGoalsCard/>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <div className="card"><div className="card-hdr"><span className="card-title">Schedule</span><button onClick={()=>setCalOpen(true)} style={{...apLink,background:'var(--t-50)',border:'1.5px solid var(--t-300)',borderRadius:8,padding:'7px 12px',color:'var(--t-600)'}}>Open calendar</button></div>
          {evs.map((s,i)=><div key={s.key} style={{padding:'9px 0',borderTop:i?'1px solid var(--line)':'none'}}><div style={{display:'flex',justifyContent:'space-between',gap:8}}><span style={{font:'600 13px/1.2 var(--font)',color:'var(--ink)',display:'flex',alignItems:'center',gap:7}}><i style={{width:8,height:8,borderRadius:'50%',background:KCOL[s.kind],flexShrink:0}}/>{s.title}</span><span style={{font:'500 12px/1.2 var(--font)',color:'var(--faint)',whiteSpace:'nowrap'}}>{longD(s.date)}</span></div><div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:3,paddingLeft:15}}>{[s.time,s.sub].filter(Boolean).join(' · ')}</div></div>)}
        </div>
        <div className="card" style={{flex:1}}><div className="card-hdr"><span className="card-title">From your coach</span></div>
          <div style={{font:'italic 500 13px/1.6 var(--font)',color:'var(--ink)'}}>“Keep your check-ins coming. They help me adjust load before it becomes a problem.”</div>
          <div style={{font:'600 11px/1 var(--font)',color:'var(--t-500)',marginTop:8}}>Coach Jordan</div>
          <CoachThread id={ath.id}/>
        </div>
      </div>
    </div>
    {calOpen&&<CalendarModal ath={ath} sched={sched} onClose={()=>setCalOpen(false)}/>}
  </div>;
}

/* ── Coach: check-ins card, flags, athlete detail ── */
const STAT=[['Improving','#065f46','#d1fae5'],['On track','#1e40af','#dbeafe'],['Needs more practice','#92400e','#fef3c7']];
function CoachItems({id}){
  useStore();const list=FloStore.coach(id),[nw,setNw]=useState('');
  const upd=(iid,p)=>FloStore.setCoach(id,list.map(x=>x.id===iid?{...x,...p}:x));
  const add=()=>{const v=nw.trim();if(!v)return;FloStore.setCoach(id,[...list,{id:'c'+Date.now(),label:v,status:'',note:''}]);setNw('');};
  return <div className="card">
    <div className="card-hdr"><span className="card-title">Coach Check-in</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)',whiteSpace:'nowrap'}}>Logged by coach</span></div>
    {list.map((x,i)=><div key={x.id} style={{padding:'8px 0',borderTop:i?'1px solid var(--line)':'none'}}>
      <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',gap:8,marginBottom:6}}><span style={{flex:1,minWidth:0}}><span style={{display:'block',font:'600 12.5px/1.3 var(--font)',color:'var(--ink)'}}>{x.label}</span>{x.sub&&<span style={{display:'block',font:'400 11px/1.3 var(--font)',color:'var(--faint)',marginTop:2}}>{x.sub}</span>}</span><button onClick={()=>FloStore.setCoach(id,list.filter(y=>y.id!==x.id))} title="Remove" style={{background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 14px/1 var(--font)',padding:0}}>×</button></div>
      <div style={{display:'flex',flexWrap:'wrap',gap:5}}>{STAT.map(([l,c,bg])=>{const on=x.status===l;return <button key={l} onClick={()=>upd(x.id,{status:on?'':l})} style={{font:'600 10.5px/1 var(--font)',padding:'6px 10px',borderRadius:999,cursor:'pointer',whiteSpace:'nowrap',border:'1.5px solid '+(on?c:'var(--line)'),background:on?bg:'var(--surface)',color:on?c:'var(--faint)'}}>{l}</button>;})}</div>
      <input value={x.note} onChange={e=>upd(x.id,{note:e.target.value})} placeholder="What did you observe?" style={{width:'100%',marginTop:5,border:'1px solid var(--line)',borderRadius:8,padding:'5px 9px',font:'400 11.5px/1.2 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',boxSizing:'border-box'}}/>
    </div>)}
    <div style={{display:'flex',gap:6,marginTop:6}}><input value={nw} onChange={e=>setNw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="Add an area to track" style={{flex:1,minWidth:0,border:'1.5px solid var(--line)',borderRadius:8,padding:'7px 10px',font:'400 12px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none'}}/><button onClick={add} style={{...apBtn,padding:'0 12px',font:'600 12px/1 var(--font)',opacity:nw.trim()?1:.5}}>Add</button></div>
  </div>;
}
function AthleteSnapshot({a}){
  useStore();const es=FloStore.entries(a.id),t=FloStore.today(a.id),l=t||es[es.length-1],n=FloStore.nut(a.id);
  const days=es.slice(-7).length;
  return <div className="card">
    <div className="card-hdr"><span className="card-title">Athlete Snapshot</span>{l&&<span style={{font:'400 11px/1 var(--font)',color:'var(--faint)',whiteSpace:'nowrap'}}>{t?'Checked in today':'Last entry '+fmtD(l.date)}</span>}</div>
    {l?<>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8,marginBottom:10}}>{[['Sleep',l.sleep+'h'],['Soreness',l.sore+'/5'],['Mood',l.mood+'/5'],['Energy',l.energy+'/5'],['Fueling',l.fuel+'/5'],['Training',l.trained?'Trained':'Rest']].map(([k,v])=><div key={k} style={{background:'var(--t-50)',borderRadius:10,padding:'8px 10px'}}><div style={{font:'600 9px/1 var(--font)',color:'var(--t-500)',textTransform:'uppercase',letterSpacing:'.6px',marginBottom:5}}>{k}</div><div style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>{v}</div></div>)}</div>
      {l.note&&<div style={{font:'italic 500 12.5px/1.45 var(--font)',color:'var(--ink)',marginBottom:10}}>“{l.note}”</div>}
      <div style={{borderTop:'1px solid var(--line)',paddingTop:9,marginBottom:9}}><div style={{...apLbl,marginBottom:6}}>Check-in streak</div><div style={{display:'flex',gap:6}}>{[6,5,4,3,2,1,0].map(k=>{const d=offDay(k),on=es.some(x=>x.date===d),wd=new Date(d+'T12:00:00').toLocaleDateString('en-US',{weekday:'short'}).slice(0,2);return <div key={d} style={{flex:1,textAlign:'center'}}><div style={{height:22,borderRadius:6,background:on?'var(--t-400)':'var(--line)'}}/><div style={{font:'400 9.5px/1 var(--font)',color:'var(--faint)',marginTop:4}}>{wd}</div></div>;})}</div></div>
      <div style={{display:'flex',flexWrap:'wrap',gap:'8px 14px',font:'500 11.5px/1.4 var(--font)',color:'var(--faint)',borderTop:'1px solid var(--line)',paddingTop:9}}>{['Carbs '+n.carbs+' / '+NGOAL.carbs+' g','Protein '+n.protein+' / '+NGOAL.protein+' g','Hydration '+n.water+' / '+NGOAL.water,days+' of 7 days checked in'].map(t=><span key={t} style={{whiteSpace:'nowrap'}}>{t}</span>)}</div>
    </>:<div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>No entries from this athlete yet.</div>}
  </div>;
}
const ENDU_TYPES=['Endurance','Tempo','Threshold','Intervals','Recovery','Race'];
const ENDU_TESTS=[['FTP (20-min test)','W','n',1],['Lactate threshold HR','bpm','n',1],['Max heart rate','bpm','n',1],['VO2 max (estimate)','ml/kg/min','n',1],['5K time trial','mm:ss','t',-1],['10K time trial','mm:ss','t',-1],['20K time trial','mm:ss','t',-1]];
const toSec=v=>{const p=String(v).split(':').map(Number);return p.length===2?p[0]*60+p[1]:+v;};
const dayDiff=d=>Math.round((new Date(offDay(0)+'T12:00:00')-new Date(d+'T12:00:00'))/864e5);
const sLoad=s=>Math.round((s.dur||0)*(s.rpe||0));
function EnduranceLog({a}){
  useStore();const en=FloStore.endurance(a.id),[tab,setTab]=useState('session'),[f,setF]=useState({type:'Endurance',set:'Outdoor',z:['','','','',''],pz:['','','','','','','']}),[gn,setGn]=useState(''),[sv,setSv]=useState(''),[tf,setTf]=useState({t:ENDU_TESTS[0][0],v:''});
  const gear=en.gear||(a.id===11?enduSeed(11).gear:[]),ss=en.sessions.slice().sort((x,y)=>y.date.localeCompare(x.date));
  const ftpT=en.tests.filter(x=>x.t==='FTP (20-min test)').sort((x,y)=>y.d.localeCompare(x.d))[0],ftp=ftpT?+ftpT.v:0,kg=parseFloat(a.weight)/2.2046||0;
  const tss=s=>ftp&&s.np&&s.dur?Math.round(s.dur/60*Math.pow(s.np/ftp,2)*100):0;
  const flash=m=>{setSv(m);setTimeout(()=>setSv(''),2500);};
  const setG=(id,p)=>FloStore.setEndurance(a.id,{...en,gear:gear.map(g=>g.id===id?{...g,...p}:g)});
  const win=(from,to)=>ss.filter(s=>{const d=dayDiff(s.date);return d>=from&&d<=to;});
  const sum=(l,k)=>l.reduce((t,s)=>t+(+s[k]||0),0),ld=l=>l.reduce((t,s)=>t+sLoad(s),0);
  const w0=win(0,6),w1=win(7,13),w2=win(14,20),w3=win(21,27),acute=ld(w0),chronic=(ld(w0)+ld(w1)+ld(w2)+ld(w3))/4,acwr=chronic?acute/chronic:0;
  const st=!chronic?['No data','#64748b','#f1f5f9']:acwr<.8?['Under-loading','#1e40af','#dbeafe']:acwr<=1.3?['Optimal','#065f46','#d1fae5']:['Load spike','#92400e','#fef3c7'];
  const hrs=sum(w0,'dur')/60,hrs1=sum(w1,'dur')/60,chg=hrs1?Math.round((hrs-hrs1)/hrs1*100):0;
  const setS=(k,v)=>setF(o=>({...o,[k]:v})),setZ=(i,v)=>setF(o=>({...o,z:o.z.map((x,j)=>j===i?v:x)})),setPZ=(i,v)=>setF(o=>({...o,pz:o.pz.map((x,j)=>j===i?v:x)}));
  const saveS=()=>{if(!f.dur)return;FloStore.setEndurance(a.id,{...en,sessions:[...en.sessions,{id:'s'+Date.now(),date:offDay(0),type:f.type,dur:+f.dur,dist:+f.dist||0,ap:+f.ap||0,np:+f.np||0,cad:+f.cad||0,rpe:+f.rpe||0,z:f.z.map(x=>+x||0),pz:f.pz.map(x=>+x||0),set:f.set,elev:+f.elev||0,carb:+f.carb||0,fluid:+f.fluid||0}]});setF({type:f.type,set:f.set,z:['','','','',''],pz:['','','','','','','']});flash('Session saved');};
  const td=ENDU_TESTS.find(x=>x[0]===tf.t),okT=td&&(td[2]==='t'?/^\d{1,2}:[0-5]\d$/.test(tf.v):tf.v!==''&&!isNaN(+tf.v));
  const saveT=()=>{if(!okT)return;FloStore.setEndurance(a.id,{...en,tests:[...en.tests,{id:'t'+Date.now(),t:tf.t,v:tf.v,d:offDay(0)}]});setTf({...tf,v:''});flash('Test logged');};
  const inp={width:'100%',border:'1.5px solid var(--line)',borderRadius:8,padding:'7px 9px',font:'400 12.5px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',outline:'none',boxSizing:'border-box'};
  const F=(l,k,u,mx)=><label key={k} style={{display:'block'}}><span style={{display:'block',font:'600 11px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>{l} <span style={{fontWeight:400,color:'var(--faint)'}}>{u}</span></span><input type="number" min="0" max={mx} value={f[k]||''} onChange={e=>setS(k,e.target.value)} style={inp}/></label>;
  const seg=(k,l)=><button key={k} onClick={()=>setTab(k)} style={{font:'600 12px/1 var(--font)',padding:'8px 14px',border:'none',cursor:'pointer',whiteSpace:'nowrap',background:tab===k?'var(--t-500)':'var(--surface)',color:tab===k?'#fff':'var(--faint)'}}>{l}</button>;
  const latest=ENDU_TESTS.map(([n,u,ty,dir])=>{const l=en.tests.filter(x=>x.t===n).sort((x,y)=>y.d.localeCompare(x.d));return l.length?{n,u,ty,dir,cur:l[0],prev:l[1]}:null;}).filter(Boolean);
  const ins=(()=>{const L=[],r14=win(0,13),zs=r14.reduce((t,s)=>t.map((v,i)=>v+(s.z?s.z[i]||0:0)),[0,0,0,0,0]),zt=zs.reduce((x,y)=>x+y,0),hard=win(0,6).filter(s=>['Threshold','Intervals','Race'].includes(s.type)).length;
    if(chronic){if(acwr>1.3)L.push(['Watch','#92400e','#fef3c7','Training load is spiking','This week is '+Math.round((acwr-1)*100)+'% above the 4-week average. Add an easier day or a recovery ride before the next hard session.']);else if(acwr<.8)L.push(['Tip','#1e40af','#dbeafe','Load is below the usual range','This week is '+Math.round((1-acwr)*100)+'% under the 4-week average. If recovery looks good, there is room to add volume.']);else L.push(['Good','#065f46','#d1fae5','Load is in the optimal range','The load ratio is '+acwr.toFixed(2)+'. Keep the current build.']);}
    if(zt>0){const hi=Math.round((zs[3]+zs[4])/zt*100),lo=Math.round((zs[0]+zs[1])/zt*100);if(hi>25)L.push(['Watch','#92400e','#fef3c7',hi+'% of time is in Z4 to Z5','Most endurance plans keep hard work near 20% and the rest in Z1 to Z2. Currently '+lo+'% is easy.']);else if(lo<70)L.push(['Tip','#1e40af','#dbeafe','Easy time is '+lo+'%','Adding more Z1 to Z2 volume builds the aerobic base. Aim for about 80%.']);else L.push(['Good','#065f46','#d1fae5','Intensity mix looks balanced',lo+'% easy and '+hi+'% hard over the last 14 days.']);}
    if(hard>=3)L.push(['Watch','#92400e','#fef3c7',hard+' hard sessions in 7 days','Space threshold, interval and race efforts with at least one easy day between them.']);
    if(ftpT){const days=dayDiff(ftpT.d),ps=en.tests.filter(x=>x.t===ftpT.t).sort((x,y)=>y.d.localeCompare(x.d))[1];if(ps&&+ftpT.v>+ps.v)L.push(['Good','#065f46','#d1fae5','FTP is up '+(+ftpT.v-+ps.v)+' W','Now '+ftpT.v+' W'+(kg?' ('+(ftpT.v/kg).toFixed(2)+' W/kg)':'')+'. Update training zones to the new value.']);if(days>42)L.push(['Tip','#1e40af','#dbeafe','FTP test is '+Math.round(days/7)+' weeks old','Retest every 6 to 8 weeks so power zones and TSS stay accurate.']);}
    else L.push(['Tip','#1e40af','#dbeafe','No FTP on file','Log an FTP test to get TSS and W/kg.']);
    const longR=win(0,13).filter(s=>s.dur>=90);if(longR.length&&longR.some(s=>!s.carb||s.carb<60))L.push(['Tip','#1e40af','#dbeafe','Fueling on long rides','Rides of 90 min or more usually need 60 to 90 g of carbs per hour. '+longR.filter(s=>!s.carb||s.carb<60).length+' of '+longR.length+' long rides are under 60 g/h or not logged.']);
    const ce=FloStore.entries(a.id).slice(-3);if(ce.length){const sl=ce.reduce((t,e)=>t+e.sleep,0)/ce.length,so=ce.reduce((t,e)=>t+e.sore,0)/ce.length;if(sl<7||so>=4)L.push(['Watch','#92400e','#fef3c7','Recovery signals from check-ins','Last '+ce.length+' check-ins: sleep '+sl.toFixed(1)+' h, soreness '+so.toFixed(1)+' of 5. Keep sessions easy until these improve.']);}
    if(win(0,6).length<3&&ss.length)L.push(['Tip','#1e40af','#dbeafe','Only '+win(0,6).length+' sessions this week','Consistency drives endurance gains. Plan the next 2 sessions.']);
    const sh=gear.find(g=>/shoe/i.test(g.name)&&g.miles>=500);if(sh)L.push(['Tip','#1e40af','#dbeafe',sh.name+' at '+sh.miles+' mi','Check wear and cleats. Most shoes last 500 to 1,000 mi.']);
    return L;})();
  const grp=t=>/ mi$/.test(t)?'gear':/FTP/.test(t)?'tests':/load|spik|Recovery signals/i.test(t)?'week':'session';
  const IC=(x,i)=><div key={i} style={{display:'flex',gap:10,alignItems:'flex-start',background:'var(--t-50)',borderRadius:10,padding:'10px 12px'}}><span style={{flex:'none',marginTop:1}}><Pill t={x[0]} c={x[1]} bg={x[2]}/></span><div><div style={{font:'700 12.5px/1.3 var(--font)',color:'var(--ink)'}}>{x[3]}</div><div style={{font:'400 12px/1.45 var(--font)',color:'var(--faint)',marginTop:2}}>{x[4]}</div></div></div>;
  const IL=g=>{const l=ins.filter(x=>grp(x[3])===g);return l.length&&ss.length?<div style={{marginTop:16,paddingTop:14,borderTop:'1px solid var(--line)'}}><div style={{...apLbl,marginBottom:8}}>Insights</div><div style={{display:'flex',flexDirection:'column',gap:8}}>{l.map(IC)}</div></div>:null;};
  return <div className="card" style={{marginTop:12}}>
    <div className="card-hdr" style={{flexWrap:'wrap',gap:8,marginBottom:10}}><span className="card-title">Endurance Log</span><div style={{display:'flex',alignItems:'center',gap:8,flexWrap:'wrap'}}>{sv&&<span style={{font:'600 11.5px/1 var(--font)',color:'#059669'}}>{sv}</span>}<button onClick={()=>setTab('insights')} style={{background:'var(--surface)',border:'1.5px solid var(--t-500)',borderRadius:10,padding:'9px 14px',font:'600 12.5px/1 var(--font)',color:'var(--t-600)',cursor:'pointer',whiteSpace:'nowrap'}}>Get insights</button><button onClick={tab==='session'?saveS:tab==='tests'?saveT:()=>setTab('session')} disabled={(tab==='session'&&!f.dur)||(tab==='tests'&&!okT)} style={{...apBtn,padding:'9px 16px',fontSize:12.5,opacity:((tab==='session'&&!f.dur)||(tab==='tests'&&!okT))?.5:1}}>{tab==='session'?'Save session':tab==='tests'?'Log test':'Add a session'}</button></div></div>
    <div style={{display:'flex',border:'1px solid var(--line)',borderRadius:8,overflow:'hidden',marginBottom:14,width:'fit-content',maxWidth:'100%',flexWrap:'wrap'}}>{seg('session','Session log')}{seg('tests','Fitness tests')}{seg('week','Weekly load')}{seg('insights','Insights')}{seg('gear','Equipment')}</div>
    {tab==='session'&&<div>
      <div style={{...apLbl,marginBottom:6}}>Session type</div>
      <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:10}}>{ENDU_TYPES.map(x=><button key={x} onClick={()=>setS('type',x)} style={{font:'600 11.5px/1 var(--font)',padding:'7px 12px',borderRadius:99,cursor:'pointer',border:'1.5px solid '+(f.type===x?'var(--t-500)':'var(--line)'),background:f.type===x?'var(--t-500)':'var(--surface)',color:f.type===x?'#fff':'var(--ink)'}}>{x}</button>)}</div>
      <div style={{...apLbl,marginBottom:6}}>Setting</div>
      <div style={{display:'flex',gap:6,marginBottom:10}}>{['Outdoor','Indoor'].map(x=><button key={x} onClick={()=>setS('set',x)} style={{font:'600 11.5px/1 var(--font)',padding:'7px 12px',borderRadius:99,cursor:'pointer',border:'1.5px solid '+(f.set===x?'var(--t-500)':'var(--line)'),background:f.set===x?'var(--t-500)':'var(--surface)',color:f.set===x?'#fff':'var(--ink)'}}>{x}</button>)}</div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:'8px 10px',marginBottom:10}}>{[['Duration','dur','min',600],['Distance','dist','mi',300],['Avg power','ap','W',800],['Norm. power','np','W',900],['Avg cadence','cad','rpm',200],['RPE','rpe','1 to 10',10],['Elevation gain','elev','ft',30000],['Carbs per hour','carb','g',200],['Fluid per hour','fluid','oz',100]].map(x=>F(...x))}</div>
      <div style={{...apLbl,marginBottom:6}}>Time in power zones <span style={{fontWeight:400,textTransform:'none',letterSpacing:0}}>(min)</span></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:6,marginBottom:10}}>{['Z1','Z2','Z3','Z4','Z5','Z6','Z7'].map((z,i)=><label key={z}><span style={{display:'block',font:'600 11px/1 var(--font)',color:'var(--ink)',marginBottom:4}}>{z}</span><input type="number" min="0" value={f.pz[i]} onChange={e=>setPZ(i,e.target.value)} style={{...inp,padding:'7px 5px'}}/></label>)}</div>
      <div style={{...apLbl,marginBottom:6}}>Time in heart-rate zones <span style={{fontWeight:400,textTransform:'none',letterSpacing:0}}>(min)</span></div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(5,minmax(0,1fr))',gap:8,marginBottom:12}}>{['Z1','Z2','Z3','Z4','Z5'].map((z,i)=><label key={z}><span style={{display:'block',font:'600 11px/1 var(--font)',color:'var(--ink)',marginBottom:4}}>{z}</span><input type="number" min="0" value={f.z[i]} onChange={e=>setZ(i,e.target.value)} style={inp}/></label>)}</div>
      <button onClick={saveS} disabled={!f.dur} style={{...apBtn,opacity:f.dur?1:.5,cursor:f.dur?'pointer':'default'}}>Save session</button>
      <div style={{...apLbl,margin:'16px 0 6px'}}>Recent sessions</div>
      {ss.slice(0,5).map((s,i)=><div key={s.id} style={{display:'grid',gridTemplateColumns:'62px 1fr auto',gap:8,padding:'7px 0',borderTop:i?'1px solid var(--line)':'none',font:'500 12px/1.3 var(--font)',alignItems:'center'}}><span style={{color:'var(--faint)'}}>{fmtD(s.date)}</span><span style={{color:'var(--ink)'}}><b>{s.type}</b>{s.set?' · '+s.set:''} · {s.dur} min{s.dist?' · '+s.dist+' mi':''}{s.np?' · '+s.np+' W NP':''}{s.cad?' · '+s.cad+' rpm':''}{s.elev?' · '+s.elev+' ft':''}{s.carb?' · '+s.carb+' g/h carbs':''}</span><span style={{color:'var(--t-600)',fontWeight:700,whiteSpace:'nowrap'}}>{tss(s)?'TSS '+tss(s)+' · ':''}Load {sLoad(s)}</span></div>)}
      {!ss.length&&<div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>No sessions logged yet.</div>}
      {IL('session')}
    </div>}
    {tab==='tests'&&<div>
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.4fr) minmax(0,1fr) auto',gap:8,alignItems:'end',marginBottom:14}}>
        <label><span style={{display:'block',font:'600 11px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>Test</span><select value={tf.t} onChange={e=>setTf({t:e.target.value,v:''})} style={inp}>{ENDU_TESTS.map(x=><option key={x[0]}>{x[0]}</option>)}</select></label>
        <label><span style={{display:'block',font:'600 11px/1.2 var(--font)',color:'var(--ink)',marginBottom:4}}>Result <span style={{fontWeight:400,color:'var(--faint)'}}>{td&&td[1]}</span></span><input value={tf.v} onChange={e=>setTf({...tf,v:td&&td[2]==='t'?e.target.value.replace(/[^0-9:]/g,'').slice(0,5):e.target.value})} placeholder={td&&td[2]==='t'?'20:30':'--'} style={inp}/></label>
        <button onClick={saveT} disabled={!okT} style={{...apBtn,opacity:okT?1:.5,cursor:okT?'pointer':'default'}}>Log test</button>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(190px,1fr))',gap:8}}>{latest.map(x=>{const d=x.prev?(x.ty==='t'?toSec(x.cur.v)-toSec(x.prev.v):+x.cur.v-+x.prev.v):null,good=d!=null&&d*x.dir>0;return <div key={x.n} style={{background:'var(--t-50)',borderRadius:10,padding:'10px 12px'}}><div style={{font:'600 11px/1.2 var(--font)',color:'var(--faint)'}}>{x.n}</div><div style={{font:'700 20px/1.2 var(--font)',color:'var(--ink)',marginTop:4}}>{x.cur.v} <span style={{font:'500 11px/1 var(--font)',color:'var(--faint)'}}>{x.u}</span></div>{x.n==='FTP (20-min test)'&&kg>0&&<div style={{font:'600 11px/1.3 var(--font)',color:'var(--t-600)',marginTop:3}}>{(+x.cur.v/kg).toFixed(2)} W/kg</div>}<div style={{font:'500 11px/1.3 var(--font)',color:d==null?'var(--faint)':good?'#059669':'#b45309',marginTop:3}}>{d==null?'First result':(good?'Improved ':'Down ')+Math.abs(x.ty==='t'?Math.round(d):+d.toFixed(1))+(x.ty==='t'?' sec':' '+x.u)+' since '+fmtD(x.prev.d)}</div></div>;})}</div>
      {!latest.length&&<div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>No tests logged yet.</div>}
      {IL('tests')}
    </div>}
    {tab==='week'&&<div>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))',gap:8,marginBottom:14}}>{[['Hours this week',hrs.toFixed(1)+' h'],['Distance',Math.round(sum(w0,'dist'))+' mi'],['Load',String(acute)],['TSS',ftp?String(w0.reduce((t,s)=>t+tss(s),0)):'--'],['vs last week',(chg>0?'+':'')+chg+'%']].map(([k,v])=><div key={k} style={{background:'var(--t-50)',borderRadius:10,padding:'10px 12px'}}><div style={{font:'600 11px/1.2 var(--font)',color:'var(--faint)'}}>{k}</div><div style={{font:'700 20px/1.2 var(--font)',color:'var(--ink)',marginTop:4}}>{v}</div></div>)}</div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:6}}><span style={apLbl}>Acute : chronic load</span><span style={{display:'flex',alignItems:'center',gap:8}}><b style={{font:'700 15px/1 var(--font)',color:'var(--ink)'}}>{chronic?acwr.toFixed(2):'--'}</b><Pill t={st[0]} c={st[1]} bg={st[2]}/></span></div>
      <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginBottom:12}}>This week's load divided by the 4-week average. 0.8 to 1.3 is the usual safe range. Load is duration × RPE.</div>
      <div style={{...apLbl,marginBottom:8}}>Weekly load, last 4 weeks</div>
      {[['This week',w0],['1 week ago',w1],['2 weeks ago',w2],['3 weeks ago',w3]].map(([l,w])=><div key={l} style={{display:'grid',gridTemplateColumns:'86px 1fr 46px',gap:10,alignItems:'center',marginBottom:7,font:'500 11.5px/1 var(--font)',color:'var(--faint)'}}><span>{l}</span><Bar v={ld(w)} max={Math.max(1,...[w0,w1,w2,w3].map(ld))}/><b style={{color:'var(--ink)',textAlign:'right'}}>{ld(w)}</b></div>)}
      {IL('week')}
    </div>}
    {tab==='insights'&&<div>
      <div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',marginBottom:12}}>Based on the last 14 days of sessions, tests, equipment and {a.name.split(' ')[0]}'s daily check-ins. Each group matches a tab above.</div>
      {!ss.length?<div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>Log a few sessions to get insights.</div>:[['session','Session log'],['tests','Fitness tests'],['week','Weekly load'],['gear','Equipment']].map(([g,l])=>{const items=ins.filter(x=>grp(x[3])===g);return items.length?<div key={g} style={{marginBottom:14}}><div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}><span style={apLbl}>{l}</span><button onClick={()=>setTab(g)} style={{background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-500)'}}>Open {l.toLowerCase()}</button></div><div style={{display:'flex',flexDirection:'column',gap:8}}>{items.map(IC)}</div></div>:null;})}
    </div>}
    {tab==='gear'&&<div>
      <div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',marginBottom:10}}>Mileage and setup notes for bikes and shoes. Update after a fit change or a tire-pressure change.</div>
      {gear.map((g,i)=><div key={g.id} style={{padding:'10px 0',borderTop:i?'1px solid var(--line)':'none'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginBottom:6}}><span style={{font:'700 13px/1.2 var(--font)',color:'var(--ink)'}}>{g.name}</span><span style={{display:'flex',alignItems:'center',gap:8}}><b style={{font:'700 15px/1 var(--font)',color:'var(--t-600)'}}>{g.miles.toLocaleString()} mi</b><input type="number" min="0" placeholder="+ mi" onKeyDown={e=>{if(e.key==='Enter'&&+e.target.value>0){setG(g.id,{miles:g.miles+ +e.target.value});e.target.value='';}}} style={{...inp,width:74,padding:'6px 8px'}}/></span></div>
        <input value={g.note||''} onChange={e=>setG(g.id,{note:e.target.value})} placeholder="Fit change, tire pressure, wear" style={inp}/>
      </div>)}
      <div style={{display:'flex',gap:6,marginTop:8}}><input value={gn} onChange={e=>setGn(e.target.value)} placeholder="Add a bike or shoes" style={{...inp,flex:1}}/><button onClick={()=>{const v=gn.trim();if(!v)return;FloStore.setEndurance(a.id,{...en,gear:[...gear,{id:'g'+Date.now(),name:v,miles:0,note:''}]});setGn('');}} style={{...apBtn,padding:'0 16px'}}>Add</button></div>
      <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginTop:6}}>Type a number in "+ mi" and press Enter to add miles.</div>
      {IL('gear')}
    </div>}
  </div>;
}
function AthleteDetail({a,onClose}){
  useStore();const fl=flagsFor(a.id),msgs=FloStore.msgs(a.id);
  return <div style={{position:'fixed',inset:0,zIndex:900,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}} onClick={onClose}>
    <div onClick={e=>e.stopPropagation()} style={{background:'var(--bg)',borderRadius:16,width:'min(860px,100%)',maxHeight:'90vh',overflowY:'auto',padding:20,boxShadow:'0 20px 50px rgba(0,0,0,.25)',border:'1px solid var(--t-300)'}}>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
        <div style={{width:40,height:40,borderRadius:'50%',background:'var(--t-500)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',font:'700 13px/1 var(--font)'}}>{a.init}</div>
        <div style={{flex:1}}><div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)'}}>{a.name}</div><div style={{font:'400 12px/1 var(--font)',color:'var(--faint)',marginTop:3}}>{a.pos} · {a.sport}</div></div>
        <button onClick={onClose} style={{background:'none',border:'none',font:'600 18px/1 var(--font)',color:'var(--faint)',cursor:'pointer'}}>✕</button>
      </div>
      {fl.length>0&&<div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:12}}>{fl.map(f=><Pill key={f} t={f} c="#92400e" bg="#fef3c7"/>)}</div>}
      <div className="ap-split" style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:12,alignItems:'stretch'}}>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <AthleteSnapshot a={a}/>
          <div style={{flex:1,display:'flex',flexDirection:'column'}}><PeakCard id={a.id} title="Peak Pattern"/></div>
        </div>
        <div style={{display:'flex',flexDirection:'column',gap:12}}>
          <CoachItems id={a.id}/>
          <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gridAutoRows:'1fr',gap:12,flex:1}}>{TRENDS.map(([l,k,mn,mx,f,c,inv])=><Trend key={k} h={40} label={l} min={mn} max={mx} fmt={f} invert={inv} data={FloStore.entries(a.id).slice(-14).map(en=>({date:en.date,v:en[k]}))}/>)}</div>
        </div>
      </div>
      {a.sport==='Endurance'&&<EnduranceLog a={a}/>}
      {msgs.length>0&&<div className="card" style={{padding:'12px 14px',marginTop:12}}><div style={{...apLbl,marginBottom:8}}>Comments from {a.name.split(' ')[0]}</div>{msgs.slice().reverse().map((m,i)=><div key={i} style={{padding:'8px 0',borderTop:i?'1px solid var(--line)':'none'}}><div style={{font:'400 13px/1.45 var(--font)',color:'var(--ink)'}}>{m.text}</div><div style={{font:'400 10px/1 var(--font)',color:'var(--faint)',marginTop:4}}>{tsFmt(m.ts)}</div></div>)}</div>}
    </div>
  </div>;
}
function enduStats(a){
  const en=FloStore.endurance(a.id),ss=en.sessions,win=(f,t)=>ss.filter(s=>{const d=dayDiff(s.date);return d>=f&&d<=t;}),ld=l=>l.reduce((t,s)=>t+sLoad(s),0);
  const w=[win(0,6),win(7,13),win(14,20),win(21,27)],acute=ld(w[0]),chronic=w.reduce((t,l)=>t+ld(l),0)/4,acwr=chronic?acute/chronic:0;
  const ftpT=en.tests.filter(x=>x.t==='FTP (20-min test)').sort((x,y)=>y.d.localeCompare(x.d))[0],ftp=ftpT?+ftpT.v:0,kg=parseFloat(a.weight)/2.2046||0;
  const z=win(0,13).reduce((t,s)=>t.map((v,i)=>v+(s.z?s.z[i]||0:0)),[0,0,0,0,0]);
  return {hrs:w[0].reduce((t,s)=>t+s.dur,0)/60,dist:w[0].reduce((t,s)=>t+(+s.dist||0),0),acute,chronic,acwr,loads:w.map(ld),ftp,wkg:ftp&&kg?ftp/kg:0,z,n:w[0].length};
}
const acwrTag=(x,c)=>!c?['No data','#64748b','#f1f5f9']:x<.8?['Under-loading','#1e40af','#dbeafe']:x<=1.3?['Optimal','#065f46','#d1fae5']:['Load spike','#92400e','#fef3c7'];
function EnduranceKpis({athletes}){
  useStore();const S=athletes.map(enduStats),n=S.length||1,sm=k=>S.reduce((t,s)=>t+s[k],0),withF=S.filter(s=>s.ftp),av=k=>withF.length?withF.reduce((t,s)=>t+s[k],0)/withF.length:0,ra=S.filter(s=>s.chronic),rat=ra.length?ra.reduce((t,s)=>t+s.acwr,0)/ra.length:0;
  return <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:8,marginTop:14,paddingTop:12,borderTop:'1px solid var(--line)'}}>
    {[['Avg FTP',av('ftp')?Math.round(av('ftp'))+' W':'--'],['Avg W/kg',av('wkg')?av('wkg').toFixed(2):'--'],['Weekly hours',sm('hrs').toFixed(1)+' h'],['Weekly distance',Math.round(sm('dist'))+' mi'],['Team load',String(sm('acute'))],['Load ratio',rat?rat.toFixed(2):'--']].map(([k,v])=><div key={k} style={{minWidth:0}}><div style={{font:'400 9.5px/1.2 var(--font)',color:'var(--faint)',marginBottom:3}}>{k}</div><div style={{font:'700 14px/1 var(--font)',color:'var(--ink)'}}>{v}</div></div>)}
  </div>;
}
function EnduranceNextEvent({onNav}){
  return <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'16px 18px'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><span style={apLbl}>Next Event</span><button onClick={()=>onNav('ath-calendar')} style={{background:'none',border:'none',cursor:'pointer',font:'600 11px/1 var(--font)',color:'var(--t-500)'}}>Open calendar</button></div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,alignItems:'start'}}>
      <div><div style={{font:'700 20px/1.1 var(--font)',color:'var(--ink)',marginBottom:8}}>20K Time Trial</div>
        <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{['Jul 18, 2026 · in 9 days','7:30 AM','Lakeshore Loop'].map(t=><span key={t} style={{font:'500 11.5px/1 var(--font)',color:'var(--ink)',background:'var(--bg)',border:'1px solid var(--line)',borderRadius:99,padding:'6px 10px'}}>{t}</span>)}</div>
        <div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)',marginTop:10}}><b style={{color:'var(--ink)',fontWeight:600}}>Objective:</b> Hold race-pace power for the full 20 km. Taper volume 5 days out.</div></div>
      <div style={{display:'flex',flexDirection:'column',gap:6}}>{[['Pacing plan','Set','#059669'],['Fueling plan','Pending','#b45309'],['Equipment check','Pending','#b45309']].map(([k,v,c])=><div key={k} style={{display:'flex',alignItems:'center',justifyContent:'space-between',background:'var(--bg)',borderRadius:9,padding:'8px 11px'}}><span style={{font:'500 12px/1 var(--font)',color:'var(--ink)'}}>{k}</span><span style={{font:'600 11px/1 var(--font)',color:c}}>{v}</span></div>)}</div>
    </div>
  </div>;
}
function EnduranceLoadCard({athletes}){
  useStore();const S=athletes.map(a=>({a,s:enduStats(a)})),tot=[0,1,2,3].map(i=>S.reduce((t,x)=>t+x.s.loads[i],0)),mx=Math.max(1,...tot),z=S.reduce((t,x)=>t.map((v,i)=>v+x.s.z[i]),[0,0,0,0,0]),zt=z.reduce((p,q)=>p+q,0),pc=v=>zt?Math.round(v/zt*100):0,lo=pc(z[0]+z[1]),mi=pc(z[2]),hi=pc(z[3]+z[4]);
  return <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'16px 18px'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><span style={apLbl}>Training Load and Performance</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>Last 7 days</span></div>
    <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.5fr) 62px 54px 56px 96px',gap:'0 8px',font:'700 9.5px/1 var(--font)',color:'var(--faint)',letterSpacing:'.5px',textTransform:'uppercase',paddingBottom:8,borderBottom:'1px solid var(--line)'}}><span>Athlete</span><span>Hours</span><span>Dist.</span><span>Load</span><span>Status</span></div>
    {S.map(({a,s},i)=>{const t=acwrTag(s.acwr,s.chronic);return <div key={a.id} style={{display:'grid',gridTemplateColumns:'minmax(0,1.5fr) 62px 54px 56px 96px',gap:'0 8px',alignItems:'center',padding:'9px 0',borderBottom:i<S.length-1?'1px solid var(--line)':'none',font:'500 12px/1.3 var(--font)',color:'var(--ink)'}}>
      <span style={{minWidth:0}}><b style={{display:'block'}}>{a.name}</b><span style={{font:'400 10.5px/1.3 var(--font)',color:'var(--faint)'}}>{s.ftp?'FTP '+s.ftp+' W'+(s.wkg?' · '+s.wkg.toFixed(2)+' W/kg':''):'No FTP logged'}</span></span>
      <span>{s.hrs.toFixed(1)} h</span><span>{Math.round(s.dist)} mi</span><span style={{fontWeight:700}}>{s.acute}</span><span><Pill t={t[0]} c={t[1]} bg={t[2]}/></span></div>;})}
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:18,marginTop:16,paddingTop:14,borderTop:'1px solid var(--line)'}}>
      <div><div style={{...apLbl,marginBottom:8}}>Intensity mix, 14 days</div>{zt?<><div style={{display:'flex',height:12,borderRadius:99,overflow:'hidden',background:'var(--line)'}}><div style={{width:lo+'%',background:'var(--t-400)'}}/><div style={{width:mi+'%',background:'#f59e0b'}}/><div style={{width:hi+'%',background:'#dc2626'}}/></div><div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:8,font:'500 11px/1 var(--font)',color:'var(--faint)'}}><span>Z1-Z2 {lo}%</span><span>Z3 {mi}%</span><span>Z4-Z5 {hi}%</span></div></>:<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)'}}>No zone data yet.</div>}</div>
      <div><div style={{...apLbl,marginBottom:8}}>Team load, 4 weeks</div>{['This week','1 wk ago','2 wks ago','3 wks ago'].map((l,i)=><div key={l} style={{display:'grid',gridTemplateColumns:'62px 1fr 40px',gap:8,alignItems:'center',marginBottom:5,font:'500 10.5px/1 var(--font)',color:'var(--faint)'}}><span>{l}</span><Bar v={tot[i]} max={mx}/><b style={{color:'var(--ink)',textAlign:'right'}}>{tot[i]}</b></div>)}</div>
    </div>
  </div>;
}
function AthleteInsights({a}){
  useStore();const es=FloStore.entries(a.id),l7=es.slice(-7),l3=es.slice(-3),pr=es.slice(-7,-3),av=(l,k)=>l.length?l.reduce((t,e)=>t+(+e[k]||0),0)/l.length:0,fl=flagsFor(a.id),last=es[es.length-1],coach=FloStore.coach(a.id);
  const checked=[0,1,2,3,4,5,6].filter(k=>es.some(e=>e.date===offDay(k))).length;
  const cnt={};es.slice(-14).forEach(e=>(e.areas||[]).forEach(x=>{if(x.area)cnt[x.area]=(cnt[x.area]||0)+1;}));
  const top=Object.entries(cnt).sort((x,y)=>y[1]-x[1]);
  const ins=[];
  const sl=av(l7,'sleep');if(l7.length){if(sl<7)ins.push(['Watch','#92400e','#fef3c7','Sleep is low','Averaging '+sl.toFixed(1)+' h over the last '+l7.length+' check-ins. Aim for 8 h or more.']);else if(sl>=7.5)ins.push(['Good','#065f46','#d1fae5','Sleep is solid','Averaging '+sl.toFixed(1)+' h over the last '+l7.length+' check-ins.']);}
  if(l3.length&&av(l3,'sore')>=4)ins.push(['Watch','#92400e','#fef3c7','Soreness is high','Last '+l3.length+' check-ins average '+av(l3,'sore').toFixed(1)+' of 5. Consider lighter loads.']);
  if(l3.length&&pr.length&&av(pr,'energy')-av(l3,'energy')>=.8)ins.push(['Watch','#92400e','#fef3c7','Energy is trending down','Down from '+av(pr,'energy').toFixed(1)+' to '+av(l3,'energy').toFixed(1)+' of 5 in the last 3 days.']);
  if(l3.length&&av(l3,'mood')<=2.5)ins.push(['Watch','#92400e','#fef3c7','Mood is low','Averaging '+av(l3,'mood').toFixed(1)+' of 5. A one-on-one check-in may help.']);
  if(last&&last.fatigue>=7)ins.push(['Watch','#92400e','#fef3c7','Fatigue is '+(FAT.find(b=>last.fatigue>=b[1]&&last.fatigue<=b[2])||[''])[0].toLowerCase(),'Latest fatigue rating is '+last.fatigue+' of 10.']);
  if(top.length&&top[0][1]>=2)ins.push(['Watch','#92400e','#fef3c7',top[0][0]+' reported '+top[0][1]+' times in 14 days','This area keeps coming up. Review it in Anatomy View.']);
  if(checked<5)ins.push(['Tip','#1e40af','#dbeafe','Check-ins are inconsistent',checked+' of 7 days checked in this week.']);
  else ins.push(['Good','#065f46','#d1fae5','Consistent check-ins',checked+' of 7 days checked in this week.']);
  if(l7.filter(e=>e.trained).length>=6)ins.push(['Tip','#1e40af','#dbeafe','No rest days this week','Plan at least one full rest day.']);
  const tile=(k,v)=><div key={k} style={{background:'var(--t-50)',borderRadius:10,padding:'10px 12px'}}><div style={{font:'600 10.5px/1.2 var(--font)',color:'var(--faint)'}}>{k}</div><div style={{font:'700 18px/1.2 var(--font)',color:'var(--ink)',marginTop:4}}>{v}</div></div>;
  const en=a.sport==='Endurance'?enduStats(a):null,zt=en?en.z.reduce((p,q)=>p+q,0):0,pc=v=>zt?Math.round(v/zt*100):0,et=en?acwrTag(en.acwr,en.chronic):null;
  const f1=v=>l7.length?v.toFixed(1):'--';
  return <div style={{display:'flex',flexDirection:'column',gap:14}}>
    <div className="card" style={{display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}>
      <div style={{width:42,height:42,borderRadius:'50%',background:'var(--t-500)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',font:'700 13px/1 var(--font)'}}>{a.init}</div>
      <div style={{flex:1,minWidth:160}}><div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)'}}>{a.name}</div><div style={{font:'400 12px/1.3 var(--font)',color:'var(--faint)',marginTop:3}}>{a.pos} · {a.sport}{a.goal?' · Goal: '+a.goal:''}</div></div>
      <Pill t={a.status} c={a.status==='Active'?'#065f46':a.status==='Injured'?'#b91c1c':'#92400e'} bg={a.status==='Active'?'#d1fae5':a.status==='Injured'?'#fee2e2':'#fef3c7'}/>
      {fl.map(f=><Pill key={f} t={f} c="#92400e" bg="#fef3c7"/>)}
    </div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(120px,1fr))',gap:8}}>{[['Check-ins, 7 days',checked+' of 7'],['Avg sleep',f1(av(l7,'sleep'))+' h'],['Avg soreness',f1(av(l7,'sore'))+' / 5'],['Avg mood',f1(av(l7,'mood'))+' / 5'],['Avg energy',f1(av(l7,'energy'))+' / 5'],['Latest fatigue',last&&last.fatigue!=null?last.fatigue+' / 10':'--']].map(([k,v])=>tile(k,v))}</div>
    <div className="ap-split" style={{display:'grid',gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)',gap:14,alignItems:'start'}}>
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <div className="card"><div className="card-hdr"><span className="card-title">Insights</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>From daily check-ins</span></div>
          {ins.length?<div style={{display:'flex',flexDirection:'column',gap:8}}>{ins.map((x,i)=><div key={i} style={{display:'flex',gap:10,alignItems:'flex-start',background:'var(--t-50)',borderRadius:10,padding:'10px 12px'}}><span style={{flex:'none',marginTop:1}}><Pill t={x[0]} c={x[1]} bg={x[2]}/></span><div><div style={{font:'700 12.5px/1.3 var(--font)',color:'var(--ink)'}}>{x[3]}</div><div style={{font:'400 12px/1.45 var(--font)',color:'var(--faint)',marginTop:2}}>{x[4]}</div></div></div>)}</div>:<div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>No check-ins yet.</div>}
        </div>
        {en&&<div className="card"><div className="card-hdr"><span className="card-title">Endurance training</span><Pill t={et[0]} c={et[1]} bg={et[2]}/></div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(110px,1fr))',gap:8,marginBottom:12}}>{[['Hours, 7 days',en.hrs.toFixed(1)+' h'],['Distance',Math.round(en.dist)+' mi'],['Load',String(en.acute)],['FTP',en.ftp?en.ftp+' W':'--'],['W/kg',en.wkg?en.wkg.toFixed(2):'--'],['Load ratio',en.chronic?en.acwr.toFixed(2):'--']].map(([k,v])=>tile(k,v))}</div>
          {zt>0&&<><div style={{...apLbl,marginBottom:6}}>Intensity mix, 14 days</div><div style={{display:'flex',height:12,borderRadius:99,overflow:'hidden',background:'var(--line)'}}><div style={{width:pc(en.z[0]+en.z[1])+'%',background:'var(--t-400)'}}/><div style={{width:pc(en.z[2])+'%',background:'#f59e0b'}}/><div style={{width:pc(en.z[3]+en.z[4])+'%',background:'#dc2626'}}/></div><div style={{display:'flex',gap:12,marginTop:6,font:'500 11px/1 var(--font)',color:'var(--faint)'}}><span>Z1-Z2 {pc(en.z[0]+en.z[1])}%</span><span>Z3 {pc(en.z[2])}%</span><span>Z4-Z5 {pc(en.z[3]+en.z[4])}%</span></div></>}
          <div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:10}}>Full session log, tests and insights are in Athletes, then Check-ins.</div>
        </div>}
        <div className="card"><div className="card-hdr"><span className="card-title">Coach check-in</span><span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>Logged by coach</span></div>
          {coach.map((x,i)=><div key={x.id} style={{display:'flex',justifyContent:'space-between',gap:8,padding:'8px 0',borderTop:i?'1px solid var(--line)':'none',font:'500 12.5px/1.3 var(--font)',color:'var(--ink)'}}><span>{x.label}</span>{x.status?<span style={{font:'600 11px/1 var(--font)',color:(STAT.find(s=>s[0]===x.status)||[0,'#64748b'])[1]}}>{x.status}</span>:<span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>Not logged</span>}</div>)}
        </div>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <PeakCard id={a.id} title="Peak Pattern"/>
        <div className="card"><div className="card-hdr"><span className="card-title">Sore areas, 14 days</span></div>{top.length?top.slice(0,5).map(([n,c])=><div key={n} style={{display:'grid',gridTemplateColumns:'110px 1fr 28px',gap:10,alignItems:'center',marginBottom:7,font:'500 12px/1 var(--font)',color:'var(--ink)'}}><span>{n}</span><Bar v={c} max={Math.max(3,top[0][1])}/><b style={{textAlign:'right'}}>{c}</b></div>):<div style={{font:'400 12px/1.5 var(--font)',color:'var(--faint)'}}>No sore areas reported.</div>}</div>
        <TrendGrid id={a.id}/>
      </div>
    </div>
  </div>;
}
function CoachCheckinsCard({athletes}){
  useStore();const [sel,setSel]=useState(null);
  const rows=athletes.map(a=>({a,t:FloStore.today(a.id),fl:flagsFor(a.id)})).sort((x,y)=>(y.fl.length>0)-(x.fl.length>0)||(!!x.t-!!y.t));
  const n=rows.filter(r=>r.t).length;
  return <div style={{background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:14,padding:'16px 18px'}}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}><span style={apLbl}>Daily Check-ins</span><span style={{font:'600 11px/1 var(--font)',color:'var(--t-600)'}}>{n} of {rows.length} submitted today</span></div>
    <div style={{maxHeight:340,overflowY:'auto'}}>
      {rows.map(({a,t,fl},i)=>{const l=t||FloStore.entries(a.id).slice(-1)[0];return <button key={a.id} onClick={()=>setSel(a)} style={{display:'flex',alignItems:'center',gap:10,width:'100%',textAlign:'left',background:'none',border:'none',borderTop:i?'1px solid var(--line)':'none',padding:'9px 0',cursor:'pointer'}}>
        <div style={{width:30,height:30,borderRadius:'50%',background:fl.length?'#fef3c7':'var(--t-50)',color:fl.length?'#92400e':'var(--t-600)',display:'flex',alignItems:'center',justifyContent:'center',font:'700 10px/1 var(--font)',flexShrink:0}}>{a.init}</div>
        <div style={{flex:'1 1 0',minWidth:0}}>
          <div style={{font:'600 12.5px/1 var(--font)',color:'var(--ink)'}}>{a.name}</div>
          <div style={{font:'400 11px/1.3 var(--font)',color:'var(--faint)',marginTop:3,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{fl.length?fl.join(' · '):l?(t?'':'Last: ')+'Sleep '+l.sleep+'h · Sore '+l.sore+' · Mood '+l.mood+' · Energy '+l.energy:'No entries'}</div>
        </div>
        {t?<Pill t="In" c="#065f46" bg="#d1fae5"/>:<Pill t="Not yet" c="#64748b" bg="#f1f5f9"/>}
      </button>;})}
    </div>
    {sel&&<AthleteDetail a={sel} onClose={()=>setSel(null)}/>}
  </div>;
}
function FloFlagRows({athletes}){
  useStore();
  const rows=athletes.map(a=>({a,fl:flagsFor(a.id)})).filter(r=>r.fl.length).slice(0,3);
  return <>{rows.map(({a,fl})=><div key={a.id} style={{padding:'9px 0',borderBottom:'1px solid var(--line)'}}>
    <div style={{display:'flex',alignItems:'center',gap:7,marginBottom:3}}><span style={{width:7,height:7,borderRadius:'50%',background:'#f59e0b',flexShrink:0}}/><span style={{flex:1,font:'600 12px/1 var(--font)',color:'var(--ink)'}}>{a.name}</span><span style={{font:'600 9.5px/1 var(--font)',padding:'3px 7px',borderRadius:999,background:'#fef3c7',color:'#92400e'}}>Check-in drift</span></div>
    <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',paddingLeft:14}}>{fl.join(' · ')}</div>
  </div>)}</>;
}

/* ── AI insights from check-in data (rule-based) ── */
const avg=(l,k)=>l.length?l.reduce((s,e)=>s+e[k],0)/l.length:0;
const f1=v=>(Math.round(v*10)/10).toString();
function insightSummary(id){
  const es=FloStore.entries(id),t=FloStore.today(id);
  if(!es.length)return "I don't have any check-ins from you yet. Complete today's check-in and I'll go over it with you.";
  if(!t){const l=es[es.length-1];return "You haven't checked in today yet. Your last entry was "+fmtD(l.date)+": "+f1(l.sleep)+"h sleep, soreness "+l.sore+"/5, mood "+l.mood+"/5, energy "+l.energy+"/5.\n\nComplete today's check-in and I'll compare it to your usual week.";}
  const prev=es.filter(e=>e.date!==t.date).slice(-7),L=[];
  const sb=avg(prev,'sleep'),d=t.sleep-sb;
  L.push('Sleep: '+f1(t.sleep)+'h, '+(Math.abs(d)<.5?'about your usual ('+f1(sb)+'h).':d>0?f1(d)+'h more than your usual '+f1(sb)+'h. Good for recovery.':f1(-d)+'h less than your usual '+f1(sb)+'h.')+(t.sleep<6?' Under 6 hours tends to slow reaction time and recovery. Aim for an earlier night.':''));
  const so=prev.slice(-2).concat(t);
  if(t.sore>=4)L.push('Soreness: '+t.sore+'/5 is high. Keep intensity lower today, add mobility work, and tell your coach where it hurts.');
  else if(so.length===3&&so[0].sore<so[1].sore&&so[1].sore<so[2].sore)L.push('Soreness: rising 3 days in a row ('+so.map(e=>e.sore).join(' → ')+'). Worth easing load before it becomes a problem.');
  else L.push('Soreness: '+t.sore+'/5. '+(t.sore<=2?'Your body looks ready to train.':'Moderate. Warm up well and monitor it.'));
  const mb=avg(prev,'mood'),eb=avg(prev,'energy');
  L.push('Mood '+t.mood+'/5 and energy '+t.energy+'/5'+(t.mood<mb-.75||t.energy<eb-.75?', below your usual ('+f1(mb)+' and '+f1(eb)+'). Stress, sleep and food are the usual causes.':', in line with your week.'));
  if(t.fuel<=2)L.push('Fueling: you rated it '+t.fuel+'/5. Add protein and carbs at your next meal and keep water nearby.');
  const a=analyze(id);
  if(a)L.push('Peak pattern: '+a.sim+'% match to your best days ('+a.st.t.toLowerCase()+').');
  const fl=flagsFor(id);
  L.push(fl.length?'Your coach will see a flag: '+fl.join(', ')+'.':'Your coach can see this entry on the team dashboard.');
  return 'Here are insights from today\'s check-in.\n\n'+L.join('\n\n');
}
function insightReply(id,text){
  const q=text.toLowerCase(),es=FloStore.entries(id),w=es.slice(-7);
  if(!es.length)return insightSummary(id);
  if(/progress|trend|suggest|improv|overall|this week|last week|how am i doing/.test(q))return progressSummary(id);
  if(/sleep|tired|rest\b/.test(q)){const low=w.filter(e=>e.sleep<6).length;return 'Over your last '+w.length+' entries you averaged '+f1(avg(w,'sleep'))+'h of sleep'+(low?', with '+low+' night'+(low>1?'s':'')+' under 6h.':'.')+' Consistent bed and wake times help most. Try a wind-down routine 30 minutes before bed and no screens in that window.';}
  if(/sore|pain|hurt|tight|injur/.test(q)){const l=w[w.length-1];return 'Your soreness is '+l.sore+'/5 today and averaged '+f1(avg(w,'sore'))+'/5 this week. '+(l.sore>=4?'That is high. Reduce load, do easy mobility, and tell your coach so they can adjust practice.':'That is manageable. Warm up fully, and foam roll after training.')+' If pain is sharp or one-sided, tell your coach or trainer.';}
  if(/eat|food|fuel|nutri|hungry|protein|calor|water|hydrat/.test(q)){const n=FloStore.nut(id),l=w[w.length-1];return 'Today you have logged '+n.carbs+' of '+NGOAL.carbs+' g carbs, '+n.protein+' of '+NGOAL.protein+' g protein, and '+n.water+' of '+NGOAL.water+' glasses of water. Your recent fueling rating averages '+f1(avg(w,'fuel'))+'/5. '+(n.carbs<NGOAL.carbs*.5?'You are behind on food today. Have a meal with protein and carbs soon.':'Keep spreading protein across meals and drink water before training.');}
  if(/mood|stress|energy|anxious|motiv/.test(q)){const l=w[w.length-1];return 'Mood is '+l.mood+'/5 and energy is '+l.energy+'/5 today. Your week averages '+f1(avg(w,'mood'))+' and '+f1(avg(w,'energy'))+'. When both dip together, check sleep and food first. A short walk or a call with a teammate often helps.';}
  if(/peak|pattern|drift|match/.test(q)){const a=analyze(id);return a?'Your peak pattern compares your last 7 days with your 5 best days across sleep, recovery, mood, energy and fueling. You are at '+a.sim+'% ('+a.st.t.toLowerCase()+'). It is based on your own entries and is not a performance prediction.':'I need a few more check-ins to build your pattern.';}
  return insightSummary(id);
}
function progressSummary(id){
  const es=FloStore.entries(id);
  if(es.length<4)return "I need a few more check-ins before I can read your progress. Keep logging daily and I'll review your trends.";
  const cur=es.slice(-7),prev=es.slice(-14,-7);
  const rows=[['sleep','Sleep','h',1],['sore','Soreness','/5',-1],['mood','Mood','/5',1],['energy','Energy','/5',1],['fuel','Fueling','/5',1]];
  const out=[],ups=[],downs=[];
  rows.forEach(([k,l,u,dir])=>{
    const c=avg(cur,k),p=prev.length?avg(prev,k):c,d=(c-p)*dir;
    const word=Math.abs(c-p)<(k==='sleep'?.3:.3)?'steady':(d>0?'improving':'slipping');
    if(word==='improving')ups.push(l.toLowerCase());if(word==='slipping')downs.push(l.toLowerCase());
    out.push(l+': '+f1(c)+u+' this week, '+word+(prev.length&&word!=='steady'?' (was '+f1(p)+u+')':'')+'.');
  });
  const trained=cur.filter(e=>e.trained).length;
  const L=['Here is how your last 7 days look.',out.join('\n'),'Training: '+trained+' of '+cur.length+' days.'];
  const tips=[];
  if(avg(cur,'sleep')<7)tips.push('Sleep is your biggest lever. Aim for a steady bedtime and 7.5 to 8 hours.');
  if(avg(cur,'sore')>=3.5)tips.push('Soreness is running high. Schedule an easier day, add mobility work, and tell your coach.');
  if(avg(cur,'fuel')<3)tips.push('Fueling is low. Add protein and carbs at each meal and log them in Nutrition Today.');
  if(avg(cur,'mood')<3||avg(cur,'energy')<3)tips.push('Mood and energy are low. Check sleep and food first, then talk to your coach if it continues.');
  if(trained>=6)tips.push('You trained almost every day. Plan a full rest day this week.');
  if(trained<=2)tips.push('Few training days logged. Even a short session helps you stay on track.');
  if(!tips.length)tips.push(ups.length?'Nice work. Keep the same routine, especially for '+ups.join(' and ')+'.':'Things look steady. Keep checking in daily so I can spot changes early.');
  const an=analyze(id);
  return L.join('\n\n')+'\n\nSuggestions:\n'+tips.map(t=>'• '+t).join('\n')+(an?'\n\nPeak pattern match: '+an.sim+'% ('+an.st.t.toLowerCase()+').':'');
}
const FloInsights={summary:insightSummary,reply:insightReply,progress:progressSummary};

function teaserFor(id,tab){
  const es=FloStore.entries(id);
  if(tab==='at-progress'){
    if(es.length<4)return 'Keep checking in and I will review your trends here.';
    const cur=es.slice(-7),prev=es.slice(-14,-7);if(!prev.length)return 'Tap for suggestions based on your last week.';
    const rows=[['sleep','sleep',1,'h'],['sore','soreness',-1,'/5'],['mood','mood',1,'/5'],['energy','energy',1,'/5']];
    let best=null;rows.forEach(([k,l,dir,u])=>{const d=avg(cur,k)-avg(prev,k),m=Math.abs(d)/(k==='sleep'?1:1);if(!best||m>best.m)best={m,k,l,dir,u,d,c:avg(cur,k)};});
    if(best.m<.3)return 'Your week looks steady. Tap for suggestions to keep it that way.';
    const good=best.d*best.dir>0;
    return 'Your '+best.l+' is '+(good?'improving':'slipping')+' this week ('+f1(best.c)+best.u+'). Tap for suggestions.';
  }
  const t=FloStore.today(id);
  if(!t)return "You haven't checked in today. It takes 30 seconds and I'll go over it with you.";
  const fl=flagsFor(id);
  return fl.length?'Today\'s check-in shows '+fl[0].toLowerCase()+'. Tap for insights.':'Check-in saved. Tap for insights on today\'s entry.';
}
function AIBubble({id,tab,onOpen}){
  useStore();const [shut,setShut]=useState(false);
  if(shut)return null;
  return <div style={{position:'absolute',right:20,bottom:68,zIndex:100,maxWidth:260,background:'var(--surface)',border:'1.5px solid var(--t-300)',borderRadius:'14px 14px 4px 14px',padding:'10px 30px 10px 12px',boxShadow:'0 8px 24px rgba(0,0,0,.12)',cursor:'pointer'}} onClick={onOpen}>
    <div style={{font:'700 9.5px/1 var(--font)',color:'var(--t-500)',letterSpacing:'.8px',textTransform:'uppercase',marginBottom:5}}>Health AI</div>
    <div style={{font:'500 12.5px/1.4 var(--font)',color:'var(--ink)'}}>{teaserFor(id,tab)}</div>
    <button onClick={e=>{e.stopPropagation();setShut(true);}} aria-label="Dismiss" style={{position:'absolute',top:6,right:8,background:'none',border:'none',cursor:'pointer',color:'var(--faint)',font:'400 16px/1 var(--font)',padding:0}}>×</button>
  </div>;
}
Object.assign(window,{AthleteInsights,EnduranceKpis,EnduranceNextEvent,EnduranceLoadCard,useStore,AthleteDetail,AIBubble,FloStore,FloInsights,AthleteDash,AthleteCheckin,AthleteProgress,AthleteTeam,AthleteNutrition,CoachCheckinsCard,FloFlagRows});
})();
