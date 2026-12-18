'use client';
import { RefObject, Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Group, Mesh, Vector3 } from 'three';
import gsap from 'gsap';
import { blocks, BlockId } from '@/data/project';
import { sceneLocations, SceneLocationId } from '@/data/scene';
import { FloorHit, buildingFloorAt } from '@/lib/floor-hit';
import { navigateCamera } from '@/lib/camera-navigation';
import { refreshStaticShadows } from '@/lib/scene-rendering';

type Props = { block: BlockId; floor: number; onSelect: (block: BlockId, floor?: number) => void; resetKey: number; focusKey:number; reducedMotion: boolean; onReady: () => void; labelElements: RefObject<(HTMLButtonElement | null)[]>; hovered:FloorHit|null; onHover:(hit:FloorHit|null)=>void; onFloorClick:(hit:FloorHit)=>void; location:SceneLocationId|null; locationKey:number; };
function Architecture({ onReady,onHover,onFloorClick }: Pick<Props, 'onReady'|'onHover'|'onFloorClick'>) {
 const { scene } = useGLTF('/models/mazaalai-complex.glb?v=rear-parking');
 const model = useMemo(()=>{
  const cloned=scene.clone(true);
  cloned.traverse(o=>{ if(o instanceof Mesh) { o.castShadow=true; o.receiveShadow=true; } });
  return cloned;
 },[scene]);
 useEffect(()=>onReady(),[onReady]);
 const touch=useRef(false);
 function floorHit(e:ThreeEvent<PointerEvent|MouseEvent>):FloorHit|null {
  if(e.object.name.endsWith('_paving'))return null;
  let node: Group | null = e.object as Group;
  while(node && !node.userData.blockId) node=node.parent as Group | null;
  if(node) {
   const id=node.userData.blockId as BlockId;
   if(!blocks.some(b=>b.id===id))return null;
   const normal=e.face?.normal.clone().transformDirection(e.object.matrixWorld);
   const floor=buildingFloorAt(e.point.y,!!normal&&Math.abs(normal.y)<.35);
   if(floor!==null)return {block:id,floor,clientX:e.nativeEvent.clientX,clientY:e.nativeEvent.clientY,touch:touch.current};
  }
  return null;
 }
 return <primitive object={model} onPointerDown={(e:ThreeEvent<PointerEvent>)=>{touch.current=e.pointerType==='touch';}} onPointerMove={(e:ThreeEvent<PointerEvent>)=>{if(e.pointerType==='touch'||e.buttons)return;const hit=floorHit(e);e.stopPropagation();onHover(hit);}} onPointerOut={()=>{if(!touch.current)onHover(null);}} onClick={(e:ThreeEvent<MouseEvent>)=>{if(e.delta>4)return;const hit=floorHit(e);e.stopPropagation();if(hit)onFloorClick(hit);}} />;
}
function Scene({ block, floor, resetKey, focusKey,reducedMotion, onReady, labelElements,hovered,onHover,onFloorClick,location,locationKey }: Props) {
 const controls=useRef<OrbitControlsImpl>(null);
 const floorHighlight=useRef<Mesh>(null);
 const locationHighlight=useRef<Mesh>(null);
 const cameraTween=useRef<gsap.core.Tween|null>(null);
 const { camera,invalidate,size,gl }=useThree();
 const modelReady=useCallback(()=>{refreshStaticShadows(gl);invalidate();onReady();},[gl,invalidate,onReady]);
 const aspect=size.width/Math.max(1,size.height);
 const viewportKey=`${size.width}-${size.height}`;
 const selected=blocks.find(b=>b.id===block)!;
 const highlightBlock=blocks.find(b=>b.id===(hovered?.block??block))!;
 const highlightFloor=hovered?.floor??floor;
 const locationTarget=sceneLocations.find(l=>l.id===location);
 const initial=useRef(true);
 const previousReset=useRef(resetKey);
 const previousViewport=useRef(viewportKey);
 const labelPoint=useMemo(()=>new Vector3(),[]);
 // React owns the DOM labels outside the Canvas. Only their projected transforms
 // are updated here, avoiding independent DOM roots during Suspense transitions.
 useFrame(()=>{
  blocks.forEach((b,index)=>{
   const element=labelElements.current[index];
   if(!element)return;
   labelPoint.set(b.position[0],46,b.position[2]).project(camera);
   element.style.visibility=labelPoint.z>=-1&&labelPoint.z<=1?'visible':'hidden';
   element.style.transform=`translate3d(${(labelPoint.x+1)*size.width/2}px,${(1-labelPoint.y)*size.height/2}px,0) translate(-50%,-50%)`;
  });
 });
 useEffect(()=>{
  if(!floorHighlight.current)return;
  const tween=gsap.to(floorHighlight.current.position,{y:(highlightFloor-.5)*3.2,duration:reducedMotion||hovered?0:.35,ease:'power2.inOut',onUpdate:invalidate});
  return ()=>{tween.kill();};
 },[highlightFloor,hovered,reducedMotion,invalidate]);
 useEffect(()=>{
  if(!controls.current) return;
  const overview=initial.current || previousReset.current!==resetKey || previousViewport.current!==viewportKey;
  initial.current=false;previousReset.current=resetKey;previousViewport.current=viewportKey;
  const [x,,z]=selected.position;
  const destination=!overview&&locationTarget?locationTarget:null;
  const target=destination?new Vector3(...destination.target):overview?new Vector3(0,13,0):new Vector3(x,19,z);
  // Keep the entire site in view on portrait canvases rather than cropping its sides.
  const fit=Math.max(1,(overview?1.15:.9)/aspect);
  const offset=destination?new Vector3(...destination.offset):overview?new Vector3(78,77,145):new Vector3(52,46,84);
  const position=target.clone().add(offset.multiplyScalar(fit));
  cameraTween.current?.kill();
  cameraTween.current=navigateCamera(camera,controls.current,target,position,invalidate,reducedMotion);
  return ()=>{cameraTween.current?.kill();};
 },[block,resetKey,focusKey,camera,invalidate,reducedMotion,selected.position,aspect,viewportKey,locationTarget,locationKey]);
 useEffect(()=>{
  if(!locationHighlight.current)return;
  const material=locationHighlight.current.material as import('three').MeshBasicMaterial;
  material.opacity=locationTarget ? .55 : 0;invalidate();
  const tween=gsap.to(material,{opacity:0,duration:reducedMotion?0:2.5,delay:1.2,onUpdate:invalidate});
  return ()=>{tween.kill();};
 },[locationTarget,locationKey,reducedMotion,invalidate]);
 return <>
  <color attach="background" args={['#e9e9df']} />
  <hemisphereLight args={['#fcf9eb','#6d7f63',1.6]} />
  <directionalLight position={[30,80,40]} intensity={2.5} castShadow shadow-mapSize={[2048,2048]} shadow-camera-left={-75} shadow-camera-right={75} shadow-camera-top={75} shadow-camera-bottom={-75} shadow-camera-far={220} shadow-bias={-.0005} shadow-normalBias={.12} />
  <Suspense fallback={null}>
   <Architecture onReady={modelReady} onHover={onHover} onFloorClick={onFloorClick} />
  </Suspense>
  <mesh position={[0,-1.7,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[1000,1000]} /><meshStandardMaterial color="#e9e9df" roughness={1}/></mesh>
  {/* Transparent, dimensionally approximate overlays never imply an apartment layout. */}
  <group position={highlightBlock.position}>
   <mesh ref={floorHighlight} position={[0,20.8,0]} raycast={()=>null}><boxGeometry args={[15.4,3.2,25.4]} /><meshBasicMaterial color="#e5b55d" transparent opacity={.39} depthWrite={false} /></mesh>
  </group>
  <mesh ref={locationHighlight} position={locationTarget?.highlight??[0,-5,0]} raycast={()=>null}><boxGeometry args={locationTarget?.size??[1,1,1]}/><meshBasicMaterial color="#c9a45c" transparent opacity={0} depthWrite={false}/></mesh>
  <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={.08} target={[0,13,0]} minDistance={35} maxDistance={500} minPolarAngle={.18} maxPolarAngle={Math.PI/2.08} enablePan={false} rotateSpeed={.65} zoomSpeed={.8} onStart={()=>{cameraTween.current?.kill();onHover(null);}} />
 </>;
}
export default function ComplexScene(props: Props) {
 return <Canvas shadows frameloop="demand" dpr={[1,1.6]} camera={{position:[78,90,145],fov:40,near:.5,far:1200}} gl={{antialias:true,powerPreference:'high-performance'}} onCreated={({gl})=>{gl.setClearColor('#e9e9df');gl.shadowMap.autoUpdate=false;}}><Scene {...props}/></Canvas>;
}
