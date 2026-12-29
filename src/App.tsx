import {Fragment,useEffect,useLayoutEffect,useRef,useState,type ReactNode} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Page,{Loop,calm,Pull,soft} from './Page';
import {contact,drift,lead,machines,places,results,services,stage} from './data';

gsap.registerPlugin(ScrollTrigger);
let lenis:Lenis|null=null;

/* ---------- small pieces ---------- */
const Ext=()=><><svg className="ext" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 8 8 2M3 2h5v5"/></svg><span className="sr"> (opens in a new tab)</span></>;
const Letters=({s}:{s:string})=><><span className="sr">{s}</span>{s.split(' ').map((w,i)=><span className="wd" aria-hidden="true" key={i}>{[...w].map((c,j)=><i className="ch" key={j}>{c}</i>)}</span>)}</>;

/* Two-tone statement: first line red, the rest in ink. Words arrive one by one. */
function Say({label,red,ink,small}:{label:string;red:string;ink:string;small:string}){
  const r=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{if(calm())return;const c=gsap.context(()=>{
    const st={trigger:r.current,start:'top 78%'};
    gsap.from('.lb,.sm',{opacity:0,y:24,duration:.8,ease:'power3.out',stagger:.5,scrollTrigger:st});
    gsap.fromTo('.w',{opacity:0,filter:'blur(8px)',y:14},{opacity:1,filter:'blur(0px)',y:0,duration:.7,ease:'power2.out',stagger:.07,scrollTrigger:st});
  },r);return()=>c.revert()},[]);
  const words=(s:string,k:string)=>s.split(' ').map((w,i)=><Fragment key={k+i}><span className={'w '+k}>{w}</span>{' '}</Fragment>);
  return <div className="say" ref={r}><p className="lb">{label}</p><h2>{words(red,'r')}<br/>{words(ink,'k')}</h2><p className="sm">{small}</p></div>;
}

/* Giant italic heading with two small red labels hung on its corners. */
function Head({t,tl,br,l,m,r:right,tag:T='h2'}:{t:string;tl:string;br:string;l:string;m:string;r:string;tag?:'h2'|'p'}){
  const r=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{if(calm())return;const c=gsap.context(()=>{
    const st={trigger:r.current,start:'top 88%'};
    gsap.fromTo('.ch',{yPercent:110},{yPercent:0,duration:1,ease:'power4.out',stagger:.035,scrollTrigger:st});
    gsap.from('.lb,.ft>*',{opacity:0,y:16,duration:.8,delay:.35,stagger:.08,ease:'power3.out',scrollTrigger:st});
  },r);return()=>c.revert()},[]);
  return <div className="head" ref={r}><div className="ttl"><span className="lb a">{tl}</span><T><Letters s={t}/></T><span className="lb b">{br}</span></div>
    <div className="ft"><span>{l}</span><p>{m}</p><span>{right}</span></div></div>;
}

/* ---------- navigation ---------- */
function Nav({dark,flip}:{dark:boolean;flip:()=>void}){
  const[o,setO]=useState(false);
  useEffect(()=>{const k=(e:KeyboardEvent)=>e.key=='Escape'&&setO(false);addEventListener('keydown',k);return()=>removeEventListener('keydown',k)},[]);
  const links=[['Home','#top'],['Projects','#projects'],['Services','#services'],['Showreel','#showreel'],['Machines','#machines'],['Contact','#contact']];
  return <><header className={'nav'+(o?' open':'')}>
    <div className="bar">
      <button type="button" className="sun" title={dark?'Light theme':'Dark theme'} aria-label={dark?'Use light theme':'Use dark theme'} onClick={flip}><svg viewBox="0 0 24 24" width="22" aria-hidden="true">{dark?<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.500Z" fill="currentColor"/>:<><circle cx="12" cy="12" r="4" fill="currentColor"/>{Array.from({length:8},(_,i)=><path key={i} d="M12 2.500v3" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" transform={`rotate(${i*45} 12 12)`}/>)}</>}</svg></button>
      <a className="logo" href="#top" onClick={()=>setO(false)}>Pratham Bhowmik</a>
      <button type="button" className="burger" title={o?'Close menu':'Open menu'} aria-label={o?'Close menu':'Open menu'} aria-expanded={o} onClick={()=>setO(!o)}><i/><i/><i/></button>
    </div>
    <div className="drop" inert={!o||undefined}><div><p>Navigation</p>{links.map(l=><a key={l[0]} href={l[1]} onClick={()=>setO(false)}>{l[0]}</a>)}
      <p>Elsewhere</p><span className="row"><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href={contact.youtube} target="_blank" rel="noreferrer">YouTube</a><a href={contact.resume} target="_blank" rel="noreferrer">Resume</a></span></div></div>
  </header>{o&&<div className="shade" onClick={()=>setO(false)}/>}</>;
}

/* ---------- hero ---------- */
function Hero(){
  const r=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    const el=r.current!;const img=el.querySelector<HTMLImageElement>('.me')!;
    if(calm()){el.classList.add('set');return}
    const c=gsap.context(()=>{gsap.set('.lines .ch',{opacity:0,yPercent:60});gsap.set('.tag .ch',{opacity:0,y:40});gsap.set('.hb>*',{opacity:0,y:20})},r);
    let dead=false;
    const go=()=>{if(dead)return;c.add(()=>{gsap.timeline()
      .to('.tag .ch',{opacity:1,y:0,duration:.7,ease:'back.out(1.6)',stagger:.04},.15)
      .to('.cur i',{yPercent:-101,duration:1.05,ease:'power4.inOut',stagger:.13},.95)
      .fromTo('.me',{scale:1.14},{scale:1,duration:1.7,ease:'power3.out'},1.15)
      .to('.lines .ch',{opacity:1,yPercent:0,duration:.95,ease:'power3.out',stagger:.045},1.45)
      .to('.hb>*',{opacity:1,y:0,duration:.8,stagger:.08,ease:'power3.out'},2.1)
      .add(()=>el.classList.add('set'))})};
    Promise.race([Promise.all([img.decode().catch(()=>{}),document.fonts.ready]),new Promise(f=>setTimeout(f,12000))]).then(go);
    return()=>{dead=true;c.revert()};
  },[]);
  return <section className="hero" ref={r} id="top"><div className="pin">
    <picture><source media="(max-width:800px) and (max-aspect-ratio:62/100)" srcSet="img/hero-m.webp"/><img className="me" src="img/hero.webp" fetchPriority="high" alt="Pratham Bhowmik in a red turtleneck, arms folded, smiling"/></picture>
    {drift.map((d,i)=><div className={'dr d'+i} key={i} aria-hidden="true"><div>{[...d,...d].map((s,j)=><img key={j} src={soft(s)} alt=""/>)}</div></div>)}
    <div className="cur" aria-hidden="true"><i/><i/></div>
    <div className="ht"><p className="tag"><Letters s="Motion x AI"/></p><h1 className="lines"><Letters s="Pratham Bhowmik"/></h1></div>
    <div className="hb"><span>Motion design</span><p>Motion designer and AI film maker. I cut paper, build puppets, set type and direct AI.</p><span>AI films</span></div>
  </div></section>;
}

/* ---------- sections ---------- */
function Services(){
  const Col=({k}:{k:number})=><div className={'col c'+k}>{services.filter((_,i)=>i%2==k).map(s=><a key={s.t} href={s.go}><span className="im"><img src={s.img} alt="" style={{objectPosition:s.pos}} loading="lazy"/><img className="so" src={soft(s.img)} alt="" style={{objectPosition:s.pos}} loading="lazy"/></span><h3>{s.t}<em>See the work</em></h3></a>)}</div>;
  return <div className="serv"><Col k={0}/><Col k={1}/></div>;
}

/* Each project is a window cut in the page: the picture stays put, the edge wipes past it. */
function Stage(){return <div className="stage">{lead.map(w=>{const s=stage[w.id];return <a className="win" href={'#/'+w.id} key={w.id}><div className="fix"><img className="bg" src={soft(s.bg)} alt="" loading="lazy"/><span className="dim"/>
  <h3>{w.t}</h3><span className="tall">{s.loop?<Loop src={s.loop} poster={s.still}/>:<Pull src={s.still}/>}</span><span className="pill light">{w.yt||w.full?'Watch the film':'Open project'}</span>
  <div className="cap"><span><em>Year</em> {w.year}</span><span>{w.tag}</span><span><em>Tools</em> {w.tools}</span></div></div></a>})}</div>}

function Results(){
  const r=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{const c=gsap.context(()=>{
    const q=(s:string)=>gsap.utils.toArray<HTMLElement>(s);const L=q('.rl'),R=q('.rr'),M=q('.rm img');
    gsap.set([...L.slice(1),...R.slice(1)],{yPercent:115,autoAlpha:0});gsap.set(M.slice(1),{clipPath:'inset(100% 0% 0% 0%)'});
    const t=gsap.timeline({scrollTrigger:{trigger:r.current,start:'top top',end:'bottom bottom',scrub:.4},defaults:{ease:'power1.inOut',duration:1}});
    for(let i=1;i<results.length;i++){const at=(i-1)*1.9+.7;
      t.to([L[i-1],R[i-1]],{yPercent:-115,autoAlpha:0},at).to([L[i],R[i]],{yPercent:0,autoAlpha:1},at).to(M[i],{clipPath:'inset(0% 0% 0% 0%)'},at).to(M[i-1],{yPercent:-14},at)}
    t.to({},{duration:.7});
  },r);return()=>c.revert()},[]);
  return <div className="res" ref={r} style={{height:`${results.length*82+60}vh`}}><div className="pin">
    <Head t="Results" tl="Real work" br="True numbers" l="03 Results" m="Every figure here comes from a finished project." r="25 Dec 2026"/>
    <div className="rg"><div className="rs">{results.map(x=><div className="rl" key={x.a}><small>Result</small><h3><b>{x.a}</b> {x.b}</h3><p><strong>{x.n}</strong><span>{x.l}</span></p></div>)}</div>
      <div className="rm">{results.map(x=><img key={x.a} src={soft(x.img)} alt="" style={{objectPosition:x.pos}}/>)}</div>
      <div className="rs">{results.map(x=><div className="rr" key={x.a}><small>My part</small><h3><b>{x.c}</b> {x.d}</h3><p><img src={x.img} alt="" style={{objectPosition:x.pos}}/><span>{x.who}</span></p></div>)}</div></div>
  </div></div>;
}

function Reel(){
  const r=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{const c=gsap.context(()=>{
    const half=(s:string)=>{const e=r.current!.querySelector<HTMLElement>(s)!;return e.offsetLeft+e.offsetWidth/2};
    const w=(s:string)=>r.current!.querySelector<HTMLElement>(s)!.offsetWidth;
    const t=gsap.timeline({scrollTrigger:{trigger:r.current,start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true},defaults:{ease:'none',duration:1}});
    t.fromTo('.rv',{width:()=>innerWidth<700?innerWidth*.62:innerWidth*.296,height:()=>innerWidth<700?innerWidth*.36:innerWidth*.167},{width:()=>innerWidth,height:()=>innerHeight},0)
     .to('.s1',{x:()=>innerWidth/2-half('.s1')-w('.s2')/2},0).to('.s2',{x:()=>innerWidth/2-half('.s2')+w('.s1')/2},0)
     .fromTo('.play',{opacity:0},{opacity:1,duration:.15},1).to({},{duration:.3});
  },r);return()=>c.revert()},[]);
  return <section className="reel" id="showreel" ref={r}><a className="pin" href="#/reel" aria-label="Play the showreel with sound"><span className="rv"><Loop src="media/reel-bg.mp4" poster="img/bg-sin.jpg"/></span><h2 aria-hidden="true"><span className="s1">Show</span><span className="s2">reel</span></h2><span className="pill light play">Play with sound</span></a></section>;
}

/* A dot runs a figure eight and switches each step on as it passes. Wide on laptops, upright on phones. */
function Eight({steps,code,open}:{steps:string[];code?:string[];open:boolean}){
  const[tall,setTall]=useState(()=>matchMedia('(max-width:800px)').matches),[k,setK]=useState(-1);
  const box=useRef<HTMLDivElement>(null),trail=useRef<SVGPathElement>(null),dot=useRef<SVGCircleElement>(null);
  useEffect(()=>{const m=matchMedia('(max-width:800px)'),f=()=>setTall(m.matches);m.addEventListener('change',f);return()=>m.removeEventListener('change',f)},[]);
  const W=tall?600:1000,H=tall?900:470;
  const at=(u:number)=>{const t=(u-.25)*Math.PI*2+.0001,q=1+Math.cos(t)**2,a=Math.sin(t)/q,b=-Math.sin(t)*Math.cos(t)/q;return tall?[300+530*b,450+370*a]:[500+405*a,235+500*b]};
  const U=[.015,.135,.365,.5,.635,.865],P=U.map(at);
  const d='M'+Array.from({length:201},(_,i)=>at(i/200).map(v=>v.toFixed(1)).join(' ')).join('L');
  useEffect(()=>{
    if(!open){setK(-1);return}
    if(calm()){setK(9);trail.current!.style.strokeDasharray='none';return}
    let raf=0,t0=0,vis=false,last=-2;const L=trail.current!.getTotalLength();
    const o=new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(!vis)t0=0},{threshold:.2});o.observe(box.current!);
    const f=(t:number)=>{raf=requestAnimationFrame(f);if(!vis)return;if(!t0)t0=t+350;
      let u=Math.max(0,(t-t0)/6800);if(u>1.16){t0=t;u=0}const v=Math.min(1,u),p=trail.current!.getPointAtLength(v*L);
      dot.current!.setAttribute('cx',String(p.x));dot.current!.setAttribute('cy',String(p.y));trail.current!.style.strokeDasharray=`${v*L} ${L*2}`;
      const c=U.filter(x=>v>=x-.01).length-1;if(c!=last){last=c;setK(c)}};
    raf=requestAnimationFrame(f);return()=>{cancelAnimationFrame(raf);o.disconnect()};
  },[open,tall]);
  return <div className={'eight'+(tall?' upright':'')} ref={box} style={{aspectRatio:`${W}/${H}`}}>
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true"><path className="base" d={d}/><path className="run" ref={trail} d={d} strokeDasharray="0 9999"/><circle ref={dot} r="22" cx={P[0][0]} cy={P[0][1]}/></svg>
    <ol>{steps.map((s,i)=><li key={s} className={i<=k?'on':''} style={{left:P[i][0]/W*100+'%',top:P[i][1]/H*100+'%'}}><b>{s}</b>{code&&<code>{code[i]}</code>}</li>)}</ol></div>;
}

/* Technical work, laid out like a process list. Each row opens to its running loop. */
function Machines(){
  const[o,setO]=useState(0);
  const kind=['Python, ExtendScript','Claude, Google Flow','Agents','Agent routine','ExtendScript'];
  useEffect(()=>{const t=setTimeout(()=>ScrollTrigger.refresh(),700);return()=>clearTimeout(t)},[o]);
  return <div className="mach">{machines.map((m,i)=><div className={'mr'+(o==i?' on':'')} key={m.t}>
    <button type="button" aria-expanded={o==i} onClick={()=>setO(o==i?-1:i)}><b>{m.t}</b><span>{kind[i]}</span><em>{m.facts[0]}</em><i aria-hidden="true"/></button>
    <div className="mo" inert={o!=i||undefined}><div><p className="md">{m.d}</p><Eight steps={m.steps} code={m.code} open={o==i}/>
      <p className="by">{m.by}. {m.facts.slice(1).join('. ')}.{m.link&&<> <a href={m.link[1]} target="_blank" rel="noreferrer">{m.link[0]}<Ext/></a></>}</p></div></div></div>)}</div>;
}

/* Portrait stays, posters and red paper fly past it. */
function More(){
  const r=useRef<HTMLElement>(null);
  const P=[['img/me.jpg','Pratham Bhowmik'],['img/a/krishna.jpg','Vrindavan, one morning'],['img/a/final.jpg','Folklore Files']];
  const F=[['c-doom',6,150,1.0,.04],['c-paw',18,124,1.25,.16],['c-ceo',84,150,1.1,.1],['c-rare',74.700,124,1.35,.24],['gerry-b',6,150,1.15,.36],['t-asura',84,150,1.0,.34],['aunty',18,124,1.2,.5],['c-china',74.7,124,1.3,.46],['c-cars',6,150,1.05,.66],['tera',84,150,1.2,.6],['c-maxx',18,124,1.3,.76],['c-theory',74.700,124,1.1,.74]] as [string,number,number,number,number][];
  useLayoutEffect(()=>{const c=gsap.context(()=>{
    const st={trigger:r.current,start:'top top',end:'bottom bottom',scrub:.3,invalidateOnRefresh:true};
    const t=gsap.timeline({scrollTrigger:st,defaults:{ease:'none'}});
    gsap.utils.toArray<HTMLElement>('.fl').forEach((e,i)=>{const[,,,v,at]=F[i];t.fromTo(e,{y:()=>innerHeight*1.05},{y:()=>-innerHeight*.45,duration:.42/v},at)});
    const m=gsap.utils.toArray<HTMLElement>('.po img'),n=gsap.utils.toArray<HTMLElement>('.nm span');gsap.set(m.slice(1),{clipPath:'inset(100% 0% 0% 0%)'});gsap.set(n.slice(1),{yPercent:110});
    [.36,.68].forEach((at,i)=>{t.to(m[i+1],{clipPath:'inset(0% 0% 0% 0%)',duration:.1},at).to(n[i],{yPercent:-110,duration:.06},at+.02).to(n[i+1],{yPercent:0,duration:.06},at+.02)});
    t.fromTo('.b0',{y:()=>innerHeight*1.05},{y:()=>-innerHeight*.7,duration:.24},.27).fromTo('.b1',{y:()=>innerHeight*1.05},{y:()=>-innerHeight*.7,duration:.24},.6).to({},{duration:.02},.98);
    if(!calm())gsap.fromTo('.mt .ch',{yPercent:110},{yPercent:0,duration:1,ease:'power4.out',stagger:.03,scrollTrigger:{trigger:r.current,start:'top 45%'}});
  },r);return()=>c.revert()},[]);
  return <section className="more" ref={r}><div className="pin"><div className="po">{P.map(p=><img key={p[0]} src={p[0]} alt=""/>)}</div><p className="nm">{P.map(p=><span key={p[1]}>{p[1]}</span>)}</p><h2 className="mt"><Letters s="Let’s make"/><br/><Letters s="something odd"/></h2>
    {F.map(f=><img className="fl" key={f[0]} src={`img/a/${f[0]}.jpg`} alt="" style={{left:f[1]+'%','--w':f[2]/14.4+'vw'} as any}/>)}<span className="rb b0"/><span className="rb b1"/></div></section>;
}

function Foot(){
  const strip=['bg-hustle','as3','k-folk','bg-pl','bg-chat','c-theory','krishna','bg-sin'];
  return <footer id="contact"><Head t="Pratham Bhowmik" tl="Say hello" br="Open to roles" l="05 Contact" m="Got a film, a poster or a strange idea? Write to me." r="Anytime"/>
    <div className="cta"><a className="pill" href={'mailto:'+contact.email}>Email me</a><a className="pill line" href={contact.resume} target="_blank" rel="noreferrer">Resume<Ext/></a></div>
    <div className="strip" aria-hidden="true"><div>{[...strip,...strip].map((s,i)=><img key={i} src={`img/a/${s}.jpg`} alt="" loading="lazy"/>)}</div></div>
    <div className="fc"><div><h3>Get in touch</h3><a href={'mailto:'+contact.email}>{contact.email}</a><a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn<Ext/></a><a href={contact.youtube} target="_blank" rel="noreferrer">Pop Logic on YouTube<Ext/></a></div>
      <div><h3>Navigation</h3><nav aria-label="Footer"><a href="#top">Home</a><a href="#projects">Projects</a><a href="#services">Services</a><a href="#showreel">Showreel</a><a href="#machines">Machines</a><a href="#/all">All projects</a></nav></div>
      <div><h3>About me</h3><p>Graphic and motion design intern, The Times of India</p><p>MA Journalism, Amity University</p><p>India</p></div></div>
    <div className="fb"><span>© 2026 Pratham Bhowmik</span><span>Hero photo styled with AI from my own picture</span><a href="#top">Back to top</a></div></footer>;
}

export default function App(){
  const[h,setH]=useState(location.hash),[dark,setDark]=useState(()=>{try{return localStorage.getItem('dark')=='1'}catch{return false}});
  useEffect(()=>{document.documentElement.classList.toggle('dark',dark);try{localStorage.setItem('dark',dark?'1':'0')}catch{}},[dark]);
  useEffect(()=>{const f=()=>setH(location.hash);addEventListener('hashchange',f);addEventListener('popstate',f);return()=>{removeEventListener('hashchange',f);removeEventListener('popstate',f)}},[]);
  useEffect(()=>{
    if(calm())return;
    lenis=new Lenis({lerp:.1});lenis.on('scroll',ScrollTrigger.update);
    const t=(x:number)=>lenis?.raf(x*1000);gsap.ticker.add(t);gsap.ticker.lagSmoothing(0);
    const stop=()=>lenis?.stop(),start=()=>lenis?.start();addEventListener('lock',stop);addEventListener('unlock',start);
    const c=gsap.context(()=>{
      gsap.utils.toArray<HTMLElement>('.serv .im img').forEach(e=>gsap.fromTo(e,{yPercent:-12},{yPercent:12,ease:'none',scrollTrigger:{trigger:e.closest('a'),start:'top bottom',end:'bottom top',scrub:true}}));
      gsap.utils.toArray<HTMLElement>('.win').forEach(e=>gsap.fromTo(e.querySelector('.bg'),{yPercent:5},{yPercent:-5,ease:'none',scrollTrigger:{trigger:e,start:'top bottom',end:'bottom top',scrub:true}}));
      gsap.utils.toArray<HTMLElement>('.chip').forEach((e,i)=>gsap.from(e,{y:90+i*30,opacity:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:'.chips',start:'top 92%'}}));
      gsap.from('.mr',{opacity:0,y:30,duration:.8,stagger:.08,ease:'power3.out',scrollTrigger:{trigger:'.mach',start:'top 88%'}});
    });
    document.fonts.ready.then(()=>ScrollTrigger.refresh());
    return()=>{c.revert();gsap.ticker.remove(t);removeEventListener('lock',stop);removeEventListener('unlock',start);lenis?.destroy();lenis=null};
  },[]);
  useEffect(()=>{const f=(e:MouseEvent)=>{const a=(e.target as Element).closest?.('a[href^="#"]');if(!a)return;const q=a.getAttribute('href')!;if(q.startsWith('#/'))return;const t=document.querySelector(q);if(!t)return;e.preventDefault();const y=q=='#top'?0:t.getBoundingClientRect().top+scrollY;lenis?lenis.scrollTo(y,{duration:1.4}):scrollTo(0,y)};addEventListener('click',f);return()=>removeEventListener('click',f)},[]);
  const pg=h.startsWith('#/');
  const chips:[string,string,ReactNode][]=[['img/k-pl.jpg','Paper','#/poplogic-intro'],['img/k-folk.jpg','Puppets','#/folklore-files'],['img/as4.jpg','Pixels','#/asura-paradox']];
  return <><Nav dark={dark} flip={()=>setDark(!dark)}/><main inert={pg||undefined}><Hero/><div className="body">
    <section className="why"><Say label="Why me" red="Odd ideas, made watchable." ink="Films, puppets and posters for stories that refuse to sit still." small="I’m a graphic and motion design intern at The Times of India who also builds his own tools."/>
      <div className="chips">{chips.map(c=><a className="chip" key={c[1]} href={c[2] as string}><Pull src={c[0]}/><span>{c[1]}</span></a>)}</div></section>
    <section id="services"><Head t="Services" tl="Creative" br="Four trades" l="01 Services" m="Motion design, AI films, posters and websites from one desk." r="Visuals"/><Services/></section>
    <section className="trust"><Say label="Where I’ve worked" red="Newsrooms, channels, causes." ink="Design for a national newspaper, a pop-culture channel and an NGO." small="Plus Niksplains, the tech channel I run myself."/>
      <div className="tick"><div>{[...places,...places].map((p,i)=><span key={i} aria-hidden={i>=places.length||undefined}>{p}</span>)}</div></div></section>
    <section id="projects"><Head t="Portfolio" tl="Featured" br="Collection" l="02 Projects" m="Seven favourites. Tap one to watch it and see how it was made." r="Case studies"/><Stage/><div className="allw"><a className="pill" href="#/all">All projects</a></div></section>
    <section id="results"><Results/></section>
    <Reel/>
    <section id="machines" className="proc"><Say label="Machines I run" red="Robots do the repeating." ink="I build MCP servers, agents and scripts, then do the deciding." small="Open a row to see the steps each one runs."/><Machines/></section>
    <More/><Foot/></div></main>{pg&&<Page h={h}/>}</>;
}
