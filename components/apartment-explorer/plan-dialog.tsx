'use client';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { Box, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { allApartmentPlans, ApartmentPlan, Locale } from '@/data/project';
import { planRoomAreas } from '@/data/plan-details';
import { interiorTraces } from '@/data/interiors';
import { translations } from '@/data/translations';
const InteriorScene=dynamic(()=>import('./interior-scene'),{ssr:false});

export default function PlanDialog({plan,locale,onClose,onChange}:{plan:ApartmentPlan;locale:Locale;onClose:()=>void;onChange:(plan:ApartmentPlan)=>void}){
 const t=translations[locale],mn=locale==='mn';
 const ref=useRef<HTMLDialogElement>(null);
 const [view,setView]=useState<'details'|'model'>('details');
 const [loadedImage,setLoadedImage]=useState<string|null>(null);
 useEffect(()=>{
  const dialog=ref.current;dialog?.showModal();
  const overflow=document.body.style.overflow;document.body.style.overflow='hidden';
  return ()=>{document.body.style.overflow=overflow;dialog?.close();};
 },[]);
 const index=allApartmentPlans.findIndex(p=>p.id===plan.id);
 const modelAvailable=!!(plan.interiorModel||interiorTraces[plan.id]);
 const areas=planRoomAreas[plan.id]??[];
 function next(direction:number){setView('details');onChange(allApartmentPlans[(index+direction+allApartmentPlans.length)%allApartmentPlans.length]);}
 return <dialog ref={ref} className="plan-dialog compact-plan-dialog" onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose();}} aria-labelledby="plan-dialog-title">
  <div className="dialog-layout">
   <div className="dialog-heading"><div><span className="eyebrow">MAZAALAI KHOTKHON</span><h2 id="plan-dialog-title">{plan.area.toFixed(2)} <small>м²</small> <span> / {plan.rooms} {t.room}</span></h2></div><button className="icon-button" onClick={onClose} aria-label={t.close}><X size={21}/></button></div>
   <div className="plan-view-tabs"><button onClick={()=>setView('details')} aria-pressed={view==='details'}>{mn?'Дэлгэрэнгүй':'Details'}</button><button onClick={()=>setView('model')} aria-pressed={view==='model'}>{mn?'Тавилгатай 3D төлөвлөлт':'Furnished 3D plan'}</button></div>
   {view==='details'?<div className="plan-details-layout">
    <div className="plan-detail-image" aria-busy={loadedImage!==plan.id}><Image src={plan.preview} alt={`${plan.area.toFixed(2)} м² ${t.plan}`} fill sizes="(max-width: 700px) 90vw, 52vw" priority onLoad={()=>setLoadedImage(plan.id)}/>{loadedImage!==plan.id&&<div className="plan-image-loading"><span className="loading-ring"/><span>{mn?'Төлөвлөлтийг ачаалж байна…':'Loading floor plan…'}</span></div>}</div>
    <aside className="plan-detail-copy"><span className="eyebrow">{mn?'ОРОН СУУЦНЫ ТӨЛӨВЛӨЛТ':'APARTMENT LAYOUT'}</span><h3>{plan.rooms} {t.room} {mn?'орон сууц':'apartment'}</h3><div className="plan-total-area"><span>{mn?'Нийт талбай':'Total area'}</span><strong>{plan.area.toFixed(2)} <small>м²</small></strong></div><dl className="room-area-list">{areas.map((room,i)=><div key={`${room.mn}-${i}`}><dt>{mn?room.mn:room.en}</dt><dd>{room.area.toFixed(2)} <span>м²</span></dd></div>)}</dl></aside>
   </div>:modelAvailable?<div className="interior-viewport"><InteriorScene key={`${plan.id}-${view}`} plan={plan} tour={false}/></div>:<div className="interior-unavailable"><Box size={28}/><p>{mn?'Энэ төлөвлөлтийн 3D загвар бэлтгэгдэж байна.':'A 3D model is being prepared for this plan.'}</p><button className="text-link" onClick={()=>setView('details')}>{mn?'Дэлгэрэнгүй рүү буцах':'Back to details'}</button></div>}
   {view==='model'&&modelAvailable&&<p className="interior-note">{mn?'Эх зурагт тулгуурласан, хэмжээсгүй 3D тайлбар дүрслэл. Чирж эргүүлэх, гүйлгэж ойртуулах боломжтой.':'An unmeasured 3D interpretation of the supplied image. Drag to orbit and scroll to zoom.'}</p>}
   <div className="compact-dialog-footer"><div className="plan-pagination"><button onClick={()=>next(-1)} aria-label={mn?'Өмнөх төлөвлөлт':'Previous plan'}><ChevronLeft size={18}/></button><span>{index+1} / {allApartmentPlans.length}</span><button onClick={()=>next(1)} aria-label={mn?'Дараагийн төлөвлөлт':'Next plan'}><ChevronRight size={18}/></button></div></div>
  </div>
 </dialog>;
}
