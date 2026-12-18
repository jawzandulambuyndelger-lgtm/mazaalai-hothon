'use client';
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ApartmentPlan, BlockId, getFloorPlans, Locale } from '@/data/project';
import PlanCard from './plan-card';
export default function FloorPlansDialog({block,floor,locale,onClose,onSelect}:{block:BlockId;floor:number;locale:Locale;onClose:()=>void;onSelect:(plan:ApartmentPlan)=>void}){
 const ref=useRef<HTMLDialogElement>(null),mn=locale==='mn';
 const {plans}=getFloorPlans(block,floor);
 useEffect(()=>{const dialog=ref.current;dialog?.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return ()=>{document.body.style.overflow=old;dialog?.close();};},[]);
 return <dialog ref={ref} className="floor-plans-dialog" onCancel={onClose} onClick={e=>{if(e.target===ref.current)onClose();}} aria-labelledby="floor-plans-title">
  <header className="floor-plans-heading"><div><p className="eyebrow">{mn?'ТӨЛӨВЛӨЛТИЙН СОНГОЛТ':'EXPLORE FLOOR PLANS'}</p><h2 id="floor-plans-title">{block} {mn?'блок':'Block'} <span>/</span> {String(floor).padStart(2,'0')}{mn?'-р давхар':' / Floor'}</h2></div><button className="icon-button" onClick={onClose} aria-label={mn?'Хаах':'Close'}><X size={21}/></button></header>
  <div className="floor-plan-grid">{plans.map(plan=><PlanCard key={plan.id} plan={plan} locale={locale} compact onSelect={onSelect}/>)}</div>
 </dialog>;
}
