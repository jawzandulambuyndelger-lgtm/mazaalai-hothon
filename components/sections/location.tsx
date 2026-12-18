'use client';
import Image from 'next/image';
import { useState } from 'react';
import { ArrowUpRight, Building2, GraduationCap, HeartPulse, MapPin } from 'lucide-react';
import { contact, Locale } from '@/data/project';
import { locationCategories, nearbyPlaces, NearbyCategory } from '@/data/locations';
export default function LocationSection({locale}:{locale:Locale}) {
 const [category,setCategory]=useState<NearbyCategory>('all');
 const [active,setActive]=useState<string|null>(null);
 const places=nearbyPlaces.filter(p=>category==='all'||p.category===category);
 const mn=locale==='mn';
 return <section className="location-section redesigned-location" id="location"><div className="container">
  <p className="eyebrow">06 / {mn?'БАЙРШИЛ':'THE LOCATION'}</p>
  <div className="nearby-layout"><div className="nearby-map-column"><div className="nearby-map">
   <Image src="/images/project-location-reference.webp" alt={mn?'Төслөөс ирүүлсэн Баянхошуу орчмын байршлын зураг':'Location image of the Bayankhoshuu area supplied by the project'} width={644} height={338} sizes="(max-width: 800px) 100vw, 55vw"/>
   {places.map(p=><button key={p.id} style={{left:`${p.x}%`,top:`${p.y}%`}} className={`nearby-marker ${active===p.id?'active':''}`} aria-label={mn?p.name:p.english} aria-pressed={active===p.id} onClick={()=>setActive(p.id)}><MapPin size={20}/></button>)}
   <a className="project-map-marker" href={contact.map} target="_blank" rel="noopener noreferrer" aria-label="Мазаалай хотхон — Google Maps" style={{left:'53.6%',top:'57%'}}><span>М</span></a>
  </div></div>
  <div className="nearby-content"><h2>{mn?'Өдөр тутмын\nхэрэгцээнд ойр.':'Close to your\neveryday essentials.'}</h2><p className="nearby-address">{mn?'Сонгинохайрхан дүүрэг, 7-р хороо, Баянхошуу орчим.':'Bayankhoshuu area, 7th khoroo, Songinokhairkhan District.'}</p>
   <div className="nearby-tabs" role="tablist" aria-label={mn?'Ойр орчмын ангилал':'Nearby categories'}>{locationCategories.map(c=><button key={c.id} role="tab" aria-selected={category===c.id} aria-controls="nearby-results" id={`category-${c.id}`} onClick={()=>{setCategory(c.id);setActive(null);}}>{mn?c.mn:c.en}</button>)}</div>
   <div id="nearby-results" role="tabpanel" aria-labelledby={`category-${category}`} className="nearby-list">{places.length?places.map((p,i)=>{const Icon=p.category==='education'?GraduationCap:p.category==='health'?HeartPulse:Building2;return <button key={p.id} onClick={()=>setActive(p.id)} aria-pressed={active===p.id} className={active===p.id?'active':''}><span className="nearby-list-icon"><Icon size={20}/></span><span>{mn?p.name:p.english}</span><span className="nearby-list-number">0{i+1}</span><ArrowUpRight size={17}/></button>;}):<p className="nearby-empty">{mn?'Энэ ангиллын баталгаажсан мэдээлэл хараахан ирээгүй байна.':'Verified places for this category have not been supplied yet.'}</p>}</div>
   <a className="text-link" href={contact.map} target="_blank" rel="noopener noreferrer">{mn?'Байршлыг Google Maps дээр нээх':'Open project location in Google Maps'}<ArrowUpRight size={17}/></a>
  </div></div>
 </div></section>;
}
