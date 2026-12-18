'use client';
import { Suspense, useEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Bounds, OrbitControls, RoundedBox, useGLTF, useTexture } from '@react-three/drei';
import { BackSide, CanvasTexture, PerspectiveCamera, RepeatWrapping, Shape, SRGBColorSpace } from 'three';
import { ApartmentPlan } from '@/data/project';
import { Furnishing, interiorTraces, Segment } from '@/data/interiors';

function Cuboid({at,size,color,round=false}:{at:[number,number,number];size:[number,number,number];color:string;round?:boolean}){
 const material=<meshStandardMaterial color={color} roughness={.75}/>;
 return round?<RoundedBox args={size} radius={.05} smoothness={2} position={at} castShadow receiveShadow>{material}</RoundedBox>:<mesh position={at} castShadow receiveShadow><boxGeometry args={size}/>{material}</mesh>;
}
function Wall({segment,door=false,window=false}:{segment:Segment;door?:boolean;window?:boolean}){
 const [[x1,z1],[x2,z2]]=segment;
 const length=Math.hypot(x2-x1,z2-z1)*.08;
 return <group position={[(x1+x2)*.04-4,0,(z1+z2)*.04-4]} rotation={[0,-Math.atan2(z2-z1,x2-x1),0]}>
  {window?<><Cuboid at={[0,.18,0]} size={[length,.36,.1]} color="#eee8db"/><mesh position={[0,.8,0]}><boxGeometry args={[length,.85,.025]}/><meshStandardMaterial color="#c3d6d1" transparent opacity={.35} roughness={.15}/></mesh><Cuboid at={[0,1.24,0]} size={[length,.05,.08]} color="#6e756a"/>{[-.49,0,.49].map(a=><Cuboid key={a} at={[length*a,.8,0]} size={[.035,.9,.07]} color="#6e756a"/>)}</>:<Cuboid at={[0,door ? .38 : .55,0]} size={[length,door ? .74 : 1.1,door ? .045 : .09]} color={door?'#b49a74':'#eee8db'}/>}
  {!door&&<Cuboid at={[0,.05,0]} size={[length,.09,.12]} color="#b19a79"/>}
 </group>;
}
function Furniture({item}:{item:Furnishing}){
 const {kind,x,z,w,d}=item;const width=w*.08,depth=d*.08;
 return <group position={[x*.08-4,0,z*.08-4]} rotation={[0,item.rotation??0,0]}>
  {kind==='bed'?<><Cuboid at={[0,.16,0]} size={[width,.3,depth]} color="#bc9d75" round/><Cuboid at={[0,.36,0]} size={[width*.96,.17,depth*.96]} color="#f3eee2" round/><Cuboid at={[0,.47,depth*.1]} size={[width*.98,.06,depth*.64]} color="#c6b7a0" round/><Cuboid at={[0,.55,-depth*.47]} size={[width,.8,.1]} color="#c1ad8f"/>{[-.25,.25].map(a=><Cuboid key={a} at={[width*a,.5,-depth*.28]} size={[width*.4,.13,depth*.2]} color="#fff9ed" round/>)}</>:null}
  {kind==='sofa'?<><Cuboid at={[0,.3,0]} size={[width,.45,depth]} color="#d2c8b7" round/><Cuboid at={[width*.4,.7,0]} size={[width*.2,.75,depth]} color="#c8bead" round/><Cuboid at={[0,.62,-depth*.45]} size={[width,.6,depth*.12]} color="#c8bead" round/>{[-.27,0,.27].map(a=><Cuboid key={a} at={[0,.56,depth*a]} size={[width*.7,.16,depth*.28]} color="#e4dccb" round/>)}</>:null}
  {kind==='table'||kind==='chair'?<><Cuboid at={[0,kind==='table'?.48:.35,0]} size={[width,.12,depth]} color={kind==='table'?'#b69b74':'#dfd5c1'} round/>{[-.36,.36].flatMap(a=>[-.36,.36].map(b=><Cuboid key={`${a}-${b}`} at={[width*a,.21,depth*b]} size={[.055,.4,.055]} color="#6e6151"/>))}{kind==='chair'&&<Cuboid at={[0,.59,-depth*.42]} size={[width,.5,.08]} color="#d5c5a9"/>}</>:null}
  {kind==='kitchen'?<><Cuboid at={[0,.39,0]} size={[width,.78,depth]} color="#dcd4c3"/><Cuboid at={[0,.81,0]} size={[width+.04,.07,depth+.04]} color="#f6f1e7"/>{[-.3,0,.3].map(a=><Cuboid key={a} at={[width*a,.41,depth*.51]} size={[.012,.65,.012]} color="#baa98d"/>)}<Cuboid at={[-width*.27,.86,0]} size={[width*.23,.025,depth*.66]} color="#343a35"/><Cuboid at={[width*.27,.86,0]} size={[width*.23,.04,depth*.65]} color="#a4ada6"/></>:null}
  {kind==='wardrobe'?<><Cuboid at={[0,.63,0]} size={[width,1.26,depth]} color="#baa17d"/><Cuboid at={[0,.63,depth*.51]} size={[.015,1.17,.01]} color="#a18a69"/></>:null}
  {kind==='bath'?<><Cuboid at={[0,.25,0]} size={[width,.5,depth]} color="#f4f2e9" round/><Cuboid at={[0,.51,0]} size={[width*.83,.025,depth*.67]} color="#bccfc8" round/></>:null}
  {kind==='sink'?<><Cuboid at={[0,.34,0]} size={[width,.68,depth]} color="#b8a080"/><Cuboid at={[0,.72,0]} size={[width,.1,depth]} color="#f4f1e5" round/><Cuboid at={[0,.78,0]} size={[width*.65,.02,depth*.6]} color="#c8d4cd" round/></>:null}
  {kind==='toilet'?<><Cuboid at={[0,.24,0]} size={[width,.45,depth*.8]} color="#f7f4ec" round/><Cuboid at={[0,.51,-depth*.4]} size={[width*.9,.6,depth*.25]} color="#f7f4ec" round/></>:null}
  {kind==='rug'&&<Cuboid at={[0,.018,0]} size={[width,.025,depth]} color="#e6dfcf"/>}
 </group>;
}
function wallSegments(wall:Segment,windows:Segment[]):Segment[]{
 const [[x,z],[endX,endZ]]=wall,dx=endX-x,dz=endZ-z,length2=dx*dx+dz*dz;
 let intervals=[[0,1]];
 for(const opening of windows){
  if(opening.some(([px,pz])=>Math.abs(dx*(pz-z)-dz*(px-x))/Math.sqrt(length2)>1.5))continue;
  const values=opening.map(([px,pz])=>((px-x)*dx+(pz-z)*dz)/length2).sort((a,b)=>a-b);
  intervals=intervals.flatMap(([a,b])=>values[1]<=a||values[0]>=b?[[a,b]]:[[a,Math.max(a,values[0])],[Math.min(b,values[1]),b]].filter(([c,d])=>d-c>.001));
 }
 return intervals.map(([a,b])=>[[x+a*dx,z+a*dz],[x+b*dx,z+b*dz]]);
}
function TracedApartment({id}:{id:string}){
 const trace=interiorTraces[id];
 const shape=useMemo(()=>{const s=new Shape();trace.outline.forEach(([x,z],i)=>{if(i===0)s.moveTo(x*.08-4,-z*.08+4);else s.lineTo(x*.08-4,-z*.08+4);});s.closePath();return s;},[trace]);
 const wood=useMemo(()=>{
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#cbb18b';ctx.fillRect(0,0,256,256);
  for(let board=0;board<8;board++){ctx.fillStyle=board%2?'#c5aa81':'#d0b894';ctx.fillRect(board*32,0,31,256);for(let i=0;i<20;i++){ctx.strokeStyle=`rgba(103,77,43,${.025+(i%3)*.008})`;ctx.beginPath();ctx.moveTo(board*32+i*1.5,0);ctx.bezierCurveTo(board*32+i*1.5+3,90,board*32+i*1.5-2,170,board*32+i*1.5,256);ctx.stroke();}}
  const texture=new CanvasTexture(canvas);texture.wrapS=texture.wrapT=RepeatWrapping;texture.repeat.set(.4,.4);texture.colorSpace=SRGBColorSpace;return texture;
 },[]);
 useEffect(()=>()=>wood.dispose(),[wood]);
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.05,0]} receiveShadow><shapeGeometry args={[shape]}/><meshStandardMaterial map={wood} roughness={.9}/></mesh>
  {trace.walls.flatMap(s=>wallSegments(s,trace.windows)).map((s,i)=><Wall key={`wall-${i}`} segment={s}/>)}
  {trace.windows.map((s,i)=><Wall key={`window-${i}`} segment={s} window/>)}
  {trace.doors.map((s,i)=><Wall key={`door-${i}`} segment={s} door/>)}
  {trace.furniture.map((item,i)=><Furniture key={i} item={item}/>)}
 </group>;
}
function SuppliedModel({url}:{url:string}){const {scene}=useGLTF(url);return <primitive object={scene}/>;}
function Panorama({url}:{url:string}){const texture=useTexture(url);return <mesh><sphereGeometry args={[100,64,32]}/><meshBasicMaterial map={texture} side={BackSide}/></mesh>;}
function PanoramaZoom(){
 const {camera,gl,invalidate}=useThree();
 useEffect(()=>{
  if(!(camera instanceof PerspectiveCamera))return;
  const element=gl.domElement;let pinch:number|null=null;
  const zoom=(delta:number)=>{camera.fov=Math.max(35,Math.min(85,camera.fov+delta));camera.updateProjectionMatrix();invalidate();};
  const wheel=(e:WheelEvent)=>{e.preventDefault();zoom(e.deltaY*.035);};
  const start=(e:TouchEvent)=>{pinch=e.touches.length===2?Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY):null;};
  const move=(e:TouchEvent)=>{if(e.touches.length!==2||pinch===null)return;e.preventDefault();const distance=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);zoom((pinch-distance)*.1);pinch=distance;};
  element.addEventListener('wheel',wheel,{passive:false});element.addEventListener('touchstart',start,{passive:true});element.addEventListener('touchmove',move,{passive:false});
  return ()=>{element.removeEventListener('wheel',wheel);element.removeEventListener('touchstart',start);element.removeEventListener('touchmove',move);};
 },[camera,gl,invalidate]);return null;
}
export default function InteriorScene({plan,tour=false}:{plan:ApartmentPlan;tour?:boolean}){
 return <Canvas shadows frameloop="demand" dpr={[1,1.5]} camera={tour?{position:[0,0,.01],fov:65}:{position:[12,15,16],fov:38}}>
  <color attach="background" args={['#eae5da']}/><ambientLight intensity={1.4}/><directionalLight position={[6,12,8]} intensity={2} castShadow shadow-mapSize={[1024,1024]}/>
  <Suspense fallback={null}>{tour&&plan.panorama?<Panorama url={plan.panorama}/>:<Bounds fit clip observe margin={1.25}>{plan.interiorModel?<SuppliedModel url={plan.interiorModel}/>:interiorTraces[plan.id]?<TracedApartment id={plan.id}/>:null}</Bounds>}</Suspense>
  {tour&&<PanoramaZoom/>}
  <OrbitControls makeDefault enableDamping enablePan={!tour} minDistance={tour?.01:7} maxDistance={tour?.01:45} minPolarAngle={tour?0:.15} maxPolarAngle={tour?Math.PI:Math.PI/2.1} enableZoom={!tour} minZoom={.6} maxZoom={2.5} target={[0,0,0]}/>
 </Canvas>;
}
