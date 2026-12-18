'use client';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Component, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Box, Expand, Minimize, MousePointer2, RotateCcw, ZoomIn, CarFront, Trees, Armchair, Shapes } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { ApartmentPlan, blocks, BlockId, buildingFloors, Locale, UnitSelection } from '@/data/project';
import { translations } from '@/data/translations';
import { sceneLocations, SceneLocationId } from '@/data/scene';
import { FloorHit } from '@/lib/floor-hit';
import FloorPlansDialog from '@/components/apartment-explorer/floor-plans-dialog';
const ComplexScene=dynamic(()=>import('./complex-scene'),{ssr:false});
class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode;onError:()=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){this.props.onError();}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export default function Explorer({locale,selection,onSelection,onOpenPlan}:{locale:Locale;selection:UnitSelection;onSelection:(s:UnitSelection)=>void;onOpenPlan:(plan:ApartmentPlan)=>void}) {
 const t=translations[locale];
 const {block,floor}=selection;
 const [load,setLoad]=useState(false);
 const [ready,setReady]=useState(false);
 const handleReady=useCallback(()=>setReady(true),[]);
 const [resetKey,setResetKey]=useState(0);
 const [focusKey,setFocusKey]=useState(0);
 const [retry,setRetry]=useState(0);
 const [full,setFull]=useState(false);
 const [floorPicker,setFloorPicker]=useState(false);
 const [hovered,setHovered]=useState<FloorHit|null>(null);
 const [tooltip,setTooltip]=useState({x:0,y:0});
 const [location,setLocation]=useState<SceneLocationId|null>(null);
 const [locationKey,setLocationKey]=useState(0);
 const touchCandidate=useRef<string|null>(null);
 const ref=useRef<HTMLDivElement>(null);
 const stage=useRef<HTMLDivElement>(null);
 const labelElements=useRef<(HTMLButtonElement|null)[]>([]);
 const reduced=useReducedMotion();
 const selected=blocks.find(b=>b.id===block)!;
 useEffect(()=>{
  const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){setLoad(true);observer.disconnect();}},{rootMargin:'150px'});
  if(ref.current) observer.observe(ref.current);
  return ()=>observer.disconnect();
 },[]);
 useEffect(()=>{const update=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',update);return ()=>document.removeEventListener('fullscreenchange',update);},[]);
 const handleHover=useCallback((hit:FloorHit|null)=>{
  setHovered(hit);
  if(hit&&stage.current){const bounds=stage.current.getBoundingClientRect();setTooltip({x:Math.max(12,Math.min(bounds.width-125,hit.clientX-bounds.left+16)),y:Math.max(65,Math.min(bounds.height-45,hit.clientY-bounds.top-40))});}
 },[]);
 function chooseBlock(id:BlockId,newFloor?:number){setLocation(null);setFocusKey(k=>k+1);handleHover(null);touchCandidate.current=null;onSelection({block:id,floor:newFloor??floor,position:null});}
 function openFloor(id:BlockId,newFloor:number){chooseBlock(id,newFloor);setFloorPicker(newFloor>=3);}
 function floorClick(hit:FloorHit){
  const key=`${hit.block}-${hit.floor}`;
  if(!hit.touch||touchCandidate.current===key){onSelection({block:hit.block,floor:hit.floor,position:null});setLocation(null);touchCandidate.current=null;setFloorPicker(hit.floor>=3);}
  else touchCandidate.current=key;
  handleHover(hit);
 }
 async function fullscreen(){
  if(document.fullscreenElement) await document.exitFullscreen();
  else if(ref.current?.requestFullscreen) await ref.current.requestFullscreen().catch(()=>{});
 }
 const fallback=<div className="scene-fallback"><Box size={32}/><p>{t.fallback}</p><button className="text-link" onClick={()=>{setReady(false);setRetry(r=>r+1);}}>{t.retry}<RotateCcw size={15}/></button></div>;
 return <>
  <div ref={ref} className="explorer-shell" id="building-explorer">
   <div className="model-stage" ref={stage} onPointerLeave={()=>{if(!hovered?.touch)handleHover(null);}}>
    <div className="model-top"><span className="live-dot"/>{t.live}<span className="model-version">360°</span></div>
    {load?<SceneBoundary key={retry} fallback={fallback} onError={handleReady}><ComplexScene block={block} floor={floor} onSelect={chooseBlock} resetKey={resetKey} focusKey={focusKey} reducedMotion={!!reduced} onReady={handleReady} labelElements={labelElements} hovered={hovered} onHover={handleHover} onFloorClick={floorClick} location={location} locationKey={locationKey}/></SceneBoundary>:<div className="model-poster"><Image src="/images/main_exterior_aerial_render.webp" alt={t.renderNote} fill sizes="(max-width: 800px) 100vw, 75vw"/><button className="button gold" onClick={()=>setLoad(true)}><Box size={18}/>{t.load3d}</button></div>}
    <div className="building-label-layer" hidden={!ready}>{blocks.map((b,index)=><button key={b.id} ref={element=>{labelElements.current[index]=element;}} className={`building-label ${block===b.id?'selected':''}`} onClick={()=>chooseBlock(b.id)} aria-label={`${t.block} ${b.id}`} aria-pressed={block===b.id}>{b.id}</button>)}</div>
    {load&&!ready&&<div className="scene-loading-overlay"><div className="scene-loading"><span className="loading-ring"/>{t.loading}</div></div>}
    {hovered&&<div className="floor-tooltip" role="status" data-block={hovered.block} data-floor={hovered.floor} style={{left:tooltip.x,top:tooltip.y}}>{String(hovered.floor).padStart(2,'0')}{locale==='mn'?'-р давхар':' / Floor'}</div>}
    <div className="model-tools"><button onClick={()=>{setLocation(null);handleHover(null);setResetKey(v=>v+1);onSelection({...selection,position:null});}} aria-label={t.reset} title={t.reset}><RotateCcw size={18}/></button><button onClick={fullscreen} aria-label={full?t.exitFullscreen:t.fullscreen} title={t.fullscreen}>{full?<Minimize size={18}/>:<Expand size={18}/>}</button></div>
    <div className="model-instructions"><span><MousePointer2 size={13}/>{t.rotate}</span><span><ZoomIn size={14}/>{t.zoom}</span></div>
    <div className="north-indicator"><span>N</span><ArrowUpRight size={24}/></div>
   </div>
   <aside className="explorer-panel" aria-label={t.selected}>
    <div className="scene-location-menu"><p>{locale==='mn'?'Хотхоны орчин':'Explore the surroundings'}</p>{sceneLocations.map(item=>{const Icon=item.id.includes('parking')?CarFront:item.id==='playground'?Shapes:item.id==='landscape'?Trees:Armchair;return <button key={item.id} aria-pressed={location===item.id} onClick={()=>{setLocation(item.id);setLocationKey(k=>k+1);handleHover(null);}}><Icon size={15}/><span>{locale==='mn'?item.mn:item.en}</span><ArrowUpRight size={13}/></button>;})}</div>
    <div className="step-title"><span>01</span><h3>{t.selectBlock}</h3></div>
    <div className="block-options">{blocks.map(b=><button key={b.id} className={block===b.id?'active':''} onClick={()=>chooseBlock(b.id)} aria-pressed={block===b.id}><span>{b.id}</span>{t.block}</button>)}</div>
    <div className="handover-small"><span>{t.planned}</span><strong>{selected.handover}</strong></div>
    <div className="panel-divider"/>
    <div className="step-title"><span>02</span><h3>{t.selectFloor}</h3><b>{String(floor).padStart(2,'0')}</b></div>
    <div className="floor-options">{buildingFloors.map(f=><button key={f} onClick={()=>openFloor(block,f)} className={`${floor===f?'active':''} ${f<=2?'commercial-floor':''}`} aria-label={`${t.floor} ${f}`} aria-pressed={floor===f}>{f}</button>)}</div>
    {hovered?.touch&&<button className="confirm-floor" onClick={()=>openFloor(hovered.block,hovered.floor)}>{String(hovered.floor).padStart(2,'0')}{locale==='mn'?'-р давхрыг сонгох':' / Select floor'}</button>}
    <p className="microcopy">{locale==='mn'?'1–2 давхар · Худалдаа, үйлчилгээ\n3–12 давхар · Орон сууц':'Floors 1–2 · Commercial & services\nFloors 3–12 · Residential'}</p>
    {floor>=3?<button className="browse-selected-floor" onClick={()=>setFloorPicker(true)}>{locale==='mn'?'Давхрын төлөвлөлтүүдийг үзэх':'Browse floor plans'}<ArrowUpRight size={16}/></button>:<p className="commercial-floor-note">{locale==='mn'?'Худалдаа, үйлчилгээний давхар':'Commercial & service floor'}</p>}
   </aside>
  </div>
  {floorPicker&&<FloorPlansDialog block={block} floor={floor} locale={locale} onClose={()=>setFloorPicker(false)} onSelect={plan=>{setFloorPicker(false);onOpenPlan(plan);}}/>}
 </>;
}
