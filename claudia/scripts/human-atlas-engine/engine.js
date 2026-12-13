/* Human Atlas engine for Health Flo.
 * Ported from healthbuddy-3d app/scene.tsx (MIT, (c) 2026 ashemag) and made framework free:
 *   HumanAtlasEngine.mount(element, {atlas, base, onSelect, onHover, onProgress, onError}) -> api
 *   api.set(state) state = {visible:[system], selected:[partId], isolate, explode 0..1, view, rotate, reset, xray, tints:{partId:[hex, 0..1]}}
 *   api.focus(partIds), api.dispose()
 * Changes from the original: per-part tint colours (soreness), see-through "glass" parts (lungs),
 * an X-ray mode that fades everything except the selection, hover callbacks, camera tweens,
 * gzip-only chunks with relative URLs, and framing that fits a card instead of a full page.
 * Geometry: BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0.
 */
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const SYSTEMS = [
  {id:'skeletal',name:'Skeleton',color:'#e2d9ba'},
  {id:'muscular',name:'Muscles',color:'#a85b50'},
  {id:'cardiac',name:'Heart',color:'#b96760'},
  {id:'sensory',name:'Sensory organs',color:'#b0c8ce'},
  {id:'arterial',name:'Arteries',color:'#c05245'},
  {id:'venous',name:'Veins',color:'#527c9f'},
  {id:'nervous',name:'Nervous system',color:'#d8b565'},
  {id:'respiratory',name:'Respiratory',color:'#b98991'},
  {id:'digestive',name:'Digestive',color:'#b8916b'},
  {id:'urinary',name:'Urinary',color:'#b47961'},
  {id:'lymphatic',name:'Lymphatic',color:'#879f7c'},
  {id:'endocrine',name:'Endocrine',color:'#c5a09a'},
  {id:'reproductive',name:'Reproductive',color:'#bda098'},
  {id:'integumentary',name:'Body surface',color:'#ba9b7d'},
  {id:'connective',name:'Connective tissue',color:'#aec3bb'},
];
const SELECT = '#14b8a6';

export function supported(){
  if(typeof DecompressionStream==='undefined')return false;
  try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch(e){return false;}
}

async function decode(response,expectedBytes){
  if(!response.ok)throw new Error('An anatomy file could not be loaded.');
  const payload=await response.arrayBuffer(),sig=new Uint8Array(payload,0,Math.min(2,payload.byteLength));
  const gz=sig[0]===0x1f&&sig[1]===0x8b; /* hosts may already have removed the gzip layer */
  const buffer=gz?await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():payload;
  if(expectedBytes!=null&&buffer.byteLength!==expectedBytes)throw new Error('An anatomy file was incomplete. Please reload.');
  return buffer;
}
export async function loadAtlas(url,signal){
  const r=await fetch(url,{signal});const buf=await decode(r,null);
  return JSON.parse(new TextDecoder().decode(buf));
}

function layout(parts,aspect,groups){ /* healthbuddy-3d explosion-layout.ts; Health Flo: parts sharing a group (an organ) get one card */
  const units=new Map();parts.forEach(p=>{const k=groups&&groups[p.id]?'g:'+groups[p.id]:p.id;const u=units.get(k);if(!u)units.set(k,{id:k,lo:p.bounds[0].slice(),hi:p.bounds[1].slice()});else for(let a=0;a<3;a++){u.lo[a]=Math.min(u.lo[a],p.bounds[0][a]);u.hi[a]=Math.max(u.hi[a],p.bounds[1][a]);}});
  const cards=[...units.values()].map(u=>({id:u.id,width:Math.max(.035,u.hi[0]-u.lo[0])+.04,height:Math.max(.035,u.hi[1]-u.lo[1])+.04,center:[(u.lo[0]+u.hi[0])/2,(u.lo[1]+u.hi[1])/2,(u.lo[2]+u.hi[2])/2]}));
  const area=cards.reduce((n,c)=>n+c.width*c.height,0),maxWidth=Math.max(.3,...cards.map(c=>c.width));
  const targetWidth=Math.max(maxWidth,Math.sqrt(area*Math.max(.5,Math.min(1.5,aspect)))*1.18);
  cards.sort((a,b)=>b.height-a.height||a.id.localeCompare(b.id));
  const cells=new Map();let x=0,y=0,row=0,used=0;
  for(const c of cards){if(x>0&&x+c.width>targetWidth){x=0;y+=row;row=0;}cells.set(c.id,{x:x+c.width/2,y:-y-c.height/2,center:c.center});x+=c.width;used=Math.max(used,x);row=Math.max(row,c.height);}
  const height=y+row;cells.forEach(c=>{c.x-=used/2;c.y+=height/2;});
  return {cells,width:used,height};
}

export function mount(el,{atlas,base='',onSelect=()=>{},onHover=()=>{},onProgress=()=>{},onError=()=>{}}){
  let disposed=false,frame=0,dirty=true,ready=false,amount=0,lastState=null,layoutKey='',lastView='',lastReset=-1,lastFocus='',goal=null,hoverAt=0,hoverId=null;
  let state={visible:SYSTEMS.map(s=>s.id).filter(s=>s!=='integumentary'),selected:[],isolate:false,explode:0,view:'front',rotate:false,reset:0,xray:false,tints:{},only:null,groups:null};
  const abort=new AbortController(),parts=atlas.parts,index=new Map(parts.map((p,i)=>[p.id,i]));
  let renderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){onError('nogl');return null;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,el.clientWidth<768?1.5:2));renderer.setClearColor('#f2f3f3');renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none;outline:none';
  renderer.domElement.setAttribute('aria-label','Interactive human anatomy. Drag to orbit, pinch or scroll to zoom, and tap a structure to inspect it.');
  el.appendChild(renderer.domElement);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.005,100),controls=new OrbitControls(camera,renderer.domElement);
  camera.position.set(0,.9,4);controls.target.set(0,.86,0);controls.enableDamping=true;controls.dampingFactor=.085;controls.minDistance=.07;controls.maxDistance=12;controls.maxPolarAngle=Math.PI*.96;
  controls.addEventListener('change',()=>{dirty=true;});controls.addEventListener('start',()=>{goal=null;});
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
  scene.add(new T.HemisphereLight(0xffffff,0xa7acb2,1.05));
  const key=new T.DirectionalLight(0xfffaf4,2.3);key.position.set(-2,4,3);scene.add(key);
  const rim=new T.DirectionalLight(0xe9f0ff,1.8);rim.position.set(2,2,-3);scene.add(rim);
  const ground=new T.Mesh(new T.CircleGeometry(30,96),new T.MeshStandardMaterial({color:0xd5d9dc,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.019;scene.add(ground);
  const platform=new T.Mesh(new T.CylinderGeometry(.68,.7,.028,100),new T.MeshStandardMaterial({color:0xeeeeec,metalness:.12,roughness:.67}));platform.position.y=-.016;scene.add(platform);
  const ring=new T.Mesh(new T.RingGeometry(.63,.632,128),new T.MeshBasicMaterial({color:0x14b8a6,transparent:true,opacity:.45,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.001;scene.add(ring);
  const width=T.MathUtils.ceilPowerOfTwo(parts.length),data=new Float32Array(width*4),partTexture=new T.DataTexture(data,width,1,T.RGBAFormat,T.FloatType);partTexture.needsUpdate=true;
  const tintData=new Uint8Array(width*4),tintTexture=new T.DataTexture(tintData,width,1);tintTexture.needsUpdate=true;
  const materials=[],geometries=[],pickers=[],centers=parts.map(p=>new T.Vector3().fromArray(p.bounds[0]).add(new T.Vector3().fromArray(p.bounds[1])).multiplyScalar(.5));
  const offsets=[],gcy=centers.map(c=>c.y),bounds=parts.map(p=>new T.Box3(new T.Vector3().fromArray(p.bounds[0]),new T.Vector3().fromArray(p.bounds[1])));
  let packW=1,packH=1;
  const ghost={value:0};
  const materialFor=(system,glass)=>{
    const surf=system==='integumentary';
    const m=new T.MeshStandardMaterial({color:(SYSTEMS.find(s=>s.id===system)||{}).color||'#aebbb8',metalness:.08,roughness:glass?.35:.53,side:T.DoubleSide,transparent:surf||glass,opacity:surf?.1:glass?.42:1,depthWrite:!(surf||glass)});
    m.userData={baseOpacity:m.opacity,glass,surf};
    m.onBeforeCompile=shader=>{
      shader.uniforms.partState={value:partTexture};shader.uniforms.tintState={value:tintTexture};shader.uniforms.stateWidth={value:width};
      shader.vertexShader='attribute float partIndex; uniform sampler2D partState; uniform sampler2D tintState; uniform float stateWidth; varying float partVisible; varying vec4 partTint;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 stateUv = vec2((partIndex + 0.5) / stateWidth, 0.5); vec4 st = texture2D(partState, stateUv); transformed += st.xyz; partVisible = st.w; partTint = texture2D(tintState, stateUv);');
      shader.fragmentShader='varying float partVisible; varying vec4 partTint;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif (partVisible < 0.5) discard;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, partTint.rgb, partTint.a);');
    };materials.push(m);return m;
  };
  const mats=new Map();const matOf=(system,glass)=>{const k=system+(glass?':g':'');if(!mats.has(k))mats.set(k,materialFor(system,glass));return mats.get(k);};
  const meshes=[];
  const hiMat=new T.MeshStandardMaterial({color:SELECT,metalness:.05,roughness:.45,side:T.DoubleSide,emissive:new T.Color(SELECT),emissiveIntensity:.25});materials.push(hiMat);
  const highlights=new T.Group();highlights.renderOrder=5;scene.add(highlights);
  let loaded=0;
  const loadChunk=async ci=>{
    const chunk=atlas.chunks[ci];const r=await fetch(base+chunk.url,{signal:abort.signal});const buffer=await decode(r,chunk.bytes);if(disposed)return;
    const groups=new Map();
    parts.forEach((p,i)=>{
      if(p.chunk!==ci)return;
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(buffer,p.positions,p.vertexCount*3),3));
      g.setAttribute('normal',new T.BufferAttribute(new Int16Array(buffer,p.normals,p.vertexCount*3),3,true));g.setIndex(new T.BufferAttribute(new Uint32Array(buffer,p.indices,p.indexCount),1));
      g.boundingBox=bounds[i].clone();g.computeBoundingSphere();const pick=new T.Mesh(g);pick.matrixAutoUpdate=false;pickers[i]=pick;geometries.push(g);
      g.setAttribute('partIndex',new T.BufferAttribute(new Float32Array(p.vertexCount).fill(i),1));
      const k=p.system+(p.glass?':g':'');const list=groups.get(k)||[];list.push(g);groups.set(k,list);
    });
    groups.forEach((gs,k)=>{const geometry=mergeGeometries(gs,false);if(!geometry)throw new Error('Could not assemble anatomy geometry.');geometries.push(geometry);const [sys,gl]=k.split(':');const mesh=new T.Mesh(geometry,matOf(sys,gl==='g'));mesh.frustumCulled=false;mesh.renderOrder=gl?3:0;scene.add(mesh);meshes.push(mesh);});
    lastState=null;loaded++;onProgress(Math.round(loaded/atlas.chunks.length*100));dirty=true;
  };
  (async()=>{try{let cursor=0;await Promise.all(Array.from({length:3},async()=>{while(cursor<atlas.chunks.length){const i=cursor++;await loadChunk(i);}}));if(!disposed){ready=true;dirty=true;lastFocus='';}}catch(e){if(!disposed&&e.name!=='AbortError')onError(e&&e.message||'Could not load the anatomy.');}})();

  const fov=()=>2*Math.tan(T.MathUtils.degToRad(camera.fov/2));
  const distFor=(w,h,pad=1.08)=>Math.max(h,w/Math.max(.2,camera.aspect))/fov()*pad;
  const dirOf=view=>view==='back'?new T.Vector3(0,.04,-1):view==='side'?new T.Vector3(1,.04,0):view==='three-quarter'?new T.Vector3(.35,.06,1).normalize():new T.Vector3(0,.04,1);
  const tween=(target,position,instant)=>{if(instant){goal=null;controls.target.copy(target);camera.position.copy(position);controls.update();}else goal={t:target.clone(),p:position.clone()};dirty=true;};
  const fit=(view,extent,instant)=>{
    const body=distFor(.9,1.86,1.04),exploded=distFor(packW,packH,1.1),d=T.MathUtils.lerp(body,Math.max(.25,exploded),extent);
    const v=extent>.8?'front':view,t=new T.Vector3(0,.88,0);tween(t,t.clone().addScaledVector(dirOf(v),d),instant);
  };
  const focusBox=(ids,instant)=>{
    const box=new T.Box3();ids.forEach(id=>{const i=index.get(id);if(i==null)return;box.union(bounds[i].clone().translate(new T.Vector3(data[i*4],data[i*4+1],data[i*4+2])));});
    if(box.isEmpty())return;const c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3());
    const d=Math.max(.12,distFor(Math.max(s.x,s.z),s.y,1.6));
    const dir=camera.position.clone().sub(controls.target);dir.y=Math.max(-.3*dir.length(),Math.min(.35*dir.length(),dir.y));dir.normalize();
    tween(c,c.clone().addScaledVector(dir,d),instant);
  };
  const resize=()=>{layoutKey='';lastState=null;const w=el.clientWidth||600,h=el.clientHeight||500;renderer.setPixelRatio(Math.min(devicePixelRatio||1,w<768?1.5:2));camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);if(!state.focus)fit(state.view,amount,true);else lastFocus="";dirty=true;};
  const observer=new ResizeObserver(resize);observer.observe(el);

  const raycaster=new T.Raycaster(),pointer=new T.Vector2(),worldBox=new T.Box3(),hit=new T.Vector3();
  const pickAt=(cx,cy)=>{
    if(!ready&&!pickers.length)return -1;const rect=renderer.domElement.getBoundingClientRect();pointer.set((cx-rect.left)/rect.width*2-1,-(cy-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
    let near=Infinity,found=-1,nearOrgan=Infinity,organ=-1;const s=state,hasSolid=s.visible.some(v=>v!=='integumentary')||s.selected.length;
    pickers.forEach((mesh,i)=>{if(!mesh||data[i*4+3]<.5||(hasSolid&&parts[i].system==='integumentary'))return;worldBox.copy(bounds[i]).translate(mesh.position);if(!raycaster.ray.intersectBox(worldBox,hit))return;const hs=raycaster.intersectObject(mesh,false);if(!hs[0])return;const d=hs[0].distance;if(d<near){near=d;found=i;}if(!parts[i].glass&&parts[i].organ&&d<nearOrgan){nearOrgan=d;organ=i;}});
    if(found>=0&&parts[found].glass&&organ>=0)found=organ; /* lungs are see-through: prefer the organ inside */
    return found;
  };
  let down=null;
  const onDown=e=>{down={x:e.clientX,y:e.clientY,id:e.pointerId,multi:down&&down.id!==e.pointerId};};
  const onUp=e=>{const d=down;down=null;if(!d||d.multi)return;const th=e.pointerType==='touch'?12:5;if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>th)return;const i=pickAt(e.clientX,e.clientY);onSelect(i>=0?parts[i].id:null);};
  const onMove=e=>{if(e.pointerType==='touch'||e.buttons)return;const now=performance.now();if(now-hoverAt<70)return;hoverAt=now;const i=pickAt(e.clientX,e.clientY),id=i>=0?parts[i].id:null;renderer.domElement.style.cursor=id?'pointer':'grab';if(id!==hoverId){hoverId=id;onHover(id);}};
  const onLeave=()=>{if(hoverId){hoverId=null;onHover(null);}};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointermove',onMove);renderer.domElement.addEventListener('pointerleave',onLeave);
  const lost=e=>{e.preventDefault();onError('The 3D view was paused by your device. Reload to continue.');};renderer.domElement.addEventListener('webglcontextlost',lost);

  const clock=new T.Clock(),tmpC=new T.Color();
  const animate=()=>{
    if(disposed)return;frame=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),s=state;
    const changed=!lastState||lastState.visible!==s.visible||lastState.selected!==s.selected||lastState.isolate!==s.isolate||lastState.tints!==s.tints||lastState.xray!==s.xray||lastState.only!==s.only||lastState.groups!==s.groups;
    const moving=Math.abs(amount-s.explode)>.0001;
    if(moving){amount=T.MathUtils.damp(amount,s.explode,8,dt);if(Math.abs(amount-s.explode)<.001)amount=s.explode;dirty=true;}
    if(changed||moving){
      const visible=new Set(s.visible),selection=new Set(s.selected),only=s.only?new Set(s.only):null,grp=s.groups||null;
      const shown=p=>s.isolate?selection.has(p.id):(only?only.has(p.id):visible.has(p.system))||selection.has(p.id);
      const vis=parts.filter(shown),nextKey=vis.length+':'+(vis[0]&&vis[0].id)+':'+(vis[vis.length-1]&&vis[vis.length-1].id)+':'+camera.aspect.toFixed(3)+':'+(grp?'g':'');
      if(nextKey!==layoutKey){const L=layout(vis,camera.aspect,grp);packW=L.width;packH=L.height;parts.forEach((p,i)=>{const gk=grp&&grp[p.id],c=L.cells.get(gk?'g:'+gk:p.id),m=centers[i];offsets[i]=!c?m.clone():gk?new T.Vector3(c.x+m.x-c.center[0],c.y+.88+m.y-c.center[1],m.z-c.center[2]):new T.Vector3(c.x,c.y+.88,0);gcy[i]=c&&gk?c.center[1]:m.y;});layoutKey=nextKey;}
      parts.forEach((p,i)=>{
        const c=centers[i],dst=offsets[i],gk=grp&&grp[p.id],g=SYSTEMS.findIndex(x=>x.id===p.system),ang=gk?(gk.charCodeAt(0)*7+gk.length*13)%24/24*Math.PI*2:g/SYSTEMS.length*Math.PI*2;let dx=0,dy=0,dz=0;
        if(amount<=.45){const t=amount/.45;dx=Math.sin(ang)*t*.48;dy=(gcy[i]-.85)*t*.28;dz=Math.cos(ang)*t*.48;}
        else{const t=(amount-.45)/.55;dx=T.MathUtils.lerp(Math.sin(ang)*.48,dst.x-c.x,t);dy=T.MathUtils.lerp((gcy[i]-.85)*.28,dst.y-c.y,t);dz=T.MathUtils.lerp(Math.cos(ang)*.48,dst.z-c.z,t);}
        const sel=selection.has(p.id);data[i*4]=dx;data[i*4+1]=dy;data[i*4+2]=dz;data[i*4+3]=shown(p)?1:0;
        const tint=s.tints&&s.tints[p.id];
        if(sel&&!s.xray){tmpC.set(SELECT);tintData.set([tmpC.r*255,tmpC.g*255,tmpC.b*255,.75*255],i*4);}
        else if(tint){tmpC.set(tint[0]);tintData.set([tmpC.r*255,tmpC.g*255,tmpC.b*255,Math.round((tint[1]==null?.7:tint[1])*255)],i*4);}
        else tintData[i*4+3]=0;
        const m=pickers[i];if(m){m.position.set(dx,dy,dz);m.updateMatrix();m.updateMatrixWorld(true);}
      });
      partTexture.needsUpdate=true;tintTexture.needsUpdate=true;
      /* X-ray: fade everything and draw the selection solid on top */
      const xr=s.xray&&s.selected.length>0;
      materials.forEach(m=>{if(m===hiMat)return;const u=m.userData,op=xr?Math.min(u.baseOpacity,u.surf?.05:.12):u.baseOpacity;if(m.opacity!==op||m.transparent!==(op<1)){m.opacity=op;m.transparent=op<1;m.depthWrite=op>=1;m.needsUpdate=true;}});
      highlights.clear();if(xr)s.selected.forEach(id=>{const i=index.get(id);if(i==null||!pickers[i]||data[i*4+3]<.5)return;const h=new T.Mesh(pickers[i].geometry,hiMat);h.position.copy(pickers[i].position);h.renderOrder=5;highlights.add(h);});
      lastState=s;dirty=true;
    }
    if(s.view!==lastView||s.reset!==lastReset){lastFocus='';fit(s.view,amount,s.reset!==lastReset&&lastReset<0);lastView=s.view;lastReset=s.reset;}
    else if(moving&&!s.isolate)fit(amount>.5?'front':s.view,Math.max(0,(amount-.3)/.7),true);
    const fk=s.focus||'';if(fk!==lastFocus&&ready){lastFocus=fk;if(fk)focusBox(fk.split('|'),false);}
    if(goal){const k=1-Math.exp(-dt*9);controls.target.lerp(goal.t,k);camera.position.lerp(goal.p,k);dirty=true;if(controls.target.distanceTo(goal.t)<.0008&&camera.position.distanceTo(goal.p)<.0015)goal=null;}
    controls.enableRotate=amount<.8;controls.mouseButtons.LEFT=amount<.8?T.MOUSE.ROTATE:T.MOUSE.PAN;controls.touches.ONE=amount<.8?T.TOUCH.ROTATE:T.TOUCH.PAN;
    ground.visible=platform.visible=ring.visible=amount<.5&&!s.isolate;controls.autoRotate=s.rotate&&!s.isolate&&amount<.4;controls.autoRotateSpeed=.65;controls.update();if(controls.autoRotate)dirty=true;
    if(dirty){renderer.render(scene,camera);dirty=false;}
  };animate();
  return {
    set(next){state={...state,...next};dirty=true;},
    focus(ids){state={...state,focus:ids&&ids.length?ids.join('|'):''};lastFocus='';dirty=true;},
    home(){lastFocus='';state={...state,focus:''};fit(state.view,amount,false);},
    get ready(){return ready;},
    dispose(){disposed=true;abort.abort();cancelAnimationFrame(frame);observer.disconnect();controls.dispose();
      renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerleave',onLeave);
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());[ground,platform,ring].forEach(o=>{o.geometry.dispose();o.material.dispose();});env.dispose();partTexture.dispose();tintTexture.dispose();renderer.dispose();renderer.domElement.remove();},
  };
}
