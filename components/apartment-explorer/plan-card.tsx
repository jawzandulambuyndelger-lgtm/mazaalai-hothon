'use client';
import Image from 'next/image';
import { ArrowRight, Maximize2 } from 'lucide-react';
import { ApartmentPlan, Locale } from '@/data/project';
import { planRoomAreas } from '@/data/plan-details';
import { translations } from '@/data/translations';

export default function PlanCard({plan,locale,onSelect,compact=false}:{plan:ApartmentPlan;locale:Locale;onSelect:(plan:ApartmentPlan)=>void;compact?:boolean}){
 const t=translations[locale];
 const mn=locale==='mn';
 const areas=planRoomAreas[plan.id]??[];
 const summaryText=areas.length>0
   ? areas.slice(0,3).map(a=>(mn?a.mn:a.en).toLowerCase()).join(', ')+'…'
   : (mn?`${plan.rooms} өрөө бүхий орон сууц.`:`${plan.rooms}-room residential layout.`);

 return <div className={`plan-card-reference ${compact?'compact-card':''}`} data-plan-id={plan.id}>
  <div className="card-media-wrapper">
   <div className="card-badge-row">
    <span className="card-badge">{plan.rooms} {t.room}</span>
    <span className="card-badge-muted">МАЗААЛАЙ</span>
   </div>
   <div className="card-image-box" onClick={()=>onSelect(plan)} role="button" tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')onSelect(plan);}} aria-label={`${plan.rooms} ${t.room} · ${plan.area.toFixed(2)} м² — ${t.viewPlan}`}>
    <Image src={plan.preview} alt={`${plan.area.toFixed(2)} м² — ${t.plan}`} width={850} height={900} sizes={compact?'(max-width: 600px) 90vw, (max-width: 900px) 45vw, 30vw':'(max-width: 600px) 90vw, 30vw'}/>
    <span className="card-expand-btn"><Maximize2 size={15}/></span>
   </div>
  </div>
  <div className="card-body">
   <div className="card-primary-row">
    <div className="card-area-stat">
     <strong>{plan.area.toFixed(2)} <small>м²</small></strong>
    </div>
    <div className="card-room-stat">
     <span className="room-icon-grid">⊞</span>
     <span>{plan.rooms} {t.room}</span>
    </div>
   </div>
   <p className="card-description">{summaryText}</p>
   <div className="card-divider"/>
   <button className="card-action-btn" onClick={()=>onSelect(plan)}>
    <span>{mn?'Дэлгэрэнгүй үзэх':'View details'}</span>
    <ArrowRight size={16}/>
   </button>
  </div>
 </div>;
}
