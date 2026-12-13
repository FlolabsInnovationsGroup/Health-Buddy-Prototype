(function(){
const {useState,useEffect,useRef}=React;
const SEV=v=>v>=7?['Severe','#dc2626']:v>=4?['Moderate','#f97316']:['Mild','#f5b82e'];
const NEUTRAL='#9fb2b8';
const FATB=[['Energized',0,2],['Slightly fatigued',3,4],['Moderate fatigue',5,6],['Very fatigued',7,8],['Extreme fatigue',9,10]];
const LOADL={Baseball:'pitches',Softball:'pitches',Basketball:'sprints / jumps',Soccer:'sprints',Track:'miles'};
function latestAreas(id){
  const es=FloStore.entries(id).slice().reverse();
  const e=es.find(x=>(x.areas&&x.areas.some(a=>a.area))||x.area);
  if(!e)return null;
  const areas=(e.areas&&e.areas.length?e.areas:[{area:e.area,sev:e.areaSore||3}]).filter(a=>a.area);
  return {e,areas};
}
const CONN={'Neck':['Shoulder','Upper back','Chest'],'Shoulder':['Neck','Chest','Upper back','Arm / elbow'],'Upper back':['Neck','Shoulder','Lower back'],'Chest':['Neck','Shoulder','Core'],'Arm / elbow':['Shoulder','Wrist / hand'],'Wrist / hand':['Arm / elbow'],'Core':['Chest','Lower back','Hip / groin'],'Lower back':['Upper back','Core','Hip / groin'],'Hip / groin':['Core','Lower back','Quad','Hamstring'],'Quad':['Hip / groin','Knee'],'Hamstring':['Hip / groin','Lower back','Knee'],'Knee':['Quad','Hamstring','Calf / shin'],'Calf / shin':['Knee','Ankle'],'Ankle':['Calf / shin','Foot'],'Foot':['Ankle','Calf / shin']};
const MUS='#b4766d',TEND='#e6d8bf',BONE='#e9e1cf',UNDER='#6f4540',SKIN='#d6b9a4';
function buildBody(THREE,scene){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),meshes=[],all=[];
  const mk=(geo,col,area,o={})=>{const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,roughness:o.rough==null?.62:o.rough,metalness:.02,emissive:0x000000}));m.userData={area:area||null,base:col,layer:o.layer||'m',leg:!!o.leg};if(o.pos)m.position.set(...o.pos);if(o.rot)m.rotation.set(...o.rot);if(o.sc)m.scale.set(...o.sc);scene.add(m);all.push(m);if(area)meshes.push(m);return m;};
  const ell=(p,s,col,area,o={})=>mk(new THREE.SphereGeometry(1,22,16),col,area,{...o,pos:p,sc:s});
  const spin=(p0,p1,r0,rm,r1,col,area,o={})=>{
    const A=V(...p0),B=V(...p1),d=B.clone().sub(A),len=d.length(),pts=[];
    for(let i=0;i<=18;i++){const t=i/18,cap=Math.sqrt(Math.min(1,t/.14,(1-t)/.14)),rr=(r0+(r1-r0)*t+(rm-(r0+r1)/2)*Math.sin(Math.PI*t))*cap;pts.push(new THREE.Vector2(Math.max(.0015,rr),t*len));}
    const m=mk(new THREE.LatheGeometry(pts,18),col,area,o);m.position.copy(A);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;
  };
  const B=(o={})=>({layer:'b',rough:.5,...o}),U=(o={})=>({under:1,...o}),L=(o={})=>({leg:1,...o});
  // ---- underlay (fills gaps between muscles)
  const tp=[[0,.88],[.115,.88],[.165,.97],[.15,1.05],[.13,1.14],[.145,1.25],[.18,1.38],[.18,1.46],[.15,1.53],[.07,1.575],[0,1.58]].map(p=>new THREE.Vector2(p[0],p[1]));
  mk(new THREE.LatheGeometry(tp,32),UNDER,null).scale.z=.58;
  ell([0,1.77,0],[.092,.108,.1],SKIN,null);ell([0,1.7,.035],[.06,.045,.055],SKIN,null);
  spin([0,1.54,0],[0,1.68,0],.048,.044,.04,UNDER,null);
  // ---- trunk muscles (center)
  ell([0,1.45,-.07],[.17,.12,.03],MUS,'Upper back');
  spin([0,1.5,.095],[0,1.28,.1],.012,.012,.012,TEND,null);
  ell([0,1.12,.1],[.006,.14,.006],TEND,null);
  [1.23,1.15,1.07,.99].forEach(y=>[-1,1].forEach(sd=>ell([sd*.034,y,.078],[.032,.036,.022],MUS,'Core')));
  ell([0,1.12,-.075],[.12,.085,.035],MUS,'Lower back');
  [-1,1].forEach(sd=>{
    const S=[sd*.2,1.47,0],E=[sd*.28,1.17,0],W=[sd*.3,.93,.02],H=[sd*.09,.92,0],K=[sd*.095,.5,.01],A=[sd*.095,.1,0];
    // under limbs
    spin([sd*.225,1.46,0],E,.04,.042,.034,UNDER,null);spin(E,W,.034,.036,.026,UNDER,null);
    spin(H,K,.07,.075,.05,UNDER,null,L());spin(K,A,.045,.05,.028,UNDER,null,L());
    // neck, chest, back
    spin([sd*.045,1.66,0],[sd*.03,1.55,.04],.014,.017,.013,MUS,'Neck');
    ell([sd*.085,1.41,.085],[.095,.07,.04],MUS,'Chest',{rot:[0,0,sd*.35]});
    [0,1,2].forEach(k=>ell([sd*.145,1.31-k*.04,.04],[.03,.025,.03],MUS,'Chest'));
    spin([sd*.03,1.58,-.03],[sd*.19,1.5,-.015],.03,.036,.028,MUS,'Upper back');
    ell([sd*.1,1.27,-.075],[.07,.14,.03],MUS,'Upper back',{rot:[0,0,sd*.25]});
    ell([sd*.1,1.43,-.088],[.06,.045,.02],MUS,'Upper back');
    spin([sd*.035,1.46,-.085],[sd*.035,1.3,-.08],.02,.026,.02,MUS,'Upper back');
    spin([sd*.035,1.3,-.08],[sd*.038,1.0,-.068],.02,.028,.02,MUS,'Lower back');
    ell([sd*.125,1.14,.045],[.045,.1,.05],MUS,'Core',{rot:[0,0,-sd*.2]});
    // shoulder
    ell(S,[.072,.066,.07],MUS,'Shoulder');
    spin([sd*.2,1.52,.03],[sd*.235,1.38,.03],.034,.04,.026,MUS,'Shoulder');spin([sd*.215,1.52,0],[sd*.245,1.38,0],.04,.046,.03,MUS,'Shoulder');spin([sd*.2,1.52,-.03],[sd*.235,1.38,-.03],.034,.04,.026,MUS,'Shoulder');
    // arm
    spin([sd*.235,1.45,.032],[sd*.28,1.2,.035],.028,.04,.022,MUS,'Arm / elbow');
    spin([sd*.225,1.45,-.032],[sd*.28,1.18,-.03],.03,.044,.026,MUS,'Arm / elbow');
    ell(E,[.038,.038,.038],TEND,'Arm / elbow');
    spin([sd*.285,1.2,.022],[sd*.3,.95,.03],.034,.041,.016,MUS,'Arm / elbow');spin([sd*.285,1.2,-.02],[sd*.3,.95,.015],.03,.037,.015,MUS,'Arm / elbow');spin([sd*.31,1.2,0],[sd*.318,1.0,0],.018,.022,.012,MUS,'Arm / elbow');
    ell([sd*.31,.87,.03],[.034,.052,.02],TEND,'Wrist / hand');
    [-2,-1,0,1].forEach(i=>spin([sd*.31+(i+.5)*sd*.013,.82,.03],[sd*.31+(i+.5)*sd*.015,.74-(i===0||i===-1?.015:0),.03],.007,.008,.005,TEND,'Wrist / hand'));
    spin([sd*.34,.86,.035],[sd*.358,.79,.04],.008,.009,.006,TEND,'Wrist / hand');
    // hips
    ell([sd*.08,.93,-.08],[.09,.095,.065],MUS,'Hip / groin');ell([sd*.14,1.0,-.04],[.05,.05,.04],MUS,'Hip / groin');
    spin([sd*.04,1.0,.04],[sd*.07,.86,.04],.02,.025,.02,MUS,'Hip / groin');spin([sd*.045,.88,.02],[sd*.08,.62,0],.035,.045,.022,MUS,'Hip / groin');
    // quads
    spin([sd*.09,.9,.045],[sd*.095,.54,.045],.034,.046,.028,MUS,'Quad',L());spin([sd*.125,.88,.018],[sd*.12,.52,.022],.034,.05,.03,MUS,'Quad',L());spin([sd*.07,.76,.034],[sd*.085,.52,.038],.022,.04,.028,MUS,'Quad',L());spin([sd*.13,.95,.05],[sd*.06,.5,.035],.011,.014,.011,MUS,'Quad',L());
    // hamstrings
    spin([sd*.115,.88,-.036],[sd*.11,.53,-.03],.03,.045,.025,MUS,'Hamstring',L());spin([sd*.075,.88,-.042],[sd*.085,.53,-.03],.028,.04,.022,MUS,'Hamstring',L());spin([sd*.095,.88,-.05],[sd*.097,.53,-.04],.026,.038,.02,MUS,'Hamstring',L());
    // knee
    ell([sd*.095,.5,.005],[.05,.045,.05],TEND,'Knee',L());
    // calf
    spin([sd*.08,.49,-.036],[sd*.09,.22,-.026],.03,.05,.016,MUS,'Calf / shin',L());spin([sd*.112,.49,-.036],[sd*.1,.22,-.026],.028,.046,.016,MUS,'Calf / shin',L());
    spin([sd*.095,.42,-.01],[sd*.095,.16,-.02],.03,.04,.02,MUS,'Calf / shin',L());spin([sd*.105,.46,.04],[sd*.095,.14,.04],.022,.03,.014,MUS,'Calf / shin',L());
    spin([sd*.095,.22,-.03],[sd*.095,.065,-.03],.016,.017,.01,TEND,'Ankle',L());
    ell([sd*.095,.09,.0],[.04,.028,.036],TEND,'Ankle',L());
    ell([sd*.095,.035,.06],[.04,.03,.1],SKIN,'Foot',L());
    [0,1,2,3,4].forEach(i=>ell([sd*(.075+i*.0095),.025,.15],[.009,.01,.016],SKIN,'Foot',L()));
    // ---- skeleton
    ell([sd*.02,1.53,.04],[.012,.012,.012],BONE,'Shoulder',B());spin([sd*.02,1.53,.04],[sd*.19,1.5,0],.008,.011,.009,BONE,'Shoulder',B());
    ell([sd*.11,1.4,-.088],[.055,.075,.012],BONE,'Shoulder',B({rot:[0,0,sd*.15]}));ell([sd*.195,1.5,-.01],[.03,.01,.02],BONE,'Shoulder',B());
    ell(S,[.024,.024,.024],BONE,'Shoulder',B());
    spin(S,E,.014,.017,.016,BONE,'Arm / elbow',B());ell(E,[.027,.024,.024],BONE,'Arm / elbow',B());
    spin([sd*.28,1.17,.01],[sd*.305,.93,.035],.009,.011,.008,BONE,'Arm / elbow',B());spin([sd*.285,1.17,-.01],[sd*.295,.93,.01],.008,.01,.007,BONE,'Arm / elbow',B());
    ell([sd*.3,.92,.02],[.024,.016,.016],BONE,'Wrist / hand',B());
    [-2,-1,0,1].forEach(i=>{const x0=sd*.3+(i+.5)*sd*.011;spin([x0,.9,.025],[x0+(i+.5)*sd*.002,.8,.03],.006,.007,.006,BONE,'Wrist / hand',B());spin([x0,.8,.03],[x0+(i+.5)*sd*.003,.74,.03],.005,.005,.004,BONE,'Wrist / hand',B());});
    spin([sd*.32,.9,.03],[sd*.35,.8,.04],.007,.008,.006,BONE,'Wrist / hand',B());
    ell([sd*.115,1.0,-.01],[.075,.07,.022],BONE,'Hip / groin',B({rot:[.3,sd*.5,0]}));ell([sd*.03,.89,.05],[.03,.02,.015],BONE,'Hip / groin',B());ell([sd*.075,.88,.02],[.028,.04,.02],BONE,'Hip / groin',B());
    ell(H,[.03,.03,.03],BONE,'Hip / groin',B(L()));spin(H,[sd*.125,.87,0],.014,.014,.014,BONE,'Hip / groin',B(L()));
    spin(H,K,.02,.022,.03,BONE,'Quad',B(L()));ell([sd*.095,.5,.004],[.04,.03,.034],BONE,'Knee',B(L()));ell([sd*.095,.5,.05],[.026,.032,.014],BONE,'Knee',B(L()));
    spin([sd*.095,.49,.01],[sd*.095,.1,0],.028,.017,.022,BONE,'Calf / shin',B(L()));spin([sd*.125,.48,-.01],[sd*.12,.09,-.01],.009,.009,.012,BONE,'Calf / shin',B(L()));
    ell([sd*.095,.07,-.02],[.028,.03,.04],BONE,'Ankle',B(L()));ell([sd*.095,.07,.02],[.028,.026,.03],BONE,'Ankle',B(L()));
    [0,1,2,3,4].forEach(i=>spin([sd*(.075+i*.0095),.03,.07],[sd*(.075+i*.0095),.025,.14],.006,.007,.005,BONE,'Foot',B(L())));
    // ribs
    for(let i=0;i<10;i++){const k=Math.sin((i+.6)/10*Math.PI*.9),a=.095+.07*k,b=.062+.04*k,y0=1.5-i*.036,pts=[];
      for(let j=0;j<=14;j++){const f=.32+(Math.PI-.62)*j/14;pts.push(V(sd*a*Math.sin(f),y0-.035*j/14,.012-b*Math.cos(f)));}
      mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.0055,6,false),BONE,'Chest',B());}
  });
  // spine + skull + sacrum
  ell([0,1.77,0],[.088,.105,.096],BONE,'Neck',B());ell([0,1.71,.03],[.056,.04,.05],BONE,'Neck',B());
  for(let i=0;i<24;i++){const y=1.66-i*.029,z=-.04-.02*Math.sin(Math.min(1,Math.max(0,(1.62-y)/.62))*Math.PI),area=i<7?'Neck':i<19?'Upper back':'Lower back',sz=.014+.007*Math.min(i,20)/20;ell([0,y,z],[sz*1.15,.011,sz],BONE,area,B());}
  ell([0,.93,-.052],[.042,.06,.024],BONE,'Hip / groin',B());
  const ma=meshes;
  return {meshes:ma,all};
}
function areasOn(id,d){const e=FloStore.entries(id).find(x=>x.date===d);if(!e)return {e:null,areas:[]};const areas=(e.areas&&e.areas.length?e.areas:e.area?[{area:e.area,sev:e.areaSore||3}]:[]).filter(x=>x.area);return {e,areas};}
const OA=window.OrganAtlas||{organs:{}};
function AnatomyView({mode,athletes,ath,onNav,pickId,onBack}){
  useStore();
  const isCoach=mode==='athletic',isSelf=mode==='personal';
  const [selId,setSelId]=useState(()=>{if(!isCoach)return ath.id;if(pickId!=null)return pickId;const f=athletes.find(a=>latestAreas(a.id));return (f||athletes[0]).id;});
  const subj=isCoach?(athletes.find(a=>a.id===selId)||athletes[0]):ath;
  const T0=offD0();
  const [mineAll,setMineAll]=useState(()=>{try{const o=JSON.parse(localStorage.getItem('flo_anat_me'))||{};return Object.keys(o).some(k=>/^\d{4}-/.test(k))?o:(Object.keys(o).length?{[T0]:o}:{});}catch(e){return {};}});
  const [date,setDate]=useState(null),[calOpen,setCalOpen]=useState(false),[cm,setCm]=useState(()=>{const d=new Date();return [d.getFullYear(),d.getMonth()];});
  const viewD=date||T0,editable=isSelf&&viewD===T0;
  const mine=mineAll[viewD]||{};
  const saveMine=m=>{const n={...mineAll,[T0]:m};setMineAll(n);try{localStorage.setItem('flo_anat_me',JSON.stringify(n));}catch(e){}};
  const rep=isSelf?null:date?areasOn(subj.id,date):latestAreas(subj.id);
  const sore={};
  if(isSelf)Object.assign(sore,mine);else if(rep)rep.areas.forEach(a=>sore[a.area]=a.sev);
  const [sel,setSel]=useState(null);
  const [hover,setHover]=useState(null);
  const [layer,setLayer]=useState('muscle');
  const [muscle,setMuscle]=useState(null),[hmus,setHmus]=useState(null); /* individual muscle (model material name), see muscle-atlas.jsx */
  const [gstate,setGstate]=useState('loading');
  const HA=window.HumanAtlas; /* Human Atlas engine (js/human-atlas.jsx); 'muscles'/'organs' = simple view */
  const [view3d,setView3d]=useState(()=>HA&&HA.supported()?'atlas':'muscles'),[organ,setOrgan]=useState(null),[ohover,setOhover]=useState(null),[ostate,setOstate]=useState('idle');
  const panelRef=useRef(null),autoVis=useRef(null);
  const [labTick,setLabTick]=useState(0);
  useEffect(()=>{const f=()=>setLabTick(t=>t+1);window.addEventListener('flo-labs-change',f);return()=>window.removeEventListener('flo-labs-change',f);},[]);
  const [atlas,setAtlas]=useState(null),[astate,setAstate]=useState('idle'),[aVis,setAVis]=useState(()=>HA?HA.ALL:[]),[aSel,setASel]=useState([]),[aPart,setAPart]=useState(null),[aXray,setAXray]=useState(false),[aIso,setAIso]=useState(false),[aFocus,setAFocus]=useState(0),[aHover,setAHover]=useState(null),[rtab,setRtab]=useState('sore'),[narrow,setNarrow]=useState(()=>window.innerWidth<861);
  useEffect(()=>{const f=()=>setNarrow(window.innerWidth<861);window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f);},[]);
  useEffect(()=>{if(view3d!=='atlas'||atlas||!HA)return;let live=true;setAstate('loading');HA.load().then(a=>{if(live){setAtlas(a);setAstate('ok');}}).catch(err=>{console.warn(err);if(live){setAstate('fail');setView3d('muscles');}});return()=>{live=false;};},[view3d]);
  const host=useRef(null),S=useRef({});
  useEffect(()=>{
    if(view3d==='atlas')return; /* simple view only */
    const T=window.THREE;if(!T||!host.current)return;
    const el=host.current,w=()=>el.clientWidth||600,h=()=>el.clientHeight||520;
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,w()/h(),.1,30);
    cam.position.set(0,1.0,4.4);
    let ren;try{ren=new T.WebGLRenderer({antialias:true,alpha:true});}catch(err){setGstate('nogl');return;} /* no WebGL (disabled or unsupported): keep the app running and show a notice */ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ren.setSize(w(),h());el.appendChild(ren.domElement);
    ren.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';
    const ctl=new T.OrbitControls(cam,ren.domElement);ctl.target.set(0,.92,0);ctl.enablePan=false;ctl.enableDamping=true;ctl.minDistance=2.2;ctl.maxDistance=6.5;ctl.maxPolarAngle=Math.PI*.56;ctl.update();
    scene.add(new T.AmbientLight(0xffffff,.55));
    const d1=new T.DirectionalLight(0xffffff,.7);d1.position.set(2,3,3);scene.add(d1);
    const d2=new T.DirectionalLight(0xffffff,.45);d2.position.set(-2,2,-3);scene.add(d2);
    const floor=new T.Mesh(new T.CircleGeometry(.75,64),new T.MeshBasicMaterial({color:0x14b8a6,transparent:true,opacity:.1}));floor.rotation.x=-Math.PI/2;floor.position.y=-.005;scene.add(floor);
    const ring=new T.Mesh(new T.RingGeometry(.74,.76,64),new T.MeshBasicMaterial({color:0x14b8a6,transparent:true,opacity:.35,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;scene.add(ring);
    const bd=buildBody(T,scene),meshes=bd.meshes,ray=new T.Raycaster(),pt=new T.Vector2();
    const GAREA={adductors:'Hip / groin',glute_max:'Hip / groin',glute_med:'Hip / groin',hip_flexors:'Hip / groin',hip_rotators:'Hip / groin',anterior_delt:'Shoulder',lateral_delt:'Shoulder',posterior_delt:'Shoulder',rotator_cuff:'Shoulder',biceps:'Arm / elbow',brachialis:'Arm / elbow',brachioradialis:'Arm / elbow',triceps_lateral:'Arm / elbow',triceps_long:'Arm / elbow',triceps_medial:'Arm / elbow',forearm_extensors:'Arm / elbow',forearm_flexors:'Arm / elbow',hand_muscles:'Wrist / hand',breathing:'Chest',pec_major_lower:'Chest',pec_major_upper:'Chest',serratus_anterior:'Chest',erector_spinae:'Lower back',rhomboids:'Upper back',mid_traps:'Upper back',upper_traps:'Upper back',lower_traps:'Upper back',upper_lats:'Upper back',lower_lats:'Upper back',teres_major:'Upper back',fibularis:'Calf / shin',gastrocnemius:'Calf / shin',soleus:'Calf / shin',tibialis_anterior:'Calf / shin',foot_muscles:'Foot',lateral_hamstrings:'Hamstring',medial_hamstrings:'Hamstring',neck_extensors:'Neck',neck_flexors:'Neck',obliques:'Core',rectus_abdominis:'Core',transverse_abdominis:'Core',rectus_femoris:'Quad',vastus_group:'Quad'};
    const GCTX={body_context:'#cfc9c3',context_bone:'#b9b2a6',context_tendon:'#e3d7c0',context_skin:'#d9d2cb'},LEGA=['Quad','Hamstring','Knee','Calf / shin','Ankle','Foot'],GBASE='#e2dcd5';
    S.current.mode='wait';S.current.areaMus={};
    const ctx=[],organs=[];
    // Organ layer: lazy-loaded the first time Organs is chosen, added under the muscle model's root so it shares its scale and centring.
    const OCOL={brain:'#e9c4c8',hypothalamus:'#d9a0a8',pituitary:'#c98a95',pineal:'#c9a27a',thyroid:'#c0505a',parathyroid:'#e0a040',thymus:'#e8c4a8',heart:'#b8323c',lungs:'#e7a3a8',liver:'#8b3a2e',gallbladder:'#5f8a3a',stomach:'#d98c86',pancreas:'#e3b26a',spleen:'#7d3048',intestines:'#d9a483',kidneys:'#9b3f3a',adrenals:'#e0a040',bladder:'#e8c77a',testes:'#e3c0b0'};
    S.current.loadOrgans=()=>{if(S.current.oload||!S.current.root)return;S.current.oload=true;S.current.setOstate&&S.current.setOstate('loading');
      new T.GLTFLoader().load('assets/models/organs.glb',g=>{try{S.current.root.add(g.scene);
        g.scene.traverse(m=>{if(!m.isMesh)return;let n=m;while(n&&!OCOL[n.name])n=n.parent;const key=n?n.name:m.name,col=OCOL[key]||'#c98a8a',lung=key==='lungs'||key==='brain'; /* see-through organs */
          m.material=new T.MeshStandardMaterial({color:col,roughness:.5,metalness:.03,side:T.DoubleSide,emissive:0x000000,transparent:true,opacity:lung?(key==='brain'?.35:.5):1,depthWrite:!lung});
          m.renderOrder=lung?3:2;m.userData={organ:key,base:col,op:lung?(key==='brain'?.35:.5):1,glass:lung};organs.push(m);});
        S.current.organKeys=organs.map(m=>m.userData.organ);S.current.setOstate&&S.current.setOstate('ok');S.current.pendingFocus&&S.current.focus(S.current.pendingFocus);
      }catch(err){console.error(err);S.current.setOstate&&S.current.setOstate('fail');}},undefined,()=>{S.current.oload=false;S.current.setOstate&&S.current.setOstate('fail');});};
    const finish=ok=>{S.current.mode=ok?'glb':'proc';S.current.setGstate&&S.current.setGstate(ok?'ok':'fail');};
    try{ if(!T.GLTFLoader)throw new Error('no loader');
      new T.GLTFLoader().load('assets/models/muscles.glb',gltf=>{try{
        const root=gltf.scene,pivot=new T.Group();pivot.add(root);scene.add(pivot);S.current.root=root;
        root.updateMatrixWorld(true);let bx=new T.Box3().setFromObject(root);const k=1.85/(bx.max.y-bx.min.y);root.scale.setScalar(k);root.updateMatrixWorld(true);bx=new T.Box3().setFromObject(root);root.position.set(-(bx.min.x+bx.max.x)/2,-bx.min.y,-(bx.min.z+bx.max.z)/2);pivot.updateMatrixWorld(true);
        const cz=n=>{const o=root.getObjectByName(n);return o?new T.Box3().setFromObject(o).getCenter(new T.Vector3()).z:0;};
        if(cz('pec_major_upper')<cz('erector_spinae')){pivot.rotation.y=Math.PI;pivot.updateMatrixWorld(true);}
        root.children.slice().forEach(node=>{const nm=node.name,area=GAREA[nm];node.traverse(m=>{if(!m.isMesh)return;const hasC=!!m.geometry.attributes.color;
          if(area){const mid=m.material&&m.material.name;m.material=new T.MeshStandardMaterial({color:GBASE,roughness:.55,metalness:.02,vertexColors:hasC,side:T.DoubleSide,emissive:0x000000});m.userData={area,base:GBASE,layer:'g',leg:LEGA.includes(area),muscle:mid||null};if(mid){(S.current.areaMus[area]=S.current.areaMus[area]||[]).includes(mid)||S.current.areaMus[area].push(mid);}meshes.push(m);bd.all.push(m);}
          else{const c=GCTX[nm]||'#d0cac3';m.material=new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.02,vertexColors:hasC,side:T.DoubleSide});if(nm==='context_skin'){m.material.transparent=true;m.material.opacity=.3;m.material.depthWrite=false;}m.userData={ctx:true,op:nm==='context_skin'?.3:1};ctx.push(m);m.raycast=()=>{};}});});
        // joint hotspots for knee and ankle (no muscle there)
        const pick=(n,fn)=>{const o=root.getObjectByName(n),pts=[];if(!o)return null;o.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pts.push(v.clone());}});return fn(pts);};
        const side=(pts,sg,dy,low)=>{const s=pts.filter(q=>q.x*sg>0),y0=low?Math.min(...s.map(q=>q.y)):Math.max(...s.map(q=>q.y)),c=s.filter(q=>Math.abs(q.y-y0)<dy),n=c.length||1;return [c.reduce((t,q)=>t+q.x,0)/n,y0,c.reduce((t,q)=>t+q.z,0)/n];};
        [['vastus_group','Knee',.05,.056,.015],['tibialis_anterior','Ankle',.03,.04,.02]].forEach(([n,area,dy,rad,zo])=>[-1,1].forEach(sg=>{const c=pick(n,pts=>side(pts,sg,dy,true));if(!c)return;const mk=new T.Mesh(new T.SphereGeometry(rad,16,12),new T.MeshBasicMaterial({color:0x14b8a6,transparent:true,opacity:0,depthWrite:false,depthTest:false}));mk.position.set(c[0],area==='Ankle'?c[1]+.015:c[1]-.005,c[2]+zo);mk.userData={area,base:'#14b8a6',layer:'g',marker:true,leg:true};mk.renderOrder=5;scene.add(mk);meshes.push(mk);}));
        finish(true);}catch(err){console.error(err);finish(false);}},undefined,()=>finish(false));
    }catch(err){finish(false);}
    const hit=ev=>{const r=ren.domElement.getBoundingClientRect();pt.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pt,cam);
      if(S.current.view3d==='organs'){const oi=ray.intersectObjects(organs,false);if(!oi.length)return null;const nl=oi.find(x=>!x.object.userData.glass);return (oi[0].object.userData.glass&&nl?nl:oi[0]).object;} /* lungs and brain are see-through: prefer the organ behind them */const ly=S.current.layer,vis=meshes.filter(m=>m.visible),gl=S.current.mode==='glb',bn=vis.filter(m=>m.userData.layer==='b'),mu=vis.filter(m=>m.userData.layer==='m');let i=[];if(gl)i=ray.intersectObjects(vis,false);else if(ly==='both'){i=ray.intersectObjects(bn,false);if(!i.length)i=ray.intersectObjects(mu,false);}else i=ray.intersectObjects(vis,false);return i.length?i[0].object:null;};
    let down=null;
    const onDown=e=>{down=[e.clientX,e.clientY];};
    const onUp=e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5){const m=hit(e);if(S.current.view3d==='organs'){if(m)S.current.setOrgan&&S.current.setOrgan(m.userData.organ);}else{S.current.setSel&&S.current.setSel(m?m.userData.area:null);S.current.setMuscle&&S.current.setMuscle(m&&m.userData.muscle||null);}}down=null;};
    const onMove=e=>{const m=hit(e);ren.domElement.style.cursor=m?'pointer':'grab';S.current.hov=m;if(S.current.view3d==='organs')S.current.setOhover&&S.current.setOhover(m?m.userData.organ:null);else{S.current.setHover&&S.current.setHover(m?m.userData.area:null);S.current.setHmus&&S.current.setHmus(m&&m.userData.muscle||null);}};
    ren.domElement.addEventListener('pointerdown',onDown);ren.domElement.addEventListener('pointerup',onUp);ren.domElement.addEventListener('pointermove',onMove);
    const ro=new ResizeObserver(()=>{ren.setSize(w(),h());cam.aspect=w()/h();cam.updateProjectionMatrix();});ro.observe(el);
    let raf,t0=performance.now();
    const fade=(mt,tg,dw)=>{const o=mt.opacity+(tg-mt.opacity)*.2;if(Math.abs(o-mt.opacity)>.002){mt.opacity=Math.abs(tg-o)<.003?tg:o;mt.transparent=true;mt.depthWrite=dw!=null?dw:mt.opacity>.9;mt.needsUpdate=true;}};
    const loop=()=>{raf=requestAnimationFrame(loop);const t=(performance.now()-t0)/1000,{sore:so={},sel:sl,layer:ly='muscle'}=S.current,cn=sl&&CONN[sl]||[],om=S.current.view3d==='organs',og=S.current.organ;
      ctx.forEach(m=>fade(m.material,om?Math.min(.1,m.userData.op):m.userData.op,om?false:m.userData.op>.9));
      organs.forEach(m=>{m.visible=om;if(!om)return;const k=m.userData.organ,on=k===og,hv=S.current.hov===m;fade(m.material,og&&!on?Math.min(m.userData.glass?.15:.3,m.userData.op):m.userData.op,m.userData.glass||(og&&!on)?false:true);
        m.material.emissive.set(on?m.userData.base:hv?0x335055:0x000000);m.material.emissiveIntensity=on?.32+.12*Math.sin(t*2.4):hv?.4:0;});
      const cg=S.current.camGoal;if(cg){ctl.target.lerp(cg.t,.14);cam.position.lerp(cg.p,.14);if(ctl.target.distanceTo(cg.t)<.002&&cam.position.distanceTo(cg.p)<.004)S.current.camGoal=null;}
      const md=S.current.mode;bd.all.forEach(m=>{const L=m.userData.layer;m.visible=L==='g'?true:(md==='glb'||md==='wait')?false:(ly==='both'||(L==='m'&&ly==='muscle')||(L==='b'&&ly==='bone'));const tg=om&&L==='g'?.09:L==='m'&&md==='proc'&&ly==='both'?.2:1,mt=m.material,o=mt.opacity+(tg-mt.opacity)*.2;if(Math.abs(o-mt.opacity)>.002||mt.transparent!==(o<.995)){mt.opacity=o;mt.transparent=o<.995;mt.depthWrite=o>.9;mt.needsUpdate=true;}});
      meshes.forEach(m=>{if(!m.visible)return;if(om){if(m.userData.marker)m.material.opacity=0;else m.material.emissive.set(0x000000);return;}const a=m.userData.area,sv=Math.max(so[a]||0,m.userData.leg?(so['Legs (general)']||0):0),c=sv?new T.Color(SEV(sv)[1]):new T.Color(m.userData.base);if(m.userData.marker){m.material.color.set(sv?SEV(sv)[1]:'#14b8a6');m.material.opacity=sv?.8:(a===sl||S.current.hov===m)?.45:0;return;}m.material.color.lerp(c,.25);
        const on=a===sl,lk=cn.includes(a),hv=S.current.hov===m,mu=on&&S.current.muscle&&m.userData.muscle===S.current.muscle,dim=on&&S.current.muscle&&!mu;m.material.emissive.set(on?0x14b8a6:hv?0x335055:lk&&!sv?0x0f8f86:sv?c:0x000000);m.material.emissiveIntensity=mu?.8:dim?.22:on?.55:hv?.4:lk&&!sv?.3:sv?.06+.06*Math.sin(t*2.4):0;});
      ctl.update();ren.render(scene,cam);};
    loop();
    S.current.view=side=>{S.current.camGoal=null;S.current.side=side;cam.position.set(0,1.0,side==='back'?-4.4:4.4);ctl.target.set(0,.92,0);ctl.update();};
    S.current.full=()=>{const om=S.current.view3d==='organs',sd=S.current.side==='back'?-1:1;S.current.camGoal={t:new T.Vector3(0,om?1.1:.92,0),p:new T.Vector3(0,om?1.15:1.0,sd*(om?3.2:4.4))};};
    S.current.focus=key=>{S.current.pendingFocus=key;const ms=organs.filter(m=>m.userData.organ===key);if(!ms.length)return;S.current.pendingFocus=null;const b=new T.Box3();ms.forEach(m=>b.expandByObject(m));
      const c=b.getCenter(new T.Vector3()),r=Math.max(.05,b.getSize(new T.Vector3()).length()/2),dir=cam.position.clone().sub(ctl.target);dir.y=Math.max(-.3,Math.min(.4,dir.y));dir.normalize();
      S.current.camGoal={t:c,p:c.clone().add(dir.multiplyScalar(Math.min(2.2,Math.max(.85,r*5))))};};
    S.current.focusMuscle=id=>{const ms=meshes.filter(m=>m.userData.muscle===id);if(!ms.length)return;const v=new T.Vector3(),pts=[];ms.forEach(m=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);pts.push(v.clone());}});
      const mid=pts.some(q=>Math.abs(q.x)<.015),use=mid?pts:pts.filter(q=>q.x>0),b=new T.Box3().setFromPoints(use.length?use:pts); /* paired muscles: focus on one side */
      const c=b.getCenter(new T.Vector3()),r=Math.max(.04,b.getSize(new T.Vector3()).length()/2),dir=cam.position.clone().sub(ctl.target);dir.y=Math.max(-.3,Math.min(.4,dir.y));dir.normalize();
      S.current.camGoal={t:c,p:c.clone().add(dir.multiplyScalar(Math.min(2.6,Math.max(.9,r*4.5))))};};
    S.current.setMin=v=>{ctl.minDistance=v;};
    ctl.addEventListener('start',()=>{S.current.camGoal=null;});
    return()=>{cancelAnimationFrame(raf);ro.disconnect();ren.domElement.removeEventListener('pointerdown',onDown);ren.domElement.removeEventListener('pointerup',onUp);ren.domElement.removeEventListener('pointermove',onMove);ctl.dispose();ren.dispose();el.removeChild(ren.domElement);Object.assign(S.current,{root:null,oload:false,loadOrgans:null,setMin:null,focus:null,full:null,view:null,focusMuscle:null,pendingFocus:null,camGoal:null});};
  },[view3d==='atlas']);
  S.current.sore=sore;S.current.sel=sel;S.current.layer=layer;S.current.setGstate=setGstate;S.current.setSel=setSel;S.current.setHover=setHover;S.current.muscle=muscle;S.current.setMuscle=setMuscle;S.current.setHmus=setHmus;
  S.current.view3d=view3d;S.current.organ=organ;S.current.setOrgan=setOrgan;S.current.setOhover=setOhover;S.current.setOstate=setOstate;
  useEffect(()=>{const c=S.current;if(view3d==='atlas'||!c.setMin)return;if(view3d==='organs'){c.setMin(.35);c.loadOrgans&&c.loadOrgans();if(organ&&!(OA.organs[organ]||{}).notInModel)c.focus(organ);else c.full();}else{c.setMin(.9);setOhover(null);c.full();}},[view3d,organ,gstate]);
  const MA=window.MuscleAtlas,mInfo=MA&&muscle?MA.get(muscle):null,hInfo=MA&&hmus?MA.get(hmus):null,areaMus=(S.current.areaMus||{});
  /* ---- Human Atlas selection */
  const cap=t=>t?t.charAt(0).toUpperCase()+t.slice(1):'';
  const aClear=()=>{setASel([]);setAPart(null);setAIso(false);setAXray(false);};
  const aSelect=(ids,part,o={})=>{setASel(ids);setAPart(part);setAXray(!!o.xray);setAIso(false);if(o.focus!==false)setAFocus(f=>f+1);};
  const pickPart=p=>{if(!p){aClear();setMuscle(null);return;}
    if(p.organ){setOrgan(p.organ);(rtab!=='organ'&&openTab('organ'));aSelect(atlas.organs[p.organ]||[p.id],{name:(OA.organs[p.organ]||{}).name||p.name,organ:p.organ,system:p.system,group:true},{xray:true});return;}
    if(p.area){setSel(p.area);setMuscle(p.muscle||null);setRtab('sore');}
    aSelect([p.id],{name:p.name,system:p.system,area:p.area,muscle:p.muscle},{focus:false});};
  const chooseOrgan=k=>{setOrgan(k);(rtab!=='organ'&&openTab('organ'));const o=k&&OA.organs[k];if(!o||!atlas||o.notInModel||!atlas.organs[k]){aClear();return;}aSelect(atlas.organs[k],{name:o.name,organ:k,group:true},{xray:true});};
  const selArea=a=>{setSel(a);setMuscle(null);if(view3d==='atlas'&&atlas){const ids=atlas.byArea[a]||[];if(ids.length)aSelect(ids,{name:a,area:a,group:true});else aClear();}};
  const pickConcept=c=>{const ids=c.elements.filter(e=>atlas.byId.has(e));if(!ids.length)return;const ps=ids.map(e=>atlas.byId.get(e)),org=ps[0].organ&&ps.every(p=>p.organ===ps[0].organ)?ps[0].organ:null,inner=ps.some(p=>!['muscular','skeletal','integumentary'].includes(p.system));
    if(org){setOrgan(org);(rtab!=='organ'&&openTab('organ'));}else if(ps[0].area&&ps.every(p=>p.area===ps[0].area)){setSel(ps[0].area);setMuscle(ps.length===1?ps[0].muscle||null:null);setRtab('sore');}
    aSelect(ids,{name:c.name,system:ps[0].system,organ:org,area:org?null:ps[0].area,group:ids.length>1},{xray:inner});};
  const aMus=React.useMemo(()=>{if(!atlas)return {};const r={};atlas.parts.forEach(p=>{if(!p.area||p.organ)return;const mi=MA&&p.muscle?MA.get(p.muscle):null,label=mi?mi.name:cap(p.name.replace(/\b(left|right) /i,''));const g=r[p.area]=r[p.area]||{};(g[label]=g[label]||{label,muscle:p.muscle||null,ids:[]}).ids.push(p.id);});const o={};Object.keys(r).forEach(a=>o[a]=Object.values(r[a]).sort((x,y)=>x.label.localeCompare(y.label)));return o;},[atlas]);
  const pickAtlasMuscle=(area,m)=>{setSel(area);setMuscle(m.muscle);setRtab('sore');aSelect(m.ids,{name:m.label,area,muscle:m.muscle,group:m.ids.length>1});};
  const soreKey=JSON.stringify(sore);
  const aTints=React.useMemo(()=>{const t={},legs=['Quad','Hamstring','Knee','Calf / shin','Ankle','Foot'];if(atlas)Object.keys(CONN).forEach(a=>{const v=Math.max(sore[a]||0,legs.includes(a)?(sore['Legs (general)']||0):0);if(v>0)(atlas.byArea[a]||[]).forEach(id=>t[id]=[SEV(v)[1],.72]);});return t;},[atlas,soreKey]);
  const showOrgan=view3d==='organs'||(view3d==='atlas'&&rtab==='organ');
  /* Lab map (like a body view of lab results): organs tinted by the user's own saved results, see organLabState in organ-atlas.jsx */
  const LU=window.FloLabsUtil||{},labOn=view3d==='atlas'&&rtab==='organ'&&!isCoach&&!!LU.organLabState;
  const aLabs=React.useMemo(()=>{if(!atlas||!labOn)return {};const t={},st={};Object.keys(atlas.organs).forEach(k=>{const x=LU.organLabState(k,mode,ath&&ath.id);if(!x||x.state==='none')return;st[k]=x.state;atlas.organs[k].forEach(id=>t[id]=[LU.LABCOL[x.state],x.state==='out'?.8:x.state==='in'?.62:.4]);});return {t,st};},[atlas,labOn,labTick,mode,ath&&ath.id]);
  const aFrame=React.useMemo(()=>labOn&&atlas?Object.keys(atlas.organs).filter(k=>k!=='testes'&&k!=='bladder').flatMap(k=>atlas.organs[k]):null,[atlas,labOn]);
  /* Organs & labs tab: show only the 19 Health Flo organs (no vessels, nerves or loose pieces), and explode them organ by organ */
  const organMode=view3d==='atlas'&&rtab==='organ'&&!!atlas;
  const aOnly=React.useMemo(()=>organMode?Object.values(atlas.organs).flat():null,[atlas,organMode]);
  const aGroups=React.useMemo(()=>{if(!organMode)return null;const g={};Object.keys(atlas.organs).forEach(k=>atlas.organs[k].forEach(id=>g[id]=k));return g;},[atlas,organMode]);
  const aTintsAll=React.useMemo(()=>labOn?{...aTints,...(aLabs.t||{})}:aTints,[aTints,aLabs,labOn]);
  const openTab=k=>{setRtab(k);if(view3d!=='atlas'||!HA)return;if(k==='organ'&&aVis.includes('muscular')){autoVis.current=aVis;setAVis(['cardiac','respiratory','digestive','urinary','endocrine','reproductive','nervous','lymphatic']);}if(k==='sore'&&autoVis.current){setAVis(autoVis.current);autoVis.current=null;}if(!aSel.length)setAFocus(f=>f+1);};
  const tabs=view3d==='atlas'&&<div role="tablist" aria-label="Panel" style={{display:'flex',border:'1px solid var(--t-100)',borderRadius:10,overflow:'hidden',marginBottom:12,alignSelf:'flex-start'}}>{[['sore',isSelf?'My soreness':'Soreness'],['organ','Organs & labs']].map(([k,l])=><button key={k} role="tab" aria-selected={rtab===k} onClick={()=>openTab(k)} style={{...apb,borderRadius:0,padding:'8px 14px',background:rtab===k?'var(--t-500)':'var(--t-50)',color:rtab===k?'#fff':'var(--t-600)'}}>{l}</button>)}</div>;
  const aKind=aPart?(aPart.organ?'Organ':aPart.area?(aPart.group&&aPart.name===aPart.area?'Body area':'Muscle · '+aPart.area):(HA&&HA.SYSNAME[aPart.system])||'Structure'):'';
  const aChip=aPart&&<div style={{position:'absolute',right:narrow?8:12,top:narrow?52:12,left:narrow?8:'auto',zIndex:3,maxWidth:narrow?'none':300,background:'rgba(255,255,255,.92)',backdropFilter:'blur(10px)',border:'1px solid rgba(15,23,42,.08)',borderRadius:12,boxShadow:'0 6px 20px rgba(15,23,42,.1)',padding:'10px 12px'}}>
    <div style={{display:'flex',justifyContent:'space-between',gap:8,alignItems:'flex-start'}}><div style={{minWidth:0}}><div style={{font:'700 9.5px/1 var(--font)',letterSpacing:'.8px',textTransform:'uppercase',color:'var(--t-600)',marginBottom:4}}>{aKind}</div><div style={{font:'700 14px/1.25 var(--font)',color:'var(--ink)'}}>{cap(aPart.name)}</div>{aPart.area&&sore[aPart.area]?<div style={{font:'600 11.5px/1.3 var(--font)',color:SEV(sore[aPart.area])[1],marginTop:3}}>{aPart.area}: {SEV(sore[aPart.area])[0]} · {sore[aPart.area]}/10</div>:null}</div>
    <button aria-label="Clear selection" onClick={()=>{aClear();setMuscle(null);setAFocus(f=>f+1);}} style={{width:24,height:24,flex:'none',borderRadius:99,border:'none',background:'var(--t-50)',color:'var(--t-600)',cursor:'pointer',font:'600 12px/1 var(--font)'}}>✕</button></div>
    <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:8}}>
      <button onClick={()=>setAFocus(f=>f+1)} style={{...apb,padding:'6px 10px',fontSize:11,background:'var(--t-50)',color:'var(--t-600)',border:'1px solid var(--t-100)'}}>Zoom to it</button>
      <button aria-pressed={aXray} onClick={()=>{setAXray(x=>!x);setAIso(false);}} style={{...apb,padding:'6px 10px',fontSize:11,...(aXray?{}:{background:'var(--t-50)',color:'var(--t-600)',border:'1px solid var(--t-100)'})}}>X-ray</button>
      <button aria-pressed={aIso} onClick={()=>{setAIso(x=>!x);setAXray(false);setAFocus(f=>f+1);}} style={{...apb,padding:'6px 10px',fontSize:11,...(aIso?{}:{background:'var(--t-50)',color:'var(--t-600)',border:'1px solid var(--t-100)'})}}>{aIso?'Show surroundings':'Isolate'}</button>
      {narrow&&(aPart.organ||aPart.area)&&<button onClick={()=>panelRef.current&&panelRef.current.scrollIntoView({behavior:'smooth',block:'start'})} style={{...apb,padding:'6px 10px',fontSize:11}}>Details</button>}
    </div></div>;
  const pickMuscle=id=>{const a=Object.keys(areaMus).find(k=>areaMus[k].includes(id));if(a)setSel(a);setMuscle(id);S.current.focusMuscle&&S.current.focusMuscle(id);};
  const rows=Object.entries(sore).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  const when=date?(date===T0?'Today':fmt(date)):isSelf?'Today':rep?(rep.e.date===T0?'Today':fmt(rep.e.date)):'Latest';
  const withData=new Set(isSelf?Object.keys(mineAll).filter(k=>Object.keys(mineAll[k]).length):FloStore.entries(subj.id).filter(e=>(e.areas&&e.areas.some(x=>x.area))||e.area).map(e=>e.date));
  const detail=sel&&(
    <div style={{borderTop:'1px solid var(--line)',marginTop:14,paddingTop:14}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline',gap:8,marginBottom:6}}><span style={{font:'700 15px/1.2 var(--font)',color:'var(--ink)'}}>{sel}</span>{sore[sel]?<span style={{font:'700 12px/1 var(--font)',color:SEV(sore[sel])[1]}}>{SEV(sore[sel])[0]} · {sore[sel]}/10</span>:<span style={{font:'500 12px/1 var(--font)',color:'var(--faint)'}}>No soreness reported</span>}</div>
      {!mInfo&&view3d==='atlas'&&aPart&&aPart.area===sel&&!aPart.group&&<div style={{background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:12,padding:'10px 12px',marginBottom:10}}><div style={{font:'700 13px/1.3 var(--font)',color:'var(--ink)'}}>{cap(aPart.name)}</div><div style={{font:'400 11.5px/1.5 var(--font)',color:'var(--faint)',marginTop:4}}>Part of the {sel.toLowerCase()} area. A short description for this muscle is not written yet.</div></div>}
      {mInfo&&<div style={{background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:12,padding:'10px 12px',marginBottom:10}}><div style={{font:'700 13px/1.3 var(--font)',color:'var(--ink)'}}>{mInfo.name}</div><div style={{font:'400 12px/1.5 var(--font)',color:'var(--ink)',marginTop:4}}><b style={{fontWeight:600}}>Where: </b>{mInfo.loc}</div><div style={{font:'400 12px/1.5 var(--font)',color:'var(--ink)',marginTop:2}}><b style={{fontWeight:600}}>What it does: </b>{mInfo.fn}</div></div>}
      {view3d==='atlas'&&(aMus[sel]||[]).length>0&&<div style={{marginBottom:10}}><div style={{font:'700 9.5px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',textTransform:'uppercase',marginBottom:6}}>Muscles in this area ({aMus[sel].length})</div><div style={{display:'flex',flexWrap:'wrap',gap:5,maxHeight:150,overflow:'auto'}}>{aMus[sel].map((m,ix)=>{const on=aPart&&aPart.name===m.label;return <button key={ix} onClick={()=>pickAtlasMuscle(sel,m)} style={{font:'600 11px/1.2 var(--font)',padding:'5px 9px',borderRadius:99,border:'1.5px solid '+(on?'var(--t-500)':'var(--t-100)'),background:on?'var(--t-500)':'var(--surface)',color:on?'#fff':'var(--t-600)',cursor:'pointer',textAlign:'left'}}>{m.label}</button>;})}</div></div>}
      {view3d!=='atlas'&&MA&&(areaMus[sel]||[]).length>0&&<div style={{marginBottom:10}}><div style={{font:'700 9.5px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',textTransform:'uppercase',marginBottom:6}}>Muscles in this area</div><div style={{display:'flex',flexWrap:'wrap',gap:5}}>{areaMus[sel].map(id=>{const i=MA.get(id);if(!i)return null;const on=id===muscle;return <button key={id} onClick={()=>pickMuscle(id)} style={{font:'600 11px/1.2 var(--font)',padding:'5px 9px',borderRadius:99,border:'1.5px solid '+(on?'var(--t-500)':'var(--t-100)'),background:on?'var(--t-500)':'var(--surface)',color:on?'#fff':'var(--t-600)',cursor:'pointer',textAlign:'left'}}>{i.name}</button>;})}</div></div>}
      {CONN[sel]&&<div style={{display:'flex',flexWrap:'wrap',alignItems:'center',gap:6,marginBottom:10}}><span style={{font:'700 9.5px/1 var(--font)',color:'var(--faint)',letterSpacing:'.8px',textTransform:'uppercase'}}>Connected to</span>{CONN[sel].map(c=><button key={c} onClick={()=>selArea(c)} style={{font:'600 11px/1 var(--font)',padding:'5px 9px',borderRadius:99,border:'1px solid var(--t-100)',background:sore[c]?SEV(sore[c])[1]+'22':'var(--t-50)',color:sore[c]?SEV(sore[c])[1]:'var(--t-600)',cursor:'pointer',whiteSpace:'nowrap'}}>{c}{sore[c]?' · '+sore[c]:''}</button>)}</div>}
      {isSelf&&!editable?<div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>Only today can be edited.</div>:isSelf?<div>
        <input type="range" min="1" max="10" step="1" value={sore[sel]||1} onChange={e=>saveMine({...mine,[sel]:+e.target.value})} className="ap-slider" style={{'--p':((sore[sel]||1)-1)/9*100+'%','--c':SEV(sore[sel]||1)[1]}}/>
        <div style={{display:'flex',gap:8,marginTop:6}}>{!sore[sel]&&<button onClick={()=>saveMine({...mine,[sel]:3})} style={apb}>Mark as sore</button>}{sore[sel]&&<button onClick={()=>{const m={...mine};delete m[sel];saveMine(m);}} style={{...apb,background:'var(--surface)',color:'var(--t-600)',border:'1px solid var(--line)'}}>Clear</button>}</div>
      </div>:rep&&rep.e&&sore[sel]?<div style={{font:'400 12.5px/1.6 var(--font)',color:'var(--faint)'}}>
        <div>Reported {when==='Today'?'today':'on '+when}</div>
        {rep.e.trained?<div>Training: <b style={{color:'var(--ink)',fontWeight:600}}>{rep.e.activity||'Trained'}</b>{rep.e.dur?' · '+rep.e.dur+' min':''}{rep.e.load?' · '+rep.e.load+' '+(LOADL[subj.sport]||''):''}</div>:<div>Rest day</div>}
        {rep.e.fatigue!=null&&<div>Fatigue: <b style={{color:'var(--ink)',fontWeight:600}}>{rep.e.fatigue}/10 · {(FATB.find(b=>rep.e.fatigue>=b[1]&&rep.e.fatigue<=b[2])||FATB[0])[0]}</b></div>}
        <div>Sleep: <b style={{color:'var(--ink)',fontWeight:600}}>{rep.e.sleep} h</b></div>
        {rep.e.note&&<div style={{fontStyle:'italic',color:'var(--ink)',marginTop:4}}>“{rep.e.note}”</div>}
      </div>:<div style={{font:'400 12.5px/1.5 var(--font)',color:'var(--faint)'}}>Nothing reported for this area.</div>}
    </div>);
  return <div style={{display:'flex',flexDirection:'column',gap:14,maxWidth:1320,width:'100%',margin:'0 auto'}}>
    <div style={{display:'grid',gridTemplateColumns:'minmax(0,1.5fr) minmax(0,1fr)',gap:14,alignItems:showOrgan||view3d==='atlas'?'start':'stretch'}} className={'ap-split'+(showOrgan||view3d==='atlas'?' ap-organ-mode':'')}>
      <div className="card ap-3d" style={{padding:0,display:'flex',flexDirection:'column',minHeight:560}}>
        <div className="card-hdr" style={{padding:'14px 16px 0',marginBottom:0,flexWrap:'wrap',rowGap:8,gap:8}}>{isCoach&&onBack?<span style={{display:'flex',alignItems:'center',gap:8,minWidth:0}}><button onClick={onBack} aria-label="All athletes" title="All athletes" style={{width:30,height:30,flex:'none',borderRadius:8,border:'1px solid var(--t-100)',background:'var(--t-50)',color:'var(--t-600)',cursor:'pointer',font:'700 15px/1 var(--font)'}}>←</button><span className="card-title" style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{subj.name}</span></span>:<span className="card-title">Anatomy View</span>}<div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{HA&&<div role="group" aria-label="3D model" style={{display:'flex',flex:'none',border:'1px solid var(--t-100)',borderRadius:10,overflow:'hidden'}}>{[['atlas','Human Atlas'],['simple','Simple view']].map(([k,l])=>{const on=k==='atlas'?view3d==='atlas':view3d!=='atlas';return <button key={k} aria-pressed={on} disabled={k==='atlas'&&!HA.supported()} onClick={()=>{if(k==='atlas')setView3d('atlas');else if(view3d==='atlas')setView3d(rtab==='organ'?'organs':'muscles');setHover(null);}} style={{...apb,borderRadius:0,padding:'7px 12px',background:on?'var(--t-500)':'var(--t-50)',color:on?'#fff':'var(--t-600)'}}>{l}</button>;})}</div>}{view3d!=='atlas'&&<>{gstate==='fail'&&<div style={{display:'flex',flex:'none',border:'1px solid var(--t-100)',borderRadius:10,overflow:'hidden'}}>{[['muscle','Muscles'],['bone','Skeleton'],['both','Both']].map(([k,l])=><button key={k} onClick={()=>setLayer(k)} style={{...apb,borderRadius:0,padding:'7px 11px',background:layer===k?'var(--t-500)':'var(--t-50)',color:layer===k?'#fff':'var(--t-600)'}}>{l}</button>)}</div>}{(gstate==='ok'||gstate==='nogl')&&OA.organs&&<div role="group" aria-label="Body layer" style={{display:'flex',flex:'none',border:'1px solid var(--t-100)',borderRadius:10,overflow:'hidden'}}>{[['muscles','Muscles'],['organs','Organs']].map(([k,l])=><button key={k} aria-pressed={view3d===k} onClick={()=>{setView3d(k);setHover(null);}} style={{...apb,borderRadius:0,padding:'7px 12px',background:view3d===k?'var(--t-500)':'var(--t-50)',color:view3d===k?'#fff':'var(--t-600)'}}>{l}</button>)}</div>}<div style={{display:'flex',gap:6,flex:'none'}}>{['front','back'].map(s=><button key={s} onClick={()=>S.current.view&&S.current.view(s)} style={{...apb,padding:'7px 12px',background:'var(--t-50)',color:'var(--t-600)',border:'1px solid var(--t-100)',textTransform:'capitalize'}}>{s}</button>)}{view3d==='organs'&&<button onClick={()=>S.current.full&&S.current.full()} style={{...apb,padding:'7px 12px',background:'var(--t-50)',color:'var(--t-600)',border:'1px solid var(--t-100)'}}>Full body</button>}</div></>}</div></div>
        {view3d==='atlas'?<div style={{flex:1,minHeight:narrow?'62vh':520,position:'relative',overflow:'hidden',margin:'12px 0 10px'}}>
          {atlas&&window.HumanAtlasEngine?<HA.Stage atlas={atlas} visible={aVis} setVisible={setAVis} selected={aSel} xray={aXray} isolate={aIso} tints={aTintsAll} focusKey={aFocus} frameIds={aFrame} only={aOnly} groups={aGroups} onPick={pickPart} onHover={setAHover} onConcept={pickConcept} onError={m=>{console.warn(m);if(m==='nogl')setGstate('nogl');setAstate('fail');setView3d('muscles');}} narrow={narrow}/>
          :<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',font:'500 13px/1.4 var(--font)',color:'var(--faint)',background:'#f2f3f3'}}>Loading Human Atlas…</div>}
          {aChip}
          {labOn&&atlas&&<div style={{position:'absolute',left:narrow?8:12,bottom:narrow?64:72,zIndex:2,background:'rgba(255,255,255,.9)',border:'1px solid rgba(15,23,42,.08)',borderRadius:10,padding:'7px 10px',font:'500 11px/1.5 var(--font)',color:'var(--ink)',boxShadow:'0 4px 14px rgba(15,23,42,.08)'}}><div style={{font:'700 9.5px/1.4 var(--font)',letterSpacing:'.8px',textTransform:'uppercase',color:'var(--t-600)'}}>Lab map</div>{['out','in','unknown'].map(k=><div key={k} style={{display:'flex',alignItems:'center',gap:6}}><span style={{width:9,height:9,borderRadius:99,background:LU.LABCOL[k]}}/>{LU.LABTXT[k]}</div>)}<div style={{display:'flex',alignItems:'center',gap:6,color:'var(--faint)'}}><span style={{width:9,height:9,borderRadius:99,border:'1.5px solid #cbd5e1'}}/>No result: natural colour</div></div>}
        </div>:<div ref={host} style={{flex:1,minHeight:440,position:'relative'}}>{gstate==='loading'&&<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',font:'500 13px/1.4 var(--font)',color:'var(--faint)',zIndex:1}}>Loading anatomy model…</div>}{view3d==='organs'&&ostate==='loading'&&<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none',font:'500 13px/1.4 var(--font)',color:'var(--faint)',zIndex:1}}>Loading organs…</div>}{view3d==='organs'&&ostate==='fail'&&<div style={{position:'absolute',left:12,right:12,top:12,zIndex:1,font:'500 12px/1.4 var(--font)',color:'#92400e',background:'#fef3c7',borderRadius:8,padding:'8px 10px'}}>The organ model could not load. You can still browse organs from the list.</div>}{view3d==='muscles'&&(hInfo||(sel&&mInfo))&&<div style={{position:'absolute',left:12,top:12,zIndex:1,pointerEvents:'none',background:'var(--surface)',border:'1px solid var(--t-100)',borderRadius:99,padding:'6px 12px',boxShadow:'0 4px 14px rgba(0,0,0,.08)',font:'700 12px/1.2 var(--font)',color:'var(--ink)'}}>{(hInfo||mInfo).name}</div>}{view3d==='organs'&&organ&&OA.organs[organ]&&<div style={{position:'absolute',left:12,top:12,zIndex:1,display:'flex',alignItems:'center',gap:8,background:'var(--surface)',border:'1px solid var(--t-100)',borderRadius:99,padding:'5px 6px 5px 12px',boxShadow:'0 4px 14px rgba(0,0,0,.08)'}}><span style={{font:'700 12px/1 var(--font)',color:'var(--ink)'}}>{OA.organs[organ].name}</span><button className="ap-organ-jump" onClick={()=>panelRef.current&&panelRef.current.scrollIntoView({behavior:'smooth',block:'start'})} style={{...apb,padding:'6px 10px',fontSize:11}}>Details</button><button aria-label="Clear selection" onClick={()=>setOrgan(null)} style={{width:24,height:24,borderRadius:99,border:'none',background:'var(--t-50)',color:'var(--t-600)',cursor:'pointer',font:'600 12px/1 var(--font)'}}>✕</button></div>}{gstate==='nogl'&&<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',padding:24,font:'500 13px/1.5 var(--font)',color:'var(--faint)'}}>The 3D view needs WebGL, which is turned off or not supported in this browser.{view3d==='organs'?' You can still browse organs from the list.':''}</div>}{!window.THREE&&<div style={{padding:24,color:'var(--faint)',font:'400 13px/1.5 var(--font)'}}>The 3D viewer could not load. Check your connection.</div>}</div>}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:10,flexWrap:'wrap',padding:'0 16px 14px',font:'400 11px/1.3 var(--font)',color:'var(--faint)'}}>
          <span style={{minHeight:14}}>{view3d==='atlas'?(aHover?(aHover.organ&&OA.organs[aHover.organ]?OA.organs[aHover.organ].name+(aHover.name.toLowerCase()!==OA.organs[aHover.organ].name.toLowerCase()?' · '+aHover.name.toLowerCase():''):cap(aHover.name)+(aHover.area?' · '+aHover.area+(sore[aHover.area]?' '+sore[aHover.area]+'/10':''):'')):(organMode?'Drag to rotate, pinch or scroll to zoom, tap an organ.':'Drag to rotate, pinch or scroll to zoom, tap any structure. Systems turns layers on and off.')):view3d==='organs'?(ohover&&OA.organs[ohover]?OA.organs[ohover].name:'Drag to rotate, pinch or scroll to zoom, tap an organ'):hInfo?hInfo.name+' · '+hover+(sore[hover]?' · '+sore[hover]+'/10':''):hover?hover+(sore[hover]?' · '+sore[hover]+'/10':''):gstate==='fail'?'Detailed model unavailable offline. Showing simplified model.':'Drag to rotate, scroll to zoom, tap a muscle to see its name'}</span>
          <span style={{flexBasis:'100%',font:'400 9.5px/1.3 var(--font)',opacity:.8}}>{view3d==='atlas'?<>3D model: BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0, simplified for the web. Thyroid, parathyroid, lung and liver surfaces: Z-Anatomy, CC BY-SA 4.0. Viewer adapted from healthbuddy-3d (MIT). Adult male reference anatomy, for education.</>:<>3D muscle model: Z-Anatomy / BodyParts3D, adapted by kalibismail, CC BY-SA 4.0{view3d==='organs'?'. Organ models: Z-Anatomy / BodyParts3D, adapted, CC BY-SA 4.0':''}</>}</span><span style={{display:showOrgan?'none':'flex',gap:12}}>{[['Mild','#f5b82e'],['Moderate','#f97316'],['Severe','#dc2626']].map(([l,c])=><span key={l} style={{display:'flex',alignItems:'center',gap:5}}><span style={{width:9,height:9,borderRadius:3,background:c}}/>{l}</span>)}</span>
        </div>
      </div>
      {showOrgan?<div ref={panelRef} className="card" style={{display:'flex',flexDirection:'column',position:'relative',scrollMarginTop:12}}>
        {isCoach&&<AthleteStrip a={subj} onBack={onBack}/>}{tabs}<div className="card-hdr"><span className="card-title">Organ explorer</span></div>
        {window.OrganPanel?<OrganPanel organId={organ} mode={mode} athId={ath&&ath.id} inModel={!!organ&&!(OA.organs[organ]||{}).notInModel} onOrgan={view3d==='atlas'?chooseOrgan:setOrgan} onReset={()=>{setOrgan(null);if(view3d==='atlas'&&aPart&&aPart.organ)aClear();}} onNav={onNav}/>:<div style={{color:'var(--faint)'}}>Organ details are unavailable.</div>}
      </div>:
      <div ref={panelRef} className="card" style={{display:'flex',flexDirection:'column',position:'relative',scrollMarginTop:12}}>
        {isCoach&&<AthleteStrip a={subj} onBack={onBack}/>}{tabs}<div className="card-hdr"><span className="card-title">{isSelf?'My sore areas':'Reported areas'}</span><div>
          <button onClick={()=>setCalOpen(o=>!o)} style={{display:'flex',alignItems:'center',gap:6,background:'var(--t-50)',border:'1px solid var(--t-100)',borderRadius:8,padding:'6px 10px',font:'600 11.5px/1 var(--font)',color:'var(--t-600)',cursor:'pointer',whiteSpace:'nowrap'}}><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>{when} ▾</button>
          {calOpen&&<><div onClick={()=>setCalOpen(false)} style={{position:'fixed',inset:0,zIndex:40}}/>
          <div style={{position:'absolute',left:10,right:10,top:48,zIndex:41,background:'var(--surface)',border:'1px solid var(--line)',borderRadius:12,boxShadow:'0 10px 30px rgba(0,0,0,.18)',padding:12}}>
            {(()=>{const [y,m]=cm,first=new Date(y,m,1),off=(first.getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),cells=[];for(let i=0;i<off;i++)cells.push(null);for(let d=1;d<=dim;d++)cells.push(d);
              const iso=d=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
              return <>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
                <button onClick={()=>setCm(m?[y,m-1]:[y-1,11])} style={calNav}>‹</button>
                <span style={{font:'700 12.5px/1 var(--font)',color:'var(--ink)'}}>{first.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</span>
                <button onClick={()=>setCm(m<11?[y,m+1]:[y+1,0])} style={calNav}>›</button>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:2,textAlign:'center'}}>
                {'MTWTFSS'.split('').map((d,i)=><span key={i} style={{font:'600 9.5px/1 var(--font)',color:'var(--faint)',padding:'4px 0'}}>{d}</span>)}
                {cells.map((d,i)=>{if(!d)return <span key={i}/>;const k=iso(d),fut=k>T0,on=viewD===k,has=withData.has(k);
                  return <button key={i} disabled={fut} onClick={()=>{setDate(k);setSel(null);setCalOpen(false);}} style={{position:'relative',height:32,borderRadius:8,border:k===T0&&!on?'1px solid var(--t-400)':'1px solid transparent',background:on?'var(--t-500)':'none',color:on?'#fff':fut?'var(--line)':'var(--ink)',font:'600 12px/1 var(--font)',cursor:fut?'default':'pointer'}}>{d}{has&&<span style={{position:'absolute',left:'50%',bottom:3,width:4,height:4,marginLeft:-2,borderRadius:'50%',background:on?'#fff':'#f97316'}}/>}</button>;})}
              </div>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:10,font:'400 10.5px/1 var(--font)',color:'var(--faint)'}}><span style={{display:'flex',alignItems:'center',gap:5}}><span style={{width:5,height:5,borderRadius:'50%',background:'#f97316'}}/>Sore areas logged</span><button onClick={()=>{setDate(null);setSel(null);setCalOpen(false);}} style={{...apb,padding:'6px 10px',fontSize:11}}>{isSelf?'Today':'Latest'}</button></div></>;})()}
          </div></>}
        </div></div>
        {view3d==='atlas'&&atlas&&<select aria-label="Find a muscle or body area" value="" onChange={e=>{const [a,ix]=e.target.value.split('::');if(!a)return;if(ix==='*')selArea(a);else pickAtlasMuscle(a,aMus[a][+ix]);}} style={{width:'100%',border:'1.5px solid var(--t-100)',borderRadius:10,padding:'9px 11px',font:'600 12.5px/1.2 var(--font)',color:'var(--t-600)',background:'var(--t-50)',outline:'none',marginBottom:12}}><option value="">Find a muscle or body area…</option>{Object.keys(CONN).map(a=><optgroup key={a} label={a}><option value={a+'::*'}>Whole area: {a}</option>{(aMus[a]||[]).map((m,ix)=><option key={ix} value={a+'::'+ix}>{m.label}</option>)}</optgroup>)}</select>}
        {view3d!=='atlas'&&MA&&gstate==='ok'&&Object.keys(areaMus).length>0&&<select aria-label="Find a muscle" value={muscle||''} onChange={e=>e.target.value&&pickMuscle(e.target.value)} style={{width:'100%',border:'1.5px solid var(--t-100)',borderRadius:10,padding:'9px 11px',font:'600 12.5px/1.2 var(--font)',color:'var(--t-600)',background:'var(--t-50)',outline:'none',marginBottom:12}}><option value="">Find a muscle…</option>{Object.keys(areaMus).sort().map(a=><optgroup key={a} label={a}>{areaMus[a].map(id=>MA.get(id)).filter(Boolean).sort((x,y)=>x.name.localeCompare(y.name)).map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</optgroup>)}</select>}
        {!isSelf&&!isCoach&&<div style={{font:'400 12px/1.4 var(--font)',color:'var(--faint)',marginBottom:10}}>From your Daily Check-in.</div>}
        {rows.length?rows.map(([a,v])=><button key={a} onClick={()=>selArea(a)} style={{display:'block',width:'100%',textAlign:'left',background:sel===a?'var(--t-50)':'none',border:'none',borderTop:'1px solid var(--line)',padding:'10px 4px',cursor:'pointer'}}>
          <div style={{display:'flex',justifyContent:'space-between',gap:8,font:'600 12.5px/1.3 var(--font)',color:'var(--ink)',marginBottom:8}}><span style={{whiteSpace:'nowrap',flex:'none'}}>{a}</span><span style={{color:SEV(v)[1],whiteSpace:'nowrap',flex:'none'}}>{SEV(v)[0]} · {v}/10</span></div>
          <div style={{height:6,background:'var(--line)',borderRadius:99,overflow:'hidden'}}><div style={{height:'100%',width:v*10+'%',background:SEV(v)[1]}}/></div>
        </button>):<div style={{font:'400 13px/1.5 var(--font)',color:'var(--faint)',padding:'6px 0'}}>{date&&date!==T0?(isSelf?'No sore areas were marked on this day.':'No sore areas reported on this date.'):isSelf?'Tap a body area on the model to mark it as sore.':isCoach?subj.name.split(' ')[0]+' has not reported any sore areas.':'No sore areas reported yet. Add them in your Daily Check-in.'}{!date&&!isSelf&&!isCoach&&onNav&&<div style={{marginTop:12}}><button onClick={()=>onNav('at-checkin')} style={apb}>Check In</button></div>}</div>}
        {detail}
        {!sel&&rows.length>0&&<div style={{font:'400 11.5px/1.4 var(--font)',color:'var(--faint)',marginTop:'auto',paddingTop:12}}>Select an area to see training details from that check-in.</div>}
      </div>}
    </div>
  </div>;
}
const calNav={width:28,height:28,borderRadius:8,border:'1px solid var(--line)',background:'var(--surface)',color:'var(--ink)',cursor:'pointer',font:'400 16px/1 var(--font)'};
const apb={background:'var(--t-500)',border:'none',borderRadius:10,padding:'9px 14px',font:'600 12px/1 var(--font)',color:'#fff',cursor:'pointer',whiteSpace:'nowrap'};
const offD0=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const fmt=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric'});};

/* ---- Coach: pick an athlete from player cards before opening their anatomy (Health Flo's own card design) */
const TIER=r=>r>=90?['#0f766e','#14b8a6','#ccfbf1']:r>=80?['#1e3a5f','#3b82f6','#dbeafe']:r>=60?['#92400e','#f59e0b','#fef3c7']:['#9f1239','#f43f5e','#ffe4e6'];
const STATS=[['dash','40Y'],['vert','VERT'],['cone','CONE'],['bench','BENCH'],['squat','SQUAT'],['fat','BF%']];
function PlayerCard({a,onPick,narrow}){
  const [d,m,l]=TIER(a.status==='Injured'?0:a.readiness),r=latestAreas(a.id),n=r?r.areas.length:0;
  return <button onClick={()=>onPick(a.id)} aria-label={'Open '+a.name+"'s anatomy"} className="hf-pcard" style={{position:'relative',textAlign:'left',border:'none',padding:0,cursor:'pointer',borderRadius:18,background:`linear-gradient(160deg,${m} 0%,${d} 62%,#0b1220 100%)`,color:'#fff',boxShadow:'0 8px 22px rgba(15,23,42,.18)',overflow:'hidden',transition:'transform .15s, box-shadow .15s',minHeight:narrow?250:290}}>
    <div style={{position:'absolute',inset:0,background:'radial-gradient(circle at 80% 18%,rgba(255,255,255,.28),transparent 45%)',pointerEvents:'none'}}/>
    <div style={{position:'relative',padding:narrow?'12px 12px 10px':'14px 14px 12px',display:'flex',flexDirection:'column',height:'100%',boxSizing:'border-box'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div><div style={{font:`800 ${narrow?30:36}px/1 var(--font)`}}>{a.readiness}</div><div style={{font:'700 9.5px/1.3 var(--font)',letterSpacing:'.08em',opacity:.85}}>READINESS</div><div style={{font:'700 11px/1.3 var(--font)',marginTop:6,letterSpacing:'.04em'}}>{a.pos.toUpperCase()}</div><div style={{font:'500 10.5px/1.3 var(--font)',opacity:.8}}>{a.sport}</div></div>
        <div style={{width:narrow?54:66,height:narrow?54:66,borderRadius:'50%',background:'rgba(255,255,255,.16)',border:`2px solid ${l}`,display:'flex',alignItems:'center',justifyContent:'center',font:`800 ${narrow?18:22}px/1 var(--font)`}}>{a.init}</div>
      </div>
      <div style={{font:`800 ${narrow?14:16}px/1.2 var(--font)`,margin:'12px 0 8px',textAlign:'center',borderBottom:'1px solid rgba(255,255,255,.25)',paddingBottom:8}}>{a.name}</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'4px 12px',font:'500 11.5px/1.3 var(--font)'}}>{STATS.map(([k,lb])=><div key={k} style={{display:'flex',justifyContent:'space-between',gap:4}}><b style={{fontWeight:800}}>{(a.stats||{})[k]||'–'}</b><span style={{opacity:.75,fontSize:10}}>{lb}</span></div>)}</div>
      <div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:'auto',paddingTop:10}}>
        <span style={{background:STC_[a.status]||'#e2e8f0',color:STT_[a.status]||'#334155',borderRadius:99,padding:'3px 8px',font:'700 10px/1.2 var(--font)'}}>{a.status}</span>
        {n>0&&<span style={{background:'rgba(255,255,255,.18)',borderRadius:99,padding:'3px 8px',font:'700 10px/1.2 var(--font)'}}>{n} sore {n===1?'area':'areas'}</span>}
      </div>
    </div>
  </button>;
}
const STC_={Active:'#d1fae5',Injured:'#fee2e2',Recovery:'#fef3c7'},STT_={Active:'#065f46',Injured:'#991b1b',Recovery:'#92400e'};
function AthleteStrip({a,onBack}){
  const [d,m]=TIER(a.status==='Injured'?0:a.readiness),info=[['Height',a.height],['Weight',a.weight],['Load',a.load],['Recovery',a.recovery],['Injury risk',a.risk]];
  return <div style={{borderRadius:14,background:`linear-gradient(135deg,${m},${d})`,color:'#fff',padding:12,marginBottom:12}}>
    <div style={{display:'flex',alignItems:'center',gap:10}}>
      <div style={{width:44,height:44,borderRadius:'50%',background:'rgba(255,255,255,.18)',display:'flex',alignItems:'center',justifyContent:'center',font:'800 15px/1 var(--font)',flex:'none'}}>{a.init}</div>
      <div style={{flex:1,minWidth:0}}><div style={{font:'800 14.5px/1.2 var(--font)'}}>{a.name}</div><div style={{font:'500 11.5px/1.3 var(--font)',opacity:.85}}>{a.pos} · {a.sport} · {a.status}</div></div>
      <div style={{textAlign:'right'}}><div style={{font:'800 22px/1 var(--font)'}}>{a.readiness}</div><div style={{font:'700 8.5px/1.2 var(--font)',letterSpacing:'.08em',opacity:.85}}>READINESS</div></div>
    </div>
    <div style={{display:'flex',flexWrap:'wrap',gap:'4px 12px',marginTop:10,font:'500 11px/1.4 var(--font)'}}>{info.filter(x=>x[1]).map(([k,v])=><span key={k}><span style={{opacity:.75}}>{k}</span> <b>{v}</b></span>)}</div>
    {a.goal&&<div style={{font:'500 11.5px/1.4 var(--font)',marginTop:6}}><span style={{opacity:.75}}>Goal</span> {a.goal}</div>}
    {onBack&&<button onClick={onBack} style={{marginTop:10,background:'rgba(255,255,255,.16)',border:'1px solid rgba(255,255,255,.35)',borderRadius:9,padding:'7px 11px',font:'700 11.5px/1 var(--font)',color:'#fff',cursor:'pointer'}}>← All athletes</button>}
  </div>;
}
function CoachAnatomy({athletes,onNav}){
  const [pick,setPick]=useState(null),[sport,setSport]=useState('All'),[q,setQ]=useState(''),[w,setW]=useState(()=>window.innerWidth);
  useEffect(()=>{const f=()=>setW(window.innerWidth);window.addEventListener('resize',f);return()=>window.removeEventListener('resize',f);},[]);
  useEffect(()=>{window.scrollTo&&window.scrollTo(0,0);},[pick]);
  if(pick!=null)return <AnatomyView key={'c'+pick} mode="athletic" athletes={athletes} ath={athletes[0]} onNav={onNav} pickId={pick} onBack={()=>setPick(null)}/>;
  const narrow=w<700,sports=['All',...Array.from(new Set(athletes.map(a=>a.sport)))];
  const list=athletes.filter(a=>(sport==='All'||a.sport===sport)&&(!q.trim()||a.name.toLowerCase().includes(q.trim().toLowerCase())));
  return <div className="card" style={{padding:narrow?14:20}}>
    <style>{'.hf-pcard:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(15,23,42,.28)!important}.hf-pcard:focus-visible{outline:3px solid var(--t-400);outline-offset:2px}'}</style>
    <div style={{display:'flex',flexWrap:'wrap',justifyContent:'space-between',alignItems:'flex-end',gap:10,marginBottom:14}}>
      <div><div style={{font:'700 17px/1.2 var(--font)',color:'var(--ink)'}}>Choose an athlete</div><div style={{font:'400 12.5px/1.4 var(--font)',color:'var(--faint)',marginTop:3}}>Tap a card to open their body view, soreness and organ explorer.</div></div>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search athletes" aria-label="Search athletes" style={{border:'1.5px solid var(--line)',borderRadius:10,padding:'9px 11px',font:'500 13px/1.2 var(--font)',color:'var(--ink)',background:'var(--surface)',outline:'none',width:narrow?'100%':220}}/>
    </div>
    <div role="tablist" aria-label="Sport" style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:14}}>{sports.map(s=><button key={s} role="tab" aria-selected={sport===s} onClick={()=>setSport(s)} style={{border:'1px solid var(--t-100)',borderRadius:99,padding:'6px 12px',font:'600 12px/1 var(--font)',cursor:'pointer',background:sport===s?'var(--t-500)':'var(--surface)',color:sport===s?'#fff':'var(--t-600)'}}>{s}</button>)}</div>
    {list.length?<div style={{display:'grid',gridTemplateColumns:`repeat(auto-fill,minmax(${narrow?150:200}px,1fr))`,gap:narrow?10:14}}>{list.map(a=><PlayerCard key={a.id} a={a} onPick={setPick} narrow={narrow}/>)}</div>
      :<div style={{font:'400 13px/1.5 var(--font)',color:'var(--faint)',padding:'20px 0'}}>No athletes match.</div>}
  </div>;
}
Object.assign(window,{AnatomyView,CoachAnatomy});
})();
