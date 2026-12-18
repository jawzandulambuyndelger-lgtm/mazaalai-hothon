'use client';
import Image from 'next/image';
import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Box, Facebook, MapPin, Menu, X } from 'lucide-react';
import { ApartmentPlan, blocks, contact, Locale, pricing, project, UnitSelection } from '@/data/project';
import { translations } from '@/data/translations';
import Explorer from '@/components/3d/explorer';
import PlanDialog from '@/components/apartment-explorer/plan-dialog';
import LocationSection from '@/components/sections/location';

const sectionIds=['home','about','explorer','environment','location','contact'];
function Reveal({children,className='',delay=0}:{children:ReactNode;className?:string;delay?:number}) {
 const reduced=useReducedMotion();
 return <motion.div className={className} initial={{opacity:reduced?1:0,y:reduced?0:30}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.8,delay,ease:[.22,1,.36,1]}}>{children}</motion.div>;
}
function Counter({number,suffix=''}:{number:number;suffix?:string}) {
 const ref=useRef<HTMLSpanElement>(null);const inView=useInView(ref,{once:true});const reduced=useReducedMotion();
 useEffect(()=>{if(!inView||!ref.current)return;const element=ref.current;if(reduced){element.textContent=String(number);return;}const control=animate(0,number,{duration:1.6,ease:'easeOut',onUpdate:value=>{element.textContent=String(Math.round(value));}});return ()=>control.stop();},[inView,number,reduced]);
 return <><span ref={ref}>{number}</span>{suffix&&<small>{suffix}</small>}</>;
}
function Brand({footer=false}:{footer?:boolean}) {
 return <a className={`brand ${footer?'brand-footer':''}`} href="#home" aria-label="Мазаалай хотхон — Нүүр"><Image src="/images/mazaalai-bear.png" alt="" width={64} height={50} priority={!footer}/><span>МАЗААЛАЙ<small>Х О Т Х О Н</small></span></a>;
}
function Navigation({locale}:{locale:Locale}) {
 const t=translations[locale];const [scrolled,setScrolled]=useState(false);const [open,setOpen]=useState(false);const [active,setActive]=useState('home');
 const navigating=useRef<{id:string;until:number}|null>(null);
 useEffect(()=>{
  let frame=0;
  const update=()=>{
   frame=0;setScrolled(window.scrollY>35);
   const anchor=Math.max(110,Math.min(420,window.innerHeight*.4));
   const requested=navigating.current;
   if(requested){const target=document.getElementById(requested.id);if(target&&Math.abs(target.getBoundingClientRect().top-95)>15&&performance.now()<requested.until)return;navigating.current=null;}
   let current='home';
   for(const id of sectionIds){const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<=anchor)current=id;}
   if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)current='contact';
   setActive(current);
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  const cancel=()=>{navigating.current=null;schedule();};
  const observer=new IntersectionObserver(schedule,{rootMargin:'-90px 0px -60% 0px',threshold:[0,.1,.5]});
  sectionIds.forEach(id=>{const el=document.getElementById(id);if(el)observer.observe(el);});
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('wheel',cancel,{passive:true});window.addEventListener('touchstart',cancel,{passive:true});update();
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('wheel',cancel);window.removeEventListener('touchstart',cancel);};
 },[]);
 useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';const key=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};window.addEventListener('keydown',key);return ()=>{document.body.style.overflow=old;window.removeEventListener('keydown',key);};},[open]);
 return <header className={`site-header ${scrolled?'scrolled':''} ${open?'menu-open':''}`}><div className="nav-inner"><Brand/><nav className={open?'primary-nav open':'primary-nav'} aria-label={locale==='mn'?'Үндсэн цэс':'Main navigation'} id="primary-navigation">{sectionIds.map((id,i)=><a key={id} href={`#${id}`} onClick={e=>{e.preventDefault();setOpen(false);setActive(id);navigating.current={id,until:performance.now()+1800};document.getElementById(id)?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});window.history.replaceState(null,'',`#${id}`);}} className={active===id?'active':''} aria-current={active===id?'location':undefined}>{t.nav[i]}</a>)}</nav><div className="nav-actions"><button className="menu-button" aria-label={open?t.close:t.menu} aria-expanded={open} aria-controls="primary-navigation" onClick={()=>setOpen(!open)}>{open?<X size={24}/>:<Menu size={24}/>}</button></div></div></header>;
}
export default function Website({locale}:{locale:Locale}) {
 const t=translations[locale];const hero=useRef<HTMLElement>(null);const reduced=useReducedMotion();
 const [selection,setSelection]=useState<UnitSelection>({block:'A',floor:7,position:null});
 const [activePlan,setActivePlan]=useState<ApartmentPlan|null>(null);
 useEffect(()=>{document.documentElement.lang=locale;},[locale]);
 useLayoutEffect(()=>{
  if(reduced)return;
  const context=gsap.context(()=>{
   gsap.fromTo('.hero-reveal',{y:35,opacity:0},{y:0,opacity:1,duration:1.2,stagger:.13,delay:.15,ease:'power3.out'});
   gsap.fromTo('.hero-image',{scale:1.065},{scale:1,duration:2.5,ease:'power2.out'});
  },hero);
  return ()=>context.revert();
 },[reduced]);
 const stats=[{n:3,label:t.blocks},{n:12,label:t.floors},{n:270,label:t.homes},{n:70,suffix:'%',label:t.green}];
 return <>
  <a className="skip-link" href="#about">{t.skip}</a>
  <Navigation locale={locale}/>
  <main>
   <section className="hero" id="home" ref={hero}>
    <div className="hero-image"><Image src="/images/mazaalai-exterior-aerial.webp" alt={locale==='mn'?'Мазаалай хотхоны гадна архитектур: орон сууцны барилгууд, төвийн дээврийн тоглоомын талбай, ногоон орчин':'Mazaalai Khotkhon exterior aerial showing residential buildings, the central rooftop playground and landscaping'} fill priority sizes="100vw" quality={90}/></div>
    <div className="hero-shade"/>
    <div className="hero-content container"><div className="hero-reveal hero-eyebrow"><span/>{t.home}</div><p className="hero-project hero-reveal">MAZAALAI KHOTKHON</p><h1 className="hero-reveal">{t.hero1}<br/><em>{t.hero2}</em></h1><p className="hero-description hero-reveal">{t.heroDescription}</p><div className="hero-buttons hero-reveal"><a className="button gold" href="#explorer"><Box size={18}/>{t.explore}<ArrowUpRight size={19}/></a><a className="hero-secondary" href="#environment">{t.environmentTitle ? t.nav[4] : 'Ногоон орчин'}<ArrowRight size={18}/></a></div></div>
    <div className="hero-bottom container"><a className="scroll-link" href="#about"><span className="scroll-icon"><ArrowDown size={16}/></span>{t.scroll}</a><span className="hero-location"><MapPin size={14}/>{t.locationShort}</span></div>
    <span className="hero-side-label">A CONSIDERED WAY OF LIVING</span>
   </section>

   <section className="section about-section" id="about"><div className="container">
    <Reveal className="section-heading"><div><p className="eyebrow">{t.aboutLabel}</p><h2>{t.aboutTitle}</h2></div><div className="heading-description"><span className="tiny-line"/><p>{t.aboutText}</p></div></Reveal>
    <div className="stats-row">{stats.map((s,i)=><Reveal key={s.n} className="stat" delay={i*.08}><span className="stat-number"><Counter number={s.n} suffix={s.suffix}/></span><span className="stat-label">{s.label}</span></Reveal>)}</div>
    <Reveal className="about-visual"><div className="about-image"><Image src="/images/physical_scale_model_photo_2.webp" alt={t.source} fill sizes="(max-width: 800px) 100vw, 65vw"/><span className="image-caption">{t.source}<span>MAZAALAI / 01</span></span></div><div className="about-detail"><span className="detail-index">01 — 12</span><h3>{locale==='mn'?'Амьдралын бүх өнгө.\nНэгэн орон зайд.':'Every part of life.\nOne considered place.'}</h3><div className="floor-line"><span>01–02</span><p>{t.commercial.split('·')[1]}</p></div><div className="floor-line"><span>03–12</span><p>{t.residential.split('·')[1]}</p></div><p className="microcopy">{t.aboutFoot}</p><a className="text-link" href="#explorer">{t.explore}<ArrowDownRight size={18}/></a></div></Reveal>
   </div></section>

   <section className="section explorer-section" id="explorer"><div className="container"><Reveal className="section-heading"><div><p className="eyebrow">{t.explorerLabel}</p><h2>{t.explorerTitle}</h2></div><div className="heading-description"><p>{t.explorerDescription}</p><span className="explorer-caption"><span/>360° EXPERIENCE</span></div></Reveal><Explorer locale={locale} selection={selection} onSelection={setSelection} onOpenPlan={setActivePlan}/>{activePlan&&<PlanDialog plan={activePlan} locale={locale} onClose={()=>setActivePlan(null)} onChange={setActivePlan}/>}</div></section>

   <section className="environment-section" id="environment"><div className="container environment-layout"><Reveal className="environment-copy"><p className="eyebrow">{t.environmentLabel}</p><h2>{t.environmentTitle}</h2><p>{t.environmentText}</p><div className="green-stat"><span><Counter number={70} suffix="%"/></span><p>{t.green}</p></div><div className="environment-features">{t.environmentItems.map((item,i)=><div key={item}><span>{String(i+1).padStart(2,'0')}</span><p>{item}</p></div>)}</div></Reveal><Reveal className="environment-art"><div className="environment-image"><Image src="/images/mazaalai-exterior-aerial.webp" alt={locale==='mn'?'Төвийн 2 давхар барилгын дээврийн тоглоомын талбай болон хотхоны ногоон тохижилт':'Rooftop playground on the central two-floor building, with landscaped green areas'} fill sizes="(max-width: 800px) 100vw, 55vw"/></div><span className="environment-image-note">{t.renderNote}<span>02 / GREEN LIVING</span></span><span className="environment-outline"/></Reveal></div></section>

   <section className="section timeline-section" id="timeline"><div className="container"><Reveal className="section-heading"><div><p className="eyebrow">{t.timelineLabel}</p><h2>{t.timelineTitle}</h2></div></Reveal><div className="timeline">{blocks.map((b,i)=><Reveal key={b.id} className="timeline-item" delay={i*.1}><div className="timeline-top"><span>{t.block} {b.id}</span><span>0{i+1}</span></div><div className="timeline-track"><span/></div><p>{b.handover.split(' ')[1]}<small>{b.handover.split(' ')[0]}</small></p><span className="timeline-label">{t.planned}</span></Reveal>)}</div><Reveal className="pricing-strip"><div className="pricing-title"><span className="eyebrow">{t.pricingLabel}</span></div><div className="price standard-price"><span>{t.standardPrice}</span><strong>{pricing.standard.toLocaleString('en-US')}<small>{t.perSqm}</small></strong></div><div className="price promo-price"><span>{locale==='mn'?'Тусгай санал':'Special offer'}</span><p className="offer-intro">{locale==='mn'?'Эхний 100% бэлэн төлөлт хийсэн 10 хүнд':'For the first 10 buyers making 100% full payment'}</p><strong>{pricing.promotion.toLocaleString('en-US')}<small>{t.perSqm}</small></strong></div></Reveal></div></section>

   <LocationSection locale={locale}/>

   <section className="contact-section" id="contact"><div className="container"><Reveal className="contact-heading"><div><p className="eyebrow">{t.contactLabel}</p><h2>{t.contactTitle}</h2></div><a className="contact-call" href={`tel:+976${contact.phone}`}><span>{t.call}</span><strong>9989 4316 <ArrowUpRight/></strong></a></Reveal><div className="contact-links"><a href={contact.facebook} target="_blank" rel="noopener noreferrer"><Facebook size={19}/>{t.facebook}<ArrowUpRight size={17}/></a><a href={contact.facebookAlt} target="_blank" rel="noopener noreferrer">Facebook / Mazaalai Khotkhon<ArrowUpRight size={17}/></a><a href={contact.map} target="_blank" rel="noopener noreferrer"><MapPin size={18}/>Google Maps<ArrowUpRight size={17}/></a></div></div></section>
  </main>
  <footer className="site-footer"><div className="container"><div className="footer-main"><div><Brand footer/><p>{t.footer}</p></div><div className="contractor"><span>{t.contractor}</span><p>{project.contractor}</p></div><a href="#home" className="back-top" aria-label={t.nav[0]}><ArrowUpRight size={23}/></a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} MAZAALAI KHOTKHON. {t.rights}</span><span>UL A A N B A A T A R, M O N G O L I A</span></div></div></footer>
 </>;
}
