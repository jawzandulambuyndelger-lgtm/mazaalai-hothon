'use client';
import { useState } from 'react';
import { allApartmentPlans, ApartmentPlan, Locale } from '@/data/project';
import { translations } from '@/data/translations';
import PlanCard from './plan-card';
import PlanDialog from './plan-dialog';

export default function Catalogue({locale,plan,onPlanSelect}:{locale:Locale;plan:ApartmentPlan|null;onPlanSelect:(plan:ApartmentPlan|null)=>void}) {
 const t=translations[locale];
 const [filter,setFilter]=useState(0);
 const visible=allApartmentPlans.filter(p=>!filter||p.rooms===filter);
 return <>
  <div className="catalogue-filters"><div className="room-filters" role="group" aria-label={t.apartmentType}>{[0,1,2,3].map(n=><button key={n} className={filter===n?'active':''} onClick={()=>setFilter(n)} aria-pressed={filter===n}>{n?`${n} ${t.room}`:t.all}<span>{allApartmentPlans.filter(p=>!n||p.rooms===n).length}</span></button>)}</div><span className="catalogue-range">35.47 — 74.80 м²</span></div>
  <div className="plan-grid" id="plan-catalogue">{visible.map(p=><PlanCard key={p.id} plan={p} locale={locale} onSelect={onPlanSelect}/>)}</div>
  <p className="catalogue-notice">{t.catalogueNote}</p>
  {plan&&<PlanDialog plan={plan} locale={locale} onClose={()=>onPlanSelect(null)} onChange={onPlanSelect}/>}
 </>;
}
