/* Health Flo: young athletes (under 18), guardian registration, separate permissions,
   coach connection and the adult transition. Data stays in this browser (localStorage flo_youth_v1).
   Country rules below are a DRAFT configuration for legal review, not legal advice. */
(function(){
const {useState,useEffect,useMemo}=React;
const KEY='flo_youth_v1',CHECKED='13 Dec 2026';

/* ── Country configuration (draft, editable, needs legal review before launch) ──
   dca = age from which a young person can give their own consent for online services
   (GDPR Art. 8 national choice; COPPA in the US). null = not configured. */
const GDPR='GDPR Art. 8 national age (gdprlocal.com summary, checked '+CHECKED+')';
const RULES=[
  ['PT','Portugal',13,GDPR],['ES','Spain',14,GDPR],['FR','France',15,GDPR],['DE','Germany',16,GDPR],['IT','Italy',14,GDPR],
  ['NL','Netherlands',16,GDPR],['IE','Ireland',16,GDPR],['BE','Belgium',13,GDPR],['AT','Austria',14,GDPR],['PL','Poland',16,GDPR],
  ['SE','Sweden',13,GDPR],['DK','Denmark',13,GDPR],['GR','Greece',15,GDPR],
  ['GB','United Kingdom',13,'UK GDPR / Data Protection Act 2018 (checked '+CHECKED+')'],
  ['US','United States',13,'COPPA, amended rule in force since 23 Jun 2025 (checked '+CHECKED+'); state laws may add more'],
  ['TR','Türkiye',null,'KVKK sets no separate age for children; legal majority is 18. Guardian route assumed until reviewed.'],
].map(([code,name,dca,src])=>({code,name,dca,src,status:'Draft, legal review needed'}));
const OTHER={code:'XX',name:'Other country',dca:null,src:'Not configured. The strictest route is used: a guardian decides every permission until 18.',status:'Not configured'};
const ruleFor=c=>RULES.find(r=>r.code===c)||OTHER;

/* Separate permissions. Nothing is covered by one general checkbox. */
const PERMS=[
  {key:'account',title:'Account and personal data',req:true,data:'Name, date of birth, country, sport, team and guardian contact details.',why:'To create and run the athlete profile.',who:'The athlete, the guardian, and Health Flo to run the service.',cat:'personal'},
  {key:'health',title:'Health and wellbeing data',req:false,data:'Daily check-ins (sleep, mood, energy), soreness and body areas, injuries.',why:'To show recovery, soreness and training-readiness to the athlete and guardian.',who:'The athlete and the guardian. The coach only if the coach permission below also allows it.',cat:'health'},
  {key:'coach',title:'Sharing with a coach',req:false,data:'Only the items the guardian picks: training information, and if allowed, check-ins and soreness.',why:'So the coach can plan and adjust sessions safely.',who:'The connected coach only, after they accept the connection.',cat:'training'},
  {key:'labs',title:'Laboratory results and health records',req:false,data:'Lab reports you import, their values and reference ranges, other health records.',why:'To keep results in one place and compare them with the range printed on the report.',who:'The athlete and the guardian. Never shown to coaches in this version.',cat:'sensitive'},
  {key:'analytics',title:'Optional analytics',req:false,data:'How the app is used (screens opened, features used). No health values.',why:'To improve Health Flo.',who:'The Health Flo product team, without names.',cat:'optional'},
];
const CATS={training:['Training information','#0f766e','#ccfbf1'],health:['Health information','#1d4ed8','#dbeafe'],sensitive:['Sensitive medical information','#9d174d','#fce7f3'],personal:['Guardian-controlled information','#92400e','#fef3c7'],optional:['Optional','#475569','#f1f5f9']};

/* ── Ages ── */
const today=()=>new Date().toISOString().slice(0,10);
function ageOf(dob,ref){if(!dob)return null;ref=ref||today();let a=+ref.slice(0,4)-+dob.slice(0,4);if(ref.slice(5)<dob.slice(5))a--;return a;}
const band=a=>a==null?null:a<13?'child':a<18?'teen':'adult';
const BAND={child:['Child (under 13)','Parent-managed profile. The guardian sets every permission. Sensitive information is kept from the child’s own view.'],teen:['Adolescent (13–17)','Own athlete experience with more privacy. Who agrees to what follows the country’s rules.'],adult:['Adult (18+)','Independent athlete account. Register as an Athlete instead.']};
const turns18=dob=>dob?(+dob.slice(0,4)+18)+dob.slice(4):null;

/* Who has to agree to each permission, from the draft country rule.
   Health data and lab results stay with the guardian until 18 unless the configuration is changed after legal review. */
function agreeBy(rule,age,perm){
  if(age==null||age>=18)return 'athlete';
  const own=rule.dca!=null&&age>=rule.dca;
  if(perm==='health'||perm==='labs')return own?'both':'guardian';
  return own?'both':'guardian';
}
const AGREE={guardian:'Guardian decides',both:'Guardian and athlete both agree',athlete:'Athlete decides'};

/* ── Store ── */
const subs=new Set();
let st=(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{kids:[]};}catch(e){return {kids:[]};}})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}subs.forEach(f=>f());};
const now=()=>new Date().toISOString();
const Y={
  RULES,OTHER,PERMS,CATS,ruleFor,ageOf,band,BAND,agreeBy,AGREE,turns18,
  list:()=>st.kids,
  get:id=>st.kids.find(k=>k.id===+id)||null,
  isYouth:id=>!!st.kids.find(k=>k.id===+id),
  athlete(id){const k=Y.get(id);if(!k)return null;const n=k.name.trim().split(/\s+/);return {id:k.id,init:((n[0]||'')[0]||'')+((n[n.length-1]||'')[0]||''),name:k.name,pos:k.activity||k.sport,sport:k.sport,goal:'',youth:true};},
  add(k){const id=Math.max(100,...st.kids.map(x=>x.id))+1;const rec={...k,id,created:now()};st.kids.push(rec);
    const LR=window.LabRef;if(LR&&k.sex)LR.setCtx('athlete:'+id,{sex:k.sex,birthYear:+k.dob.slice(0,4)});save();return id;},
  update(id,patch,ev){const k=Y.get(id);if(!k)return;Object.assign(k,typeof patch==='function'?patch(k):patch);if(ev)(k.history=k.history||[]).push({at:now(),...ev});save();},
  consent:(k,p)=>(k.consents||{})[p]||{status:'not-given'},
  allowed:(k,p)=>Y.consent(k,p).status==='given',
  /* What the coach may see right now: needs the coach permission, an accepted connection and the guardian's scope. */
  coachSees(k){const ok=Y.allowed(k,'coach')&&k.coach&&k.coach.status==='accepted',s=k.scope||{};
    return {training:ok&&s.training!==false,wellbeing:ok&&!!s.wellbeing&&Y.allowed(k,'health'),contact:ok&&!!s.contact,labs:false};},
  subscribe(f){subs.add(f);return()=>subs.delete(f);},
};
const useY=()=>{const [,set]=useState(0);useEffect(()=>Y.subscribe(()=>set(x=>x+1)),[]);return Y;};

/* ── Small UI pieces (existing Health Flo tokens) ── */
const lbl={font:'700 10px/1.2 var(--font)',letterSpacing:'.6px',textTransform:'uppercase',color:'var(--faint)'};
const inp={font:'400 13px/1.2 var(--font)',padding:'10px 11px',border:'1.5px solid var(--line)',borderRadius:10,background:'var(--surface)',color:'var(--ink)',width:'100%',boxSizing:'border-box'};
const btn={font:'700 13px/1 var(--font)',padding:'12px 16px',border:'none',borderRadius:12,background:'var(--t-500)',color:'#fff',cursor:'pointer'};
const ghost={font:'600 12.5px/1 var(--font)',padding:'10px 14px',border:'1.5px solid var(--line)',borderRadius:10,background:'var(--surface)',color:'var(--ink)',cursor:'pointer'};
const Tag=({c,children})=><span style={{font:'600 10.5px/1.2 var(--font)',padding:'3px 8px',borderRadius:99,background:c[2],color:c[1],whiteSpace:'nowrap'}}>{children}</span>;
const STAT={'given':['Given','#065f46','#d1fae5'],'not-given':['Not given','#475569','#f1f5f9'],'withdrawn':['Withdrawn','#991b1b','#fee2e2'],'waiting':['Waiting for athlete','#92400e','#fef3c7']};
const VER={verified:['Verified','#065f46','#d1fae5'],pending:['Pending','#92400e','#fef3c7']};
const CO={pending:['Request sent','#92400e','#fef3c7'],accepted:['Connected','#065f46','#d1fae5'],declined:['Declined','#991b1b','#fee2e2'],none:['Not connected','#475569','#f1f5f9'],ended:['Ended','#475569','#f1f5f9']};
const Field=({label,need,children,hint})=><label style={{display:'block',textAlign:'left'}}><span style={{...lbl,display:'block',marginBottom:5}}>{label}{need&&<span style={{color:'#b45309'}}> *</span>}</span>{children}{hint&&<span style={{display:'block',font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginTop:4}}>{hint}</span>}</label>;
const fmtDT=s=>s?new Date(s).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
const fmtD=s=>s?new Date(s+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const SPORTS=['Football (soccer)','American football','Basketball','Baseball','Track & field','Swimming','Cycling','Tennis','Gymnastics','Other'];
const TEAMS=['Football','Soccer','Basketball','Baseball','Track','Endurance'];
const COACH='Coach Jordan';

/* ── Registration wizard ── */
const STEPS=['Young athlete','Country and age','Guardian','Permissions','Team and coach','Done'];
function Register({onDone,onCancel,onAdult}){
  const [s,setS]=useState(0);
  const [k,setK]=useState({name:'',dob:'',sex:'',country:'',sport:'',activity:'',team:'',g:{name:'',rel:'',email:'',phone:'',method:'',staff:''},c:{},coachReq:true,coachTeam:'',scope:{training:true,wellbeing:false,contact:false}});
  const set=p=>setK(x=>({...x,...p})),setG=p=>setK(x=>({...x,g:{...x.g,...p}}));
  const age=ageOf(k.dob),bd=band(age),rule=ruleFor(k.country);
  const bad=k.dob&&(k.dob>today()||age>100);
  const ok=[k.name.trim()&&k.dob&&!bad&&k.country&&k.sport,true,k.g.name.trim()&&k.g.rel&&(k.g.email.trim()||k.g.phone.trim())&&k.g.method&&(k.g.method!=='staff'||k.g.staff.trim()),
    PERMS.every(p=>!p.req||k.c[p.key]&&k.c[p.key].g&&(agreeBy(rule,age,p.key)!=='both'||k.c[p.key].a)),true][s];
  const finish=()=>{
    const t=now(),consents={},history=[];
    PERMS.forEach(p=>{const c=k.c[p.key]||{},by=agreeBy(rule,age,p.key),given=c.g&&(by!=='both'||c.a);
      consents[p.key]={status:given?'given':c.g&&by==='both'?'waiting':'not-given',pend:!given&&c.g&&by==='both'?{g:true}:undefined,at:t,by:by==='both'?'guardian + athlete':'guardian',rule:rule.code};
      history.push({at:t,perm:p.key,action:given?'given':'not given',by:consents[p.key].by});});
    const conn=k.coachReq&&consents.coach.status==='given';
    const id=Y.add({name:k.name.trim(),dob:k.dob,sex:k.sex,country:k.country,sport:k.sport,activity:k.activity,team:k.team||k.coachTeam,
      guardian:{name:k.g.name.trim(),rel:k.g.rel,email:k.g.email.trim(),phone:k.g.phone.trim(),method:k.g.method,staff:k.g.staff.trim(),status:k.g.method==='staff'?'verified':'pending',at:t},
      consents,history:[{at:t,action:'profile created',by:'guardian'},...history,...(conn?[{at:t,action:'coach connection requested ('+COACH+')',by:'guardian'}]:[])],
      coach:conn?{name:COACH,team:k.coachTeam||k.team,status:'pending',at:t}:{status:'none'},scope:k.scope,adj:[]});
    setK(x=>({...x,id}));setS(5);
  };
  const card={background:'var(--surface)',border:'1.5px solid var(--line)',borderRadius:16,padding:16,textAlign:'left'};
  return <div style={{position:'fixed',inset:0,zIndex:1001,background:'var(--bg)',overflowY:'auto',padding:'20px 16px'}}>
    <div style={{maxWidth:560,margin:'0 auto'}}>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
        <div style={{font:'800 19px/1.2 var(--font)',color:'var(--ink)'}}>Register a young athlete</div>
        {s<5&&<button onClick={onCancel} style={{...ghost,padding:'8px 12px'}}>Cancel</button>}
      </div>
      <ol aria-label="Steps" style={{display:'flex',gap:4,listStyle:'none',padding:0,margin:'0 0 16px'}}>{STEPS.map((t,i)=><li key={t} aria-current={i===s?'step':undefined} style={{flex:1}}><div style={{height:4,borderRadius:4,background:i<=s?'var(--t-500)':'var(--line)'}}/><div className="yt-step" style={{font:(i===s?'700':'500')+' 10px/1.3 var(--font)',color:i===s?'var(--t-600)':'var(--faint)',marginTop:4}}>{t}</div></li>)}</ol>

      {s===0&&<div style={{...card,display:'grid',gap:12}}>
        <div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>A parent or legal guardian fills this in. Young athletes under 13 should not register on their own.</div>
        <Field label="Child’s full name" need><input style={inp} value={k.name} onChange={e=>set({name:e.target.value})} autoComplete="off"/></Field>
        <div className="yt-2" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
          <Field label="Date of birth" need hint={bad?'Check the date.':age!=null?'Age today: '+age:null}><input type="date" max={today()} style={inp} value={k.dob} onChange={e=>set({dob:e.target.value})}/></Field>
          <Field label="Country of residence" need><select style={inp} value={k.country} onChange={e=>set({country:e.target.value})}><option value="">Choose…</option>{RULES.slice().sort((a,b)=>a.name.localeCompare(b.name)).map(r=><option key={r.code} value={r.code}>{r.name}</option>)}<option value="XX">Other country</option></select></Field>
          <Field label="Sport" need><select style={inp} value={k.sport} onChange={e=>set({sport:e.target.value})}><option value="">Choose…</option>{SPORTS.map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Activity or position"><input style={inp} value={k.activity} placeholder="e.g. Midfielder, U12 academy" onChange={e=>set({activity:e.target.value})}/></Field>
          <Field label="Team or club (optional)"><input style={inp} value={k.team} onChange={e=>set({team:e.target.value})}/></Field>
          <Field label="Sex (optional)" hint="Only used to pick the right lab reference range."><select style={inp} value={k.sex} onChange={e=>set({sex:e.target.value})}><option value="">Not given</option><option value="male">Male</option><option value="female">Female</option></select></Field>
        </div>
      </div>}

      {s===1&&<div style={{...card,display:'grid',gap:12}}>
        <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}><span style={{font:'800 28px/1 var(--font)',color:'var(--ink)'}}>{age}</span><span style={{font:'400 12.5px/1.4 var(--font)',color:'var(--faint)'}}>years old today<br/>born {fmtD(k.dob)}</span><Tag c={[0,'var(--t-600)','var(--t-50)']}>{BAND[bd][0]}</Tag></div>
        <div style={{font:'400 13px/1.5 var(--font)',color:'var(--ink)'}}>{BAND[bd][1]}</div>
        {bd==='adult'?<div style={{background:'#fef3c7',borderRadius:10,padding:'10px 12px',font:'400 12.5px/1.5 var(--font)',color:'#92400e'}}>This person is 18 or older and can hold an independent account. <button onClick={onAdult} style={{...ghost,marginTop:8,display:'block'}}>Register as an Athlete instead</button></div>:
        <div style={{border:'1.5px solid var(--line)',borderRadius:12,padding:12}}>
          <div style={lbl}>Rules used for {rule.name}</div>
          <div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--ink)',marginTop:6}}>{rule.dca!=null?<>Own consent for online services from age <b>{rule.dca}</b>. </>:<>No age configured for own consent. </>}{age!=null&&(rule.dca!=null&&age>=rule.dca?'The athlete agrees together with the guardian.':'The guardian decides for the athlete.')} In this draft the guardian always takes part in decisions about health data and lab results until 18.</div>
          <div style={{font:'400 11px/1.45 var(--font)',color:'var(--faint)',marginTop:6}}>Source: {rule.src}. <b style={{color:'#92400e'}}>{rule.status}.</b> These rules are a configuration to be checked by a lawyer for each country before launch, not legal advice.</div>
        </div>}
      </div>}

      {s===2&&<div style={{...card,display:'grid',gap:12}}>
        <div className="yt-2" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
          <Field label="Parent or guardian name" need><input style={inp} value={k.g.name} onChange={e=>setG({name:e.target.value})}/></Field>
          <Field label="Relationship to the child" need><select style={inp} value={k.g.rel} onChange={e=>setG({rel:e.target.value})}><option value="">Choose…</option>{['Mother','Father','Legal guardian','Other legal representative'].map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Email"><input type="email" style={inp} value={k.g.email} onChange={e=>setG({email:e.target.value})}/></Field>
          <Field label="Phone" hint="Email or phone is needed."><input type="tel" style={inp} value={k.g.phone} onChange={e=>setG({phone:e.target.value})}/></Field>
        </div>
        <div><div style={{...lbl,marginBottom:6}}>How the guardian is verified <span style={{color:'#b45309'}}>*</span></div>
          {[['email','Confirmation link by email or SMS','Status stays “Pending” until the guardian confirms. Sending needs Health Flo accounts, which this version does not have yet.'],['staff','Checked in person by club staff','A coach or club officer saw the guardian’s ID and relationship to the child.']].map(([v,t,d])=>
            <label key={v} style={{display:'flex',gap:10,alignItems:'flex-start',border:'1.5px solid '+(k.g.method===v?'var(--t-400)':'var(--line)'),background:k.g.method===v?'var(--t-50)':'var(--surface)',borderRadius:12,padding:'10px 12px',marginBottom:8,cursor:'pointer'}}>
              <input type="radio" name="gm" checked={k.g.method===v} onChange={()=>setG({method:v})} style={{marginTop:2,accentColor:'var(--t-500)'}}/>
              <span><b style={{font:'600 13px/1.3 var(--font)',color:'var(--ink)'}}>{t}</b><span style={{display:'block',font:'400 11.5px/1.45 var(--font)',color:'var(--faint)'}}>{d}</span></span></label>)}
          {k.g.method==='staff'&&<Field label="Name of the staff member who checked" need><input style={inp} value={k.g.staff} onChange={e=>setG({staff:e.target.value})}/></Field>}
        </div>
      </div>}

      {s===3&&<div style={{display:'grid',gap:10}}>
        <div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>Each permission is separate. Only the first is needed to create the profile. Every one can be changed or withdrawn later under Family &amp; permissions.</div>
        {PERMS.map(p=>{const by=agreeBy(rule,age,p.key),c=k.c[p.key]||{},setC=v=>set({c:{...k.c,[p.key]:{...c,...v}}});
          return <div key={p.key} style={card}>
            <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'flex-start',flexWrap:'wrap'}}><b style={{font:'700 14px/1.3 var(--font)',color:'var(--ink)'}}>{p.title}</b><span style={{display:'flex',gap:6,flexWrap:'wrap'}}>{p.cat!=='optional'&&<Tag c={[0,...CATS[p.cat].slice(1)]}>{CATS[p.cat][0]}</Tag>}<Tag c={p.req?[0,'#991b1b','#fee2e2']:[0,'#475569','#f1f5f9']}>{p.req?'Required':'Optional'}</Tag></span></div>
            <dl style={{margin:'8px 0 0',display:'grid',gridTemplateColumns:'auto 1fr',gap:'4px 10px',font:'400 12px/1.45 var(--font)'}}>
              <dt style={{color:'var(--faint)'}}>Data</dt><dd style={{margin:0,color:'var(--ink)'}}>{p.data}</dd>
              <dt style={{color:'var(--faint)'}}>Why</dt><dd style={{margin:0,color:'var(--ink)'}}>{p.why}</dd>
              <dt style={{color:'var(--faint)'}}>Who sees it</dt><dd style={{margin:0,color:'var(--ink)'}}>{p.who}</dd>
              <dt style={{color:'var(--faint)'}}>Who agrees</dt><dd style={{margin:0,color:'var(--ink)'}}>{AGREE[by]}</dd></dl>
            <label style={{display:'flex',gap:8,alignItems:'center',marginTop:10,font:'600 12.5px/1.3 var(--font)',color:'var(--ink)',cursor:'pointer'}}><input type="checkbox" checked={!!c.g} onChange={e=>setC({g:e.target.checked})} style={{width:18,height:18,accentColor:'var(--t-500)'}}/>{k.g.name||'Guardian'} agrees</label>
            {by==='both'&&<label style={{display:'flex',gap:8,alignItems:'center',marginTop:6,font:'600 12.5px/1.3 var(--font)',color:'var(--ink)',cursor:'pointer'}}><input type="checkbox" checked={!!c.a} onChange={e=>setC({a:e.target.checked})} style={{width:18,height:18,accentColor:'var(--t-500)'}}/>{k.name||'Athlete'} agrees</label>}
            {p.key==='coach'&&c.g&&<div style={{marginTop:10,borderTop:'1px solid var(--line)',paddingTop:10}}><div style={{...lbl,marginBottom:6}}>What the coach may see</div>
              {[['training','Training information (sessions, attendance, notes)',true],['wellbeing','Daily check-ins and soreness',Y.allowed({consents:{health:{status:k.c.health&&k.c.health.g?'given':''}}},'health')],['contact','Guardian contact details for emergencies',true]].map(([sk,t,en])=>
                <label key={sk} style={{display:'flex',gap:8,alignItems:'center',font:'400 12.5px/1.4 var(--font)',color:en?'var(--ink)':'var(--faint)',marginBottom:4}}><input type="checkbox" disabled={!en} checked={!!k.scope[sk]&&en} onChange={e=>set({scope:{...k.scope,[sk]:e.target.checked}})} style={{accentColor:'var(--t-500)'}}/>{t}{!en&&' (needs the health permission)'}</label>)}
              <div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)'}}>Lab results, medications and medical history are never shared with coaches.</div></div>}
          </div>;})}
      </div>}

      {s===4&&<div style={{...card,display:'grid',gap:12}}>
        <Field label="Team" hint="The coach of this team receives the connection request."><select style={inp} value={k.coachTeam||''} onChange={e=>set({coachTeam:e.target.value})}><option value="">{k.team?'Same as entered: '+k.team:'Choose…'}</option>{TEAMS.map(t=><option key={t}>{t}</option>)}</select></Field>
        {k.c.coach&&k.c.coach.g?<label style={{display:'flex',gap:10,alignItems:'flex-start',cursor:'pointer'}}><input type="checkbox" checked={k.coachReq} onChange={e=>set({coachReq:e.target.checked})} style={{width:18,height:18,accentColor:'var(--t-500)',marginTop:1}}/><span style={{font:'400 12.5px/1.5 var(--font)',color:'var(--ink)'}}>Send a connection request to <b>{COACH}</b> (Health Flo Coach). The coach sees nothing until they accept, and then only what you allowed.</span></label>
          :<div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>No coach connection: the permission “Sharing with a coach” was not given. You can give it later under Family &amp; permissions.</div>}
        <div style={{borderTop:'1px solid var(--line)',paddingTop:10,font:'400 12.5px/1.6 var(--font)',color:'var(--ink)'}}>
          <div style={lbl}>Summary</div>
          {k.name}, {age} · {k.sport}{k.activity?' · '+k.activity:''} · {rule.name}<br/>Guardian: {k.g.name} ({k.g.rel}) · verification {k.g.method==='staff'?'checked in person':'pending'}<br/>
          Permissions given: {PERMS.filter(p=>k.c[p.key]&&k.c[p.key].g&&(agreeBy(rule,age,p.key)!=='both'||k.c[p.key].a)).map(p=>p.title).join(', ')||'none'}
        </div>
      </div>}

      {s===5&&<div style={{...card,textAlign:'center',padding:24}}>
        <div style={{font:'800 18px/1.3 var(--font)',color:'var(--ink)'}}>{k.name.split(' ')[0]}’s athlete profile is ready</div>
        <div style={{font:'400 13px/1.5 var(--font)',color:'var(--faint)',margin:'8px 0 16px'}}>{(Y.get(k.id)||{}).coach&&Y.get(k.id).coach.status==='pending'?'The coach request is waiting for '+COACH+'. ':''}Permissions can be reviewed at any time under Family &amp; permissions.</div>
        <button style={{...btn,width:'100%'}} onClick={()=>onDone(k.id)}>Open the athlete profile</button>
      </div>}

      {s<5&&<div style={{display:'flex',gap:10,marginTop:14}}>
        {s>0&&<button style={ghost} onClick={()=>setS(s-1)}>Back</button>}
        {!(s===1&&bd==='adult')&&<button disabled={!ok} style={{...btn,flex:1,opacity:ok?1:.45,cursor:ok?'pointer':'default'}} onClick={()=>s===4?finish():setS(s+1)}>{s===4?'Create athlete profile':'Continue'}</button>}
      </div>}
      {s===3&&!ok&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'#92400e',marginTop:8}}>The required permission “Account and personal data” is needed to continue.</div>}
    </div>
    <style>{'@media(max-width:560px){.yt-2{grid-template-columns:1fr!important}.yt-step{display:none}}'}</style>
  </div>;
}

/* ── Family & permissions (guardian and athlete) ── */
function Permissions({athId,viewer}){
  useY();const k=Y.get(athId);const [confirm,setConfirm]=useState(null),[req,setReq]=useState('');
  if(!k)return <div className="card" style={{padding:16}}>No young-athlete profile.</div>;
  const age=ageOf(k.dob),bd=band(age),rule=ruleFor(k.country),g=k.guardian||{},isG=viewer==='guardian';
  const canEdit=isG||(bd==='teen');const sees=Y.coachSees(k),t18=turns18(k.dob);
  const setPerm=(p,status)=>{Y.update(k.id,x=>({consents:{...x.consents,[p]:{...Y.consent(x,p),status,at:now(),by:isG?'guardian':'athlete'}}}),{perm:p,action:status==='given'?'given':status==='waiting'?'given by '+(isG?'guardian':'athlete')+', waiting for the other':'withdrawn',by:isG?'guardian':'athlete'});setConfirm(null);};
  const giveOrWithdraw=p=>{const c=Y.consent(k,p.key),by=agreeBy(rule,age,p.key);
    if(c.status==='given')return setConfirm(p);
    if(by==='both'){const me=isG?'g':'a',other=isG?'a':'g';const pend=c.pend||{};if(pend[other]){setPerm(p.key,'given');}else{Y.update(k.id,x=>({consents:{...x.consents,[p.key]:{...c,status:'waiting',pend:{[me]:true},at:now()}}}),{perm:p.key,action:'given by '+(isG?'guardian':'athlete')+', waiting for the other',by:isG?'guardian':'athlete'});}return;}
    if(by==='guardian'&&!isG)return;setPerm(p.key,'given');};
  const H=({children,sub})=><div style={{marginBottom:10}}><div className="card-title">{children}</div>{sub&&<div style={{font:'400 12px/1.45 var(--font)',color:'var(--faint)',marginTop:3}}>{sub}</div>}</div>;
  const box={background:'var(--surface)',border:'1px solid var(--line)',borderRadius:14,padding:16};
  return <div style={{display:'flex',flexDirection:'column',gap:12}}>
    <div style={{...box,display:'flex',gap:14,flexWrap:'wrap',alignItems:'center'}}>
      <div style={{flex:'1 1 220px'}}><div style={{font:'800 17px/1.3 var(--font)',color:'var(--ink)'}}>{k.name}</div><div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>{age} years · {k.sport}{k.team?' · '+k.team:''} · {rule.name}</div></div>
      <Tag c={[0,'var(--t-600)','var(--t-50)']}>{BAND[bd][0]}</Tag>
      <div style={{font:'400 12px/1.5 var(--font)',color:'var(--ink)'}}>Guardian: <b>{g.name}</b> ({g.rel}) <Tag c={[0,...VER[g.status].slice(1)]}>{VER[g.status][0]}</Tag>{g.status==='pending'&&<div style={{color:'var(--faint)',fontSize:11}}>Waiting for the guardian to confirm by {g.email?'email':'SMS'}.</div>}</div>
    </div>
    {!isG&&bd==='child'&&<div style={{...box,background:'var(--t-50)',font:'400 12.5px/1.5 var(--font)',color:'var(--ink)'}}>Your profile is managed by {g.name}. Ask them if you want something changed.</div>}

    <div style={box}><H sub={'Rules used: '+rule.name+' ('+rule.status.toLowerCase()+'). '+(isG?'You are viewing as guardian.':'You are viewing as the athlete.')}>Active permissions</H>
      {PERMS.map(p=>{const c=Y.consent(k,p.key),by=agreeBy(rule,age,p.key),S=c.status==='waiting'&&(c.pend||{}).a?['Waiting for guardian','#92400e','#fef3c7']:STAT[c.status]||STAT['not-given'];const mine=isG?by!=='athlete':(by!=='guardian');
        return <div key={p.key} style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap',padding:'10px 0',borderTop:'1px solid var(--line)'}}>
          <div style={{flex:'1 1 220px'}}><div style={{font:'600 13px/1.3 var(--font)',color:'var(--ink)'}}>{p.title} {p.req&&<span style={{font:'400 11px/1 var(--font)',color:'var(--faint)'}}>· required</span>}</div><div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)'}}>{AGREE[by]}{c.at?' · last change '+fmtDT(c.at):''}</div></div>
          <Tag c={[0,...S.slice(1)]}>{S[0]}</Tag>
          {canEdit&&mine&&!(p.req&&c.status==='given')&&<button style={ghost} disabled={c.status==='waiting'&&!!(c.pend||{})[isG?'g':'a']} onClick={()=>giveOrWithdraw(p)}>{c.status==='given'?'Withdraw':c.status==='waiting'&&(c.pend||{})[isG?'g':'a']?'Waiting…':'Give'}</button>}
          {p.req&&c.status==='given'&&isG&&<span style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',flex:'1 1 100%'}}>Withdrawing this closes the profile. Ask Health Flo support to delete the account.</span>}
        </div>;})}
      {confirm&&<div role="alertdialog" aria-label="Confirm withdrawal" style={{marginTop:10,background:'#fef3c7',borderRadius:10,padding:12,font:'400 12.5px/1.5 var(--font)',color:'#92400e'}}>Withdraw “{confirm.title}”? {confirm.key==='coach'?'The coach loses access straight away.':'Data already shared stays in the history but is no longer used for this purpose.'}
        <div style={{display:'flex',gap:8,marginTop:8}}><button style={{...btn,background:'#b45309'}} onClick={()=>setPerm(confirm.key,'withdrawn')}>Withdraw</button><button style={ghost} onClick={()=>setConfirm(null)}>Keep</button></div></div>}
    </div>

    <div style={box}><H sub="Everyone who can see this athlete’s information and why.">Who can see what</H>
      <div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse',font:'400 12px/1.4 var(--font)'}}><thead><tr>{['Who','Training','Health','Sensitive medical','Guardian contact'].map(h=><th key={h} style={{...lbl,textAlign:'left',padding:'6px 6px',borderBottom:'1px solid var(--line)'}}>{h}</th>)}</tr></thead><tbody>
        {[[k.name+' (athlete)',true,Y.allowed(k,'health'),Y.allowed(k,'labs')&&bd!=='child',true],[g.name+' (guardian)',true,Y.allowed(k,'health'),Y.allowed(k,'labs'),true],
          [(k.coach&&k.coach.name||'Coach')+' ('+(CO[(k.coach||{}).status||'none'][0].toLowerCase())+')',sees.training,sees.wellbeing,false,sees.contact]].map(r=><tr key={r[0]}><td style={{padding:'7px 6px',borderBottom:'1px solid var(--line)',fontWeight:600}}>{r[0]}</td>{r.slice(1).map((v,i)=><td key={i} style={{padding:'7px 6px',borderBottom:'1px solid var(--line)',color:v?'#065f46':'var(--faint)'}}>{v?'Yes':'No'}</td>)}</tr>)}
      </tbody></table></div>
      {bd==='child'&&<div style={{font:'400 11px/1.4 var(--font)',color:'var(--faint)',marginTop:6}}>For children under 13, lab results are shown to the guardian, not in the child’s own view.</div>}
    </div>

    <div style={box}><H sub="Coach access needs the coach permission, an accepted request, and your choices below.">Coach connection</H>
      <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap',font:'400 12.5px/1.5 var(--font)',color:'var(--ink)'}}>{k.coach&&k.coach.name?<><b>{k.coach.name}</b> · {k.coach.team||k.team}</>:'No coach'}<Tag c={[0,...CO[(k.coach||{}).status||'none'].slice(1)]}>{CO[(k.coach||{}).status||'none'][0]}</Tag>
        {canEdit&&Y.allowed(k,'coach')&&(!k.coach||['none','declined','ended'].includes(k.coach.status))&&<button style={ghost} onClick={()=>Y.update(k.id,{coach:{name:COACH,team:k.team,status:'pending',at:now()}},{action:'coach connection requested ('+COACH+')',by:isG?'guardian':'athlete'})}>Send request to {COACH}</button>}
        {canEdit&&k.coach&&['pending','accepted'].includes(k.coach.status)&&<button style={ghost} onClick={()=>Y.update(k.id,{coach:{...k.coach,status:'ended',at:now()}},{action:'coach connection ended',by:isG?'guardian':'athlete'})}>End connection</button>}
      </div>
      {isG&&<div style={{marginTop:10}}>{[['training','Training information'],['wellbeing','Daily check-ins and soreness'],['contact','Guardian contact details']].map(([sk,t])=>{const en=sk!=='wellbeing'||Y.allowed(k,'health');
        return <label key={sk} style={{display:'flex',gap:8,alignItems:'center',font:'400 12.5px/1.4 var(--font)',color:en?'var(--ink)':'var(--faint)',marginBottom:4}}><input type="checkbox" disabled={!en} checked={!!(k.scope||{})[sk]&&en} onChange={e=>Y.update(k.id,x=>({scope:{...x.scope,[sk]:e.target.checked}}),{action:'coach can '+(e.target.checked?'now':'no longer')+' see: '+t.toLowerCase(),by:'guardian'})} style={{accentColor:'var(--t-500)'}}/>{t}{!en&&' (needs the health permission)'}</label>;})}</div>}
      {!isG&&bd==='teen'&&<div style={{marginTop:10,display:'flex',gap:8,flexWrap:'wrap'}}><input aria-label="Access change request" style={{...inp,flex:'1 1 200px'}} placeholder="Ask your guardian for a change, e.g. let the coach see my soreness" value={req} onChange={e=>setReq(e.target.value)}/><button style={ghost} disabled={!req.trim()} onClick={()=>{Y.update(k.id,{},{action:'access change requested: '+req.trim(),by:'athlete'});setReq('');}}>Send request</button></div>}
    </div>

    <div style={box}><H sub={t18?'Turns 18 on '+fmtD(t18)+'.':''}>Becoming an adult</H>
      {age>=18?<><div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--ink)',marginBottom:8}}>{k.name.split(' ')[0]} is 18. The account can move to an independent adult account: guardian access ends and every optional permission is asked again from the athlete.</div>
        {!isG&&<button style={btn} onClick={()=>Y.update(k.id,x=>({adult:true,guardian:{...x.guardian,access:'ended'},consents:Object.fromEntries(PERMS.map(p=>[p.key,p.req?{...x.consents[p.key],by:'athlete',at:now()}:{status:'not-given',at:now(),by:'athlete'}])),coach:x.coach&&x.coach.status==='accepted'?{...x.coach,status:'pending',at:now()}:x.coach}),{action:'moved to independent adult account',by:'athlete'})}>Move to my own adult account</button>}</>
        :<div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--ink)'}}>On their 18th birthday the athlete is asked to take over the account. Guardian access then ends, optional permissions are asked again from the athlete, and the coach connection must be confirmed by the athlete.</div>}
    </div>

    <div style={box}><H sub="Every change, with date, time and who made it.">Consent history</H>
      <div style={{maxHeight:260,overflowY:'auto'}}>{(k.history||[]).slice().reverse().map((h,i)=><div key={i} style={{display:'flex',gap:10,padding:'6px 0',borderTop:i?'1px solid var(--line)':'none',font:'400 12px/1.4 var(--font)'}}><span style={{color:'var(--faint)',minWidth:130}}>{fmtDT(h.at)}</span><span style={{color:'var(--ink)'}}>{h.perm?<b>{(PERMS.find(p=>p.key===h.perm)||{}).title}: </b>:null}{h.action} <span style={{color:'var(--faint)'}}>· {h.by}</span></span></div>)}</div>
    </div>
    <div style={{font:'400 11px/1.5 var(--font)',color:'var(--faint)'}}>Stored on this device only. Country rules are a draft for legal review. Health Flo does not give medical diagnoses.</div>
  </div>;
}

/* ── Coach: youth athletes ── */
function CoachYouth(){
  useY();const kids=Y.list().filter(k=>k.coach&&k.coach.name===COACH&&['pending','accepted'].includes(k.coach.status));
  const [open,setOpen]=useState(null),[note,setNote]=useState('');
  const pend=kids.filter(k=>k.coach.status==='pending'),acc=kids.filter(k=>k.coach.status==='accepted');
  const FS=window.FloStore;
  const box={background:'var(--surface)',border:'1px solid var(--line)',borderRadius:14,padding:16};
  return <div style={{display:'flex',flexDirection:'column',gap:12}}>
    <div style={{...box,display:'flex',gap:8,flexWrap:'wrap',alignItems:'center'}}><span style={{font:'400 12.5px/1.5 var(--font)',color:'var(--ink)',flex:'1 1 260px'}}>Young athletes connected by a parent or guardian. You only see what the guardian allowed.</span>
      {Object.entries(CATS).filter(([c])=>c!=='optional').map(([c,v])=><Tag key={c} c={[0,v[1],v[2]]}>{v[0]}</Tag>)}</div>
    {pend.length>0&&<div style={box}><div className="card-title" style={{marginBottom:8}}>Connection requests</div>
      {pend.map(k=><div key={k.id} style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap',padding:'8px 0',borderTop:'1px solid var(--line)'}}>
        <div style={{flex:'1 1 220px',font:'400 12.5px/1.4 var(--font)'}}><b>{k.name}</b>, {ageOf(k.dob)} · {k.sport} · {k.coach.team||k.team}<div style={{color:'var(--faint)',fontSize:11.5}}>Sent by {k.guardian.rel.toLowerCase()} {k.guardian.name} · {fmtDT(k.coach.at)}</div></div>
        <button style={btn} onClick={()=>Y.update(k.id,{coach:{...k.coach,status:'accepted',accAt:now()}},{action:'coach accepted the connection',by:COACH})}>Accept</button>
        <button style={ghost} onClick={()=>Y.update(k.id,{coach:{...k.coach,status:'declined',at:now()}},{action:'coach declined the connection',by:COACH})}>Decline</button></div>)}</div>}
    <div style={box}><div className="card-title" style={{marginBottom:8}}>Youth athletes</div>
      {!acc.length&&<div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>No connected young athletes yet. A parent or guardian sends the request from Health Flo.</div>}
      <div style={{overflowX:'auto'}}>{acc.length>0&&<table className="yt-tbl" style={{width:'100%',borderCollapse:'collapse',font:'400 12.5px/1.4 var(--font)',minWidth:640}}>
        <thead><tr>{['Athlete','Age','Team','Consent','Your access','Today’s check-in','Soreness'].map(h=><th key={h} style={{...lbl,textAlign:'left',padding:'6px',borderBottom:'1px solid var(--line)'}}>{h}</th>)}</tr></thead>
        <tbody>{acc.map(k=>{const s=Y.coachSees(k),ci=s.wellbeing&&FS?FS.today(k.id):null,ok=Y.allowed(k,'coach');
          const areas=ci&&ci.areas&&ci.areas.length?ci.areas.map(a=>a.area+' '+a.sev+'/10').join(', '):ci?(ci.sore?'General '+ci.sore+'/5':'None'):null;
          return <React.Fragment key={k.id}><tr onClick={()=>setOpen(open===k.id?null:k.id)} style={{cursor:'pointer',background:open===k.id?'var(--t-50)':'none'}}>
            <td style={{padding:'8px 6px',borderBottom:'1px solid var(--line)',fontWeight:700,color:'var(--t-600)'}}>{k.name}</td>
            <td style={{padding:'8px 6px',borderBottom:'1px solid var(--line)'}}>{ageOf(k.dob)}</td>
            <td style={{padding:'8px 6px',borderBottom:'1px solid var(--line)'}}>{k.coach.team||k.team||'–'}</td>
            <td style={{padding:'8px 6px',borderBottom:'1px solid var(--line)'}}><Tag c={[0,...VER[k.guardian.status].slice(1)]}>{k.guardian.status==='verified'?'Guardian verified':'Guardian pending'}</Tag></td>
            <td style={{padding:'8px 6px',borderBottom:'1px solid var(--line)',fontSize:11.5}}>{[s.training&&'Training',s.wellbeing&&'Check-ins',s.contact&&'Contact'].filter(Boolean).join(', ')||'None'}</td>
            <td style={{padding:'8px 6px',borderBottom:'1px solid var(--line)'}}>{s.wellbeing?(ci?'Done':'Not yet'):<span style={{color:'var(--faint)'}}>Not shared</span>}</td>
            <td style={{padding:'8px 6px',borderBottom:'1px solid var(--line)'}}>{s.wellbeing?(areas||'No check-in'):<span style={{color:'var(--faint)'}}>Not shared</span>}</td></tr>
          {open===k.id&&<tr><td colSpan={7} style={{padding:'10px 6px 14px',borderBottom:'1px solid var(--line)'}}>
            <div className="yt-2" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              <div><div style={{...lbl,color:CATS.training[1]}}>Training information</div>{s.training?<div style={{font:'400 12.5px/1.5 var(--font)',marginTop:4}}>{k.sport}{k.activity?' · '+k.activity:''}<br/>Age group: {BAND[band(ageOf(k.dob))][0]}{FS&&s.wellbeing&&ci&&ci.activity?<><br/>Last session: {ci.activity}{ci.dur?' · '+ci.dur+' min':''}</>:null}</div>:<div style={{color:'var(--faint)',fontSize:12}}>Not shared.</div>}
                <div style={{...lbl,color:CATS.health[1],marginTop:10}}>Health information</div>{s.wellbeing?(ci?<div style={{font:'400 12.5px/1.5 var(--font)',marginTop:4}}>Sleep {ci.sleep} h · energy {ci.energy}/5 · mood {ci.mood}/5{ci.note?<><br/>“{ci.note}”</>:null}</div>:<div style={{fontSize:12,color:'var(--faint)'}}>No check-in today.</div>):<div style={{color:'var(--faint)',fontSize:12}}>Not shared by the guardian.</div>}
                <div style={{...lbl,color:CATS.sensitive[1],marginTop:10}}>Sensitive medical information</div><div style={{color:'var(--faint)',fontSize:12}}>Lab results, medications and medical history are not shared with coaches.</div>
                <div style={{...lbl,color:CATS.personal[1],marginTop:10}}>Guardian-controlled information</div>{s.contact?<div style={{font:'400 12.5px/1.5 var(--font)'}}>{k.guardian.name} ({k.guardian.rel}) · {k.guardian.phone||k.guardian.email}</div>:<div style={{color:'var(--faint)',fontSize:12}}>Not shared.</div>}</div>
              <div><div style={lbl}>Individual session adjustments</div>
                {(k.adj||[]).slice().reverse().map((a,i)=><div key={i} style={{font:'400 12px/1.45 var(--font)',padding:'5px 0',borderBottom:'1px solid var(--line)'}}><span style={{color:'var(--faint)'}}>{fmtDT(a.at)}</span><br/>{a.text}</div>)}
                {s.training?<div style={{display:'flex',gap:6,marginTop:6}}><input aria-label="Session adjustment" style={inp} placeholder="e.g. lighter sprint volume this week" value={note} onChange={e=>setNote(e.target.value)}/><button style={ghost} disabled={!note.trim()} onClick={()=>{Y.update(k.id,x=>({adj:[...(x.adj||[]),{at:now(),text:note.trim(),by:COACH}]}));setNote('');}}>Add</button></div>:<div style={{color:'var(--faint)',fontSize:12}}>Needs training access.</div>}
                {!ok&&<div style={{color:'#991b1b',fontSize:12,marginTop:6}}>The guardian withdrew coach sharing.</div>}</div>
            </div></td></tr>}</React.Fragment>;})}</tbody></table>}</div>
    </div>
    <style>{'@media(max-width:560px){.yt-2{grid-template-columns:1fr!important}}'}</style>
  </div>;
}

window.FloYouth=Y;Object.assign(window,{YouthRegister:Register,YouthPermissions:Permissions,CoachYouth});
})();
