import React,{useEffect,useState,useRef,useCallback,lazy,Suspense,useMemo,useLayoutEffect}from'react';import{createRoot}from'react-dom/client';import{createPortal,flushSync}from'react-dom';import{BrowserRouter,useNavigate,useLocation,Routes,Route,Link,Navigate}from'react-router-dom';import{LayoutDashboard,House,Users,UserRoundCog,CalendarDays,Settings,LogOut,Plus,Search,Menu,X,ShieldCheck,LogIn,UserPlus,Mail,Trash2,Edit3,CheckCircle2,ReceiptText,ClipboardList,Database,Send,Download,Upload,RefreshCw,KeyRound,UserCog,Palette,Sun,Moon,Monitor,Bell,Clock,ChevronDown,ChevronLeft,ChevronRight,FileText,Eye,EyeOff,CornerDownLeft,Sparkles,TrendingUp,Activity,BarChart3,Check,Lock,MoreVertical,MoreHorizontal,ChevronsLeft,Timer,HeartPulse,AlertCircle}from'lucide-react';import{api}from'./api';import{ethiopianDate,ETH_MONTHS,ethWeekday,ethMonthLength,ethPrevMonth,ethNextMonth}from'./ethiopian.js';import'./styles.css';import'./orthoflow.css';import'./ios.css';import'./dashboard.css';import{RhythmCurve,PulseWave}from'./components/DentalVisuals.jsx';import doctorLogo from './assets/aa-logo.svg';import{ToothIcon}from'./components/ToothIcon.jsx';
const money=n=>`${Number(n||0).toFixed(2)} ETB`;
const titleCase=v=>String(v||'').replace(/\b[\p{L}]/gu,c=>c.toUpperCase());
const ethDateSortKey=ethDate=>{const parts=String(ethDate||'').trim().split(/\s+/);if(parts.length<3)return'';const year=Number(parts[parts.length-1]);const day=Number(parts[parts.length-2]);const mi=ETH_MONTHS.indexOf(parts.slice(0,-2).join(' ')||parts[0]);if(!Number.isInteger(year)||!Number.isInteger(day)||mi<0)return'';return`${year}-${String(mi+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`};
const paymentDateKey=p=>(/^\d{4}-\d{2}-\d{2}$/.test(p?.date||'')?p.date:ethDateSortKey(p?.ethDate));
const sortedPayments=payments=>{const undated='9999-99-99';return[...(payments||[])].sort((a,b)=>{const ak=paymentDateKey(a)||undated,bk=paymentDateKey(b)||undated;return ak===bk?0:ak<bk?-1:1})};
const paymentTimeKey=p=>{const t=p&&p.receivedAt?new Date(p.receivedAt).getTime():0;return Number.isFinite(t)?t:0};
const EarningsChart=lazy(()=>import('./components/EarningsChart.jsx'));
/* Resolve "system" to light or dark so CSS only needs [data-theme], and cross-fade on change. */
function setResolvedTheme(value,fade){
  const root=document.documentElement;
  const dark=value==='dark'||(value!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
  const apply=()=>{
    root.setAttribute('data-theme',dark?'dark':'light');
    document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.setAttribute('content',dark?'#000000':'#f2f2f7'));
  };
  if(!fade||prefersReduced()){apply();return}
  root.classList.add('theme-fade');apply();setTimeout(()=>root.classList.remove('theme-fade'),450);
}
function PageHead({title,subtitle,action}){return <div className="page-head"><div><p className="eyebrow">HAKIM</p><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action}</div>}
function Loading(){return <div className="page-loading" role="status"><Spinner/><span>Loading…</span></div>}
function Splash(){return <div className="splash" role="status" aria-label="Loading Hakim Log"><div className="splash-inner"><div className="splash-brand"><ToothIcon size={28}/></div><span className="page-loading"><Spinner/>Loading…</span></div></div>}
function Spinner(){return <span className="spinner" aria-hidden="true"/>}
function Btn({className='',loading=false,loadingText,children,disabled=false,...rest}){return <button className={loading?className+' is-loading':className} disabled={loading||disabled} aria-busy={loading?'true':undefined} {...rest}>{loading?<><Spinner/>{loadingText??children}</>:children}</button>}
function prefersReduced(){return typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches}
function Reveal({className='',delay=0,children,...rest}){const ref=useRef(null);useEffect(()=>{const el=ref.current;if(!el)return;if(prefersReduced()){el.classList.add('in');return}const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){el.classList.add('in');io.disconnect()}})},{threshold:.1,rootMargin:'0px 0px -40px 0px'});io.observe(el);return()=>io.disconnect()},[]);return <div ref={ref} className={('reveal '+className).trim()} style={{transitionDelay:`${delay}ms`}} {...rest}>{children}</div>}
function CountUp({value=0,format=v=>Math.round(v).toLocaleString(),duration=850}){const[n,setN]=useState(prefersReduced()?value:0);useEffect(()=>{if(prefersReduced()){setN(value);return}let raf,start;const tick=t=>{if(start===undefined)start=t;const p=Math.min(1,(t-start)/duration);setN(value*(1-Math.pow(1-p,3)));if(p<1)raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf)},[value,duration]);return <>{format(n)}</>}
const ToastCtx=React.createContext(()=>{});
function ToastProvider({children}){const[items,setItems]=useState([]);const push=useCallback((message,type='success',opts={})=>{const id=Math.random().toString(36).slice(2);const item={id,message,type,title:opts.title,onClick:opts.onClick,duration:opts.duration||2800,position:opts.position||'bottom',className:opts.className};setItems(x=>[...x,item]);setTimeout(()=>setItems(x=>x.filter(i=>i.id!==id)),item.duration)},[]);const dismiss=id=>setItems(x=>x.filter(i=>i.id!==id));const renderItem=i=>{const warn=i.type==='warn';const err=i.type==='error';return <div key={i.id} className={'toast'+(err?' error':warn?' warn':'')+(i.onClick?' clickable':'')+(i.className?' '+i.className:'')} onClick={()=>{i.onClick&&i.onClick();dismiss(i.id)}}>{<span className="toast-icon">{err?<X size={15}/>:warn?<Bell size={15}/>:<Check size={15}/>}</span>}{(i.title||i.message)&&<div className="toast-body">{i.title&&<b className="toast-title">{i.title}</b>}<span className="toast-message">{i.message}</span></div>}<button type="button" className="toast-close" aria-label="Dismiss" onClick={e=>{e.stopPropagation();dismiss(i.id)}}><X size={14}/></button></div>};const top=items.filter(i=>i.position==='top');const bottom=items.filter(i=>i.position!=='top');return <ToastCtx.Provider value={push}>{children}{bottom.length>0&&<div className="toast-stack" role="status" aria-live="polite">{bottom.map(renderItem)}</div>}{top.length>0&&<div className="toast-stack top-right" role="status" aria-live="polite">{top.map(renderItem)}</div>}</ToastCtx.Provider>}
const useToast=()=>React.useContext(ToastCtx);
function Modal({open,onClose,title,subtitle,children,wide,className=''}){useEffect(()=>{if(!open)return;const on=e=>e.key==='Escape'&&onClose();window.addEventListener('keydown',on);return()=>window.removeEventListener('keydown',on)},[open,onClose]);if(!open)return null;return createPortal(<div className="modal-overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className={'modal-panel'+(wide?' wide':'')+(className?' '+className:'')} role="dialog" aria-modal="true" aria-label={title}><div className="modal-head"><div><h2>{title}</h2>{subtitle&&<p className="modal-sub">{subtitle}</p>}</div><button type="button" className="icon" aria-label="Close" onClick={onClose}><X size={18}/></button></div>{children}</div></div>,document.body)}
function Switch({checked,onChange,label}){return <label className="switch"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)} aria-label={label}/><span className="track"/><span className="thumb"/></label>}
function ScrollProgress(){const ref=useRef(null);useEffect(()=>{let raf;const on=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const h=document.documentElement,max=h.scrollHeight-h.clientHeight;if(ref.current)ref.current.style.transform=`scaleX(${max>0?h.scrollTop/max:0})`})};window.addEventListener('scroll',on,{passive:true});window.addEventListener('resize',on);on();return()=>{window.removeEventListener('scroll',on);window.removeEventListener('resize',on)}},[]);return <div className="scroll-progress" ref={ref}/>}
function CommandPalette({open,onClose,nav}){const[q,setQ]=useState(''),[idx,setIdx]=useState(0),inputRef=useRef(null),go=useNavigate();useEffect(()=>{if(open){setQ('');setIdx(0);const t=setTimeout(()=>inputRef.current?.focus(),40);return()=>clearTimeout(t)}},[open]);const actions=nav.flatMap(([to,label,I])=>({label,to,icon:I}));const f=q.trim()?actions.filter(a=>a.label.toLowerCase().includes(q.toLowerCase())):actions;useEffect(()=>setIdx(0),[q]);const choose=a=>{if(!a)return;go(a.to);onClose()};if(!open)return null;return <div className="cmd-overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="cmd-panel" role="dialog" aria-modal="true" aria-label="Command palette"><div className="cmd-search"><Search size={18}/><input ref={inputRef} value={q} placeholder="Search pages and actions…" onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();setIdx(i=>Math.min(i+1,f.length-1))}else if(e.key==='ArrowUp'){e.preventDefault();setIdx(i=>Math.max(i-1,0))}else if(e.key==='Enter'){e.preventDefault();choose(f[idx])}else if(e.key==='Escape'){e.preventDefault();onClose()}}}/><kbd>ESC</kbd></div><div className="cmd-list">{f.length?f.map((a,i)=><button key={a.to} className={'cmd-item'+(i===idx?' active':'')} onMouseEnter={()=>setIdx(i)} onClick={()=>choose(a)}><a.icon size={17}/><span>{a.label}</span>{i===idx&&<CornerDownLeft size={14}/>}</button>):<div className="cmd-empty">{`No matches for "${q}".`}</div>}</div></div></div>}
const initialsOf=name=>String(name||'').split(' ').filter(Boolean).map(x=>x[0]).join('').slice(0,1).toUpperCase();
const toneFromName=name=>{let h=0;const s=String(name||'');for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h%7};
function Avatar({name,size=36}){return <span className={'avatar a'+size+' avatar-'+toneFromName(name)}><span className="avatar-letter">{initialsOf(name)}</span></span>}
function Pill({tone='muted',children,className=''}){return <span className={'pill tone-'+tone+(className?' '+className:'')}>{children}</span>}
function Dropdown({trigger,children,menuClass=''}){
  const[open,setOpen]=useState(false);
  const ref=useRef(null);
  useEffect(()=>{
    if(!open)return;
    const onDoc=e=>{if(ref.current&&!ref.current.contains(e.target))setOpen(false)};
    const onKey=e=>{if(e.key==='Escape')setOpen(false)};
    document.addEventListener('mousedown',onDoc);
    document.addEventListener('keydown',onKey);
    return()=>{document.removeEventListener('mousedown',onDoc);document.removeEventListener('keydown',onKey)};
  },[open]);
  return <div className="dropdown" ref={ref}>
    {React.cloneElement(trigger,{onClick:()=>setOpen(o=>!o),'aria-haspopup':'menu','aria-expanded':open?'true':'false'})}
    {open&&<div className={'dd-menu '+menuClass} role="menu">{typeof children==='function'?children(()=>setOpen(false)):children}</div>}
  </div>;
}
/* Navigate inside a View Transition so the old page fades while the new one rises in. */
function useTransitionNavigate(){
  const navigate=useNavigate();
  return useCallback((to,options)=>{
    if(typeof document==='undefined'||!document.startViewTransition||prefersReduced()){navigate(to,options);return}
    const root=document.documentElement;
    root.classList.add('vt-active');
    const t=document.startViewTransition(()=>flushSync(()=>navigate(to,options)));
    t.ready.catch(()=>{});
    t.finished.catch(()=>{}).finally(()=>root.classList.remove('vt-active'));
  },[navigate]);
}
/* A link that navigates with the page transition but still works as a normal link. */
function NavTo({to,onClick,children,...rest}){
  const go=useTransitionNavigate();
  return <Link to={to} onClick={e=>{onClick&&onClick(e);if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button!==0)return;e.preventDefault();go(to)}} {...rest}>{children}</Link>;
}
function useScrolled(threshold=8){
  const[scrolled,setScrolled]=useState(false);
  useEffect(()=>{const on=()=>setScrolled(window.scrollY>threshold);on();window.addEventListener('scroll',on,{passive:true});return()=>window.removeEventListener('scroll',on)},[threshold]);
  return scrolled;
}
const PAGE_TITLES=[
  [p=>p==='/','Home'],
  [p=>p==='/patients/new','Register patient'],
  [p=>p.startsWith('/patients/edit/'),'Edit patient'],
  [p=>p.endsWith('/treatment/new'),'New treatment'],
  [p=>p.startsWith('/patients'),'Patients'],
  [p=>p.startsWith('/balances'),'Balances'],
  [p=>p.startsWith('/monthly'),'Monthly'],
  [p=>p.startsWith('/doctors'),'Doctors'],
  [p=>p.startsWith('/backup'),'Backup'],
  [p=>p.startsWith('/notifications'),'Alerts'],
  [p=>p.startsWith('/settings'),'Settings'],
];

function Shell({doctor,onLogout,children,clinic}){
  const loc=useLocation();
  const[loggingOut,setLoggingOut]=useState(false);
  const[theme,setTheme]=useState(()=>localStorage.getItem('hakim-theme')||'system');
  const[cmdOpen,setCmdOpen]=useState(false);
  const[moreOpen,setMoreOpen]=useState(false);
  const[compact,setCompact]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:900px)').matches);
  const[sideCollapsed,setSideCollapsed]=useState(()=>{try{return localStorage.getItem('hakim-sidebar')==='collapsed'}catch{return false}});
  const[alertCount,setAlertCount]=useState(0);
  const[navTick,setNavTick]=useState(0);
  const navRef=useRef(null);
  const toast=useToast();
  const navigate=useNavigate();
  const go=useTransitionNavigate();
  const scrolled=useScrolled();
  const remindSent=useRef(false);
  const isAdmin=doctor.role==='admin';

  useEffect(()=>{
    const mq=window.matchMedia('(max-width:900px)');
    const onChange=()=>setCompact(mq.matches);
    mq.addEventListener?.('change',onChange);
    onChange();
    return()=>mq.removeEventListener?.('change',onChange);
  },[]);

  useEffect(()=>{
    let cancelled=false;
    api.get('/dashboard/monthly').then(m=>{
      if(!cancelled)setAlertCount((m.months||[]).filter(x=>x.canClose&&!x.closed).length);
    }).catch(()=>{});
    return()=>{cancelled=true};
  },[]);

  useEffect(()=>{
    if(remindSent.current)return;
    let cancelled=false;
    let idle;
    let timer;
    const load=()=>{
      if(cancelled||remindSent.current)return;
      api.get('/dashboard/monthly')
        .then(m=>{
          if(cancelled||remindSent.current)return;
          const pending=(m.months||[]).filter(x=>x.canClose&&!x.closed);
          if(!pending.length)return;
          remindSent.current=true;
          const total=pending.reduce((a,x)=>a+Number(x.payable||0),0);
          toast(
            pending.map(x=>`${x._id.month} ${x._id.year}: ${money(x.payable)}`).join('\n')+'\nTap to mark it paid and close the month.',
            'warn',
            {
              title:`Payment reminder: ${money(total)}`,
              className:'toast-reminder',
              duration:8000,
              position:'top',
              onClick:()=>navigate('/monthly')
            }
          );
        })
        .catch(()=>{});
    };
    if(typeof window!=='undefined'&&'requestIdleCallback' in window){
      idle=window.requestIdleCallback(load,{timeout:2500});
    }else{
      timer=setTimeout(load,1200);
    }
    return()=>{
      cancelled=true;
      if(idle!==undefined&&'cancelIdleCallback' in window)window.cancelIdleCallback(idle);
      if(timer)clearTimeout(timer);
    };
  },[]);

  const applyTheme=value=>{
    setTheme(value);
    localStorage.setItem('hakim-theme',value);
    setResolvedTheme(value,true);
  };

  useEffect(()=>{
    setResolvedTheme(localStorage.getItem('hakim-theme')||'system',false);
  },[]);

  useEffect(()=>{
    if(theme!=='system')return;
    const media=window.matchMedia('(prefers-color-scheme: dark)');
    const update=()=>setResolvedTheme('system',true);
    media.addEventListener?.('change',update);
    return()=>media.removeEventListener?.('change',update);
  },[theme]);

  // [path, label, short label, icon]
  const main=[
    ['/','Home','Home',House],
    ['/patients','Patients','Patients',Users],
    ['/balances','Balances','Balances',ReceiptText],
    ['/monthly','Monthly','Monthly',CalendarDays]
  ];
  const admin=isAdmin
    ?[['/doctors','Doctors','Doctors',UserRoundCog],['/backup','Backup','Backup',Database],['/notifications','Alerts','Alerts',Bell]]
    :[];
  const settingsItem=['/settings','Settings','Settings',Settings];
  const nav=[...main,...admin,...(isAdmin?[settingsItem]:[])];

  const isActive=to=>{
    if(to==='/')return loc.pathname==='/';
    if(to==='/patients')return loc.pathname==='/patients'||loc.pathname.startsWith('/patients/')&&loc.pathname!=='/patients/new';
    return loc.pathname===to;
  };

  // Phones keep the current bar: Home, Patients, (+), Balances, More.
  const MORE=['more','More','More',MoreHorizontal];
  const dockItems=compact?[main[0],main[1],main[2],MORE]:[...main,...admin];
  const moreItems=nav.filter(([to])=>!dockItems.some(([itemTo])=>itemTo===to));
  const moreActive=moreItems.some(([to])=>isActive(to));
  const addAfterIndex=compact?1:-1;
  const foundIndex=dockItems.findIndex(([to])=>to==='more'?moreActive:isActive(to));
  const offDock=foundIndex<0;
  const activeIndex=Math.max(0,foundIndex);

  useLayoutEffect(()=>{
    const el=navRef.current;
    if(!el)return;
    const item=el.querySelectorAll('.bn-item')[activeIndex];
    if(!item)return;
    const n=el.getBoundingClientRect(),r=item.getBoundingClientRect();
    el.style.setProperty('--ind-x',`${r.left-n.left}px`);
    el.style.setProperty('--ind-w',`${r.width}px`);
    el.style.setProperty('--ind-y',`${r.top-n.top}px`);
    el.style.setProperty('--ind-h',`${r.height}px`);
  },[loc.pathname,activeIndex,compact,navTick,sideCollapsed,isAdmin]);

  useEffect(()=>{
    let raf=0;
    const on=()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;setNavTick(t=>t+1)})};
    window.addEventListener('resize',on,{passive:true});
    return()=>{window.removeEventListener('resize',on);cancelAnimationFrame(raf)};
  },[]);

  useEffect(()=>{setMoreOpen(false)},[loc.pathname]);
  useEffect(()=>{if(!compact)setMoreOpen(false)},[compact]);

  useEffect(()=>{
    const on=e=>{
      if((e.metaKey||e.ctrlKey)&&(e.key||'').toLowerCase()==='k'){
        e.preventDefault();
        setCmdOpen(v=>!v);
      }
    };
    window.addEventListener('keydown',on);
    return()=>window.removeEventListener('keydown',on);
  },[]);

  const toggleSidebar=()=>setSideCollapsed(v=>{const next=!v;try{localStorage.setItem('hakim-sidebar',next?'collapsed':'open')}catch{}return next});

  const ThemeIcon=theme==='dark'?Moon:theme==='light'?Sun:Monitor;
  const pageTitle=(PAGE_TITLES.find(([test])=>test(loc.pathname))||[null,'Home'])[1];
  const addSelected=loc.pathname==='/patients/new';

  const signOut=async()=>{
    setLoggingOut(true);
    try{
      await onLogout();
    }finally{
      setLoggingOut(false);
    }
  };

  return <div className={'app-shell'+(sideCollapsed?' side-collapsed':'')}>
    <div className={'nav-dock'+(offDock?' off-dock':'')}>
      <div className="side-brand">
        <span className="tile"><ToothIcon size={21}/></span>
        <span>
          <b>{clinic?.clinic_name_short||'Hakim Log'}</b>
          <small>Dental practice</small>
        </span>
      </div>
      <nav className="bottom-nav" ref={navRef} aria-label="Primary">
        <span className="nav-indicator" aria-hidden="true"/>
        {dockItems.map(([to,label,short,I],i)=>{
          const isMore=to==='more';
          const active=isMore?moreActive:isActive(to);
          const badge=(to==='/monthly'||(isMore&&moreItems.some(([t])=>t==='/monthly')))&&alertCount>0;
          return <React.Fragment key={to}>
            {isMore
              ?<button type="button" className={'bn-item'+(active?' active':'')} onClick={()=>setMoreOpen(true)} aria-label="More pages" aria-haspopup="dialog" aria-expanded={moreOpen}>
                <I size={20}/>
                <span className="bn-label">{short}</span>
                {badge&&<span className="rail-badge" aria-hidden="true">{alertCount}</span>}
              </button>
              :<NavTo to={to} className={'bn-item'+(active?' active':'')} aria-label={label} aria-current={active?'page':undefined} title={label}>
                <I size={20}/>
                <span className="bn-label">{short}</span>
                {badge&&<span className="rail-badge" aria-hidden="true">{alertCount}</span>}
              </NavTo>}
            {i===addAfterIndex&&<NavTo to="/patients/new" className={'bn-add'+(addSelected?' selected':'')} aria-label="New patient" title="New patient">
              <span className="bn-add-disc"><Plus size={22}/></span>
              <span className="bn-add-text">New patient</span>
            </NavTo>}
          </React.Fragment>;
        })}
        {!compact&&<NavTo to="/patients/new" className={'bn-add'+(addSelected?' selected':'')} aria-label="New patient" title="New patient">
          <span className="bn-add-disc"><Plus size={22}/></span>
          <span className="bn-add-text">New patient</span>
        </NavTo>}
      </nav>
      <div className="side-foot">
        {isAdmin&&<NavTo to="/settings" className={'side-link'+(isActive('/settings')?' active':'')} aria-current={isActive('/settings')?'page':undefined} title="Settings">
          <Settings size={20}/> <span className="side-label">Settings</span>
        </NavTo>}
        <button type="button" className="side-link collapse" onClick={toggleSidebar} aria-label={sideCollapsed?'Expand sidebar':'Collapse sidebar'} aria-expanded={!sideCollapsed} title={sideCollapsed?'Expand sidebar':'Collapse sidebar'}>
          <ChevronsLeft size={20}/> <span className="side-label">Collapse</span>
        </button>
      </div>
    </div>

    <main className="main">
      <header className={'topbar'+(scrolled?' scrolled':'')}>
        <NavTo to="/" className="topbar-brand tile" aria-label="Home" title="Home"><ToothIcon size={18}/></NavTo>
        <div className="crumb" aria-hidden="true"><b>{pageTitle}</b></div>
        <div className="top-search">
          <div className="searchbox" role="button" tabIndex={0} onClick={()=>setCmdOpen(true)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setCmdOpen(true)}}}>
            <Search size={16}/>
            <input readOnly placeholder="Search pages and actions" aria-label="Open search"/>
            <kbd>Ctrl K</kbd>
          </div>
        </div>
        <div className="top-actions">
          <Dropdown
            trigger={<button className="icon-btn" aria-label={`Appearance: ${theme}`} title="Change appearance"><span className="theme-icon" key={theme}><ThemeIcon size={19}/></span></button>}
          >
            {close=><>
              <div className="dd-head"><b>Appearance</b><span>{theme==='system'?'System':theme==='light'?'Light':'Dark'}</span></div>
              {[['light','Light',Sun],['dark','Dark',Moon],['system','System',Monitor]].map(([key,label,I])=>
                <button key={key} type="button" role="menuitemradio" aria-checked={theme===key} className={'dd-item'+(theme===key?' active':'')} onClick={()=>{applyTheme(key);close()}}>
                  <I size={15}/>{label}{theme===key&&<Check size={14} className="dd-check"/>}
                </button>
              )}
            </>}
          </Dropdown>

          <Dropdown
            menuClass="profile-menu"
            trigger={<button className="topbar-user" aria-label="Account menu" title={doctor.name}><Avatar name={doctor.name} size={36}/></button>}
          >
            {close=><>
              <div className="dd-user">
                <Avatar name={doctor.name} size={44}/>
                <div><b>{doctor.name}</b><small>{isAdmin?'ADMIN ACCESS':'DOCTOR ACCESS'}</small></div>
              </div>
              <div className="dd-divider"/>
              {isAdmin&&<button type="button" role="menuitem" className="dd-item" onClick={()=>{go('/settings');close()}}><Settings size={15}/>Settings</button>}
              <button type="button" role="menuitem" className="dd-item danger" disabled={loggingOut} onClick={async()=>{close();await signOut()}}>
                {loggingOut?<Spinner/>:<LogOut size={15}/>}Sign out
              </button>
            </>}
          </Dropdown>
        </div>
      </header>

      <div className="content">
        <div className="page" key={loc.pathname}>
          {children}
        </div>
      </div>
    </main>

    <Modal open={moreOpen} onClose={()=>setMoreOpen(false)} title="More" className="more-sheet">
      <div className="more-list">
        {moreItems.map(([to,label,,I])=>{
          const active=isActive(to);
          return <button type="button" key={to} className={'more-item'+(active?' active':'')} aria-current={active?'page':undefined} onClick={()=>{setMoreOpen(false);go(to)}}>
            <span className={'tile tone-'+(active?'blue':'muted')}><I size={19}/></span>
            <span className="more-label">{label==='Monthly'?'Monthly report':label}</span>
            {to==='/monthly'&&alertCount>0&&<span className="rail-badge">{alertCount}</span>}
            <ChevronRight size={18} className="more-chevron"/>
          </button>;
        })}
      </div>
    </Modal>

    <CommandPalette open={cmdOpen} onClose={()=>setCmdOpen(false)} nav={nav.map(([to,label,,I])=>[to,label,I])}/>
  </div>;
}

function AuthLayout({title,subtitle,points,clinic,children}){return <div className="auth">
  <aside className="auth-visual">
    <div className="auth-brand">
      <div className="logo"><ToothIcon size={20}/></div>
    </div>
    {title?(
      <div className="auth-hero">
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {points&&points.map(([I,t,d])=>
          <div className="auth-point" key={t}>
            <span className="auth-point-icon"><I size={17}/></span>
            <div>
              <div>{t}</div>
              {d&&<div style={{fontWeight:400,opacity:.8,fontSize:'12.5px'}}>{d}</div>}
            </div>
          </div>
        )}
      </div>
    ):(
      <div className="auth-art">
        <div className="auth-art-glyph">
          <img className="auth-art-img" src={doctorLogo} alt="Clinic doctor logo"/>
        </div>
        <span className="auth-spark s1"/>
        <span className="auth-spark s2"/>
        <span className="auth-spark s3"/>
        <span className="auth-spark s4"/>
        <span className="auth-art-chip c1"><ToothIcon size={18}/></span>
        <span className="auth-art-chip c2"><CalendarDays size={18}/></span>
        <span className="auth-art-chip c3"><Users size={18}/></span>
      </div>
    )}
    <footer>© {new Date().getFullYear()} Secure clinical records</footer>
  </aside>
  <main className="auth-main">
    <div className="auth-card">{children}</div>
  </main>
</div>}
function Login({onLogin,clinic}){const[f,setF]=useState({username:'',password:''}),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[show,setShow]=useState(false);const nav=useNavigate();const go=async e=>{e.preventDefault();setBusy(true);try{await onLogin((await api.post('/auth/login',f)).doctor);nav('/',{replace:true})}catch(x){setErr(x.message)}finally{setBusy(false)}};return <AuthLayout clinic={clinic}><h1>Welcome back</h1><p className="sub">Sign in to your practice workspace.</p>{err&&<div className="error">{err}</div>}<form onSubmit={go}><label>Username<input autoComplete="username" required value={f.username} onChange={e=>setF({...f,username:e.target.value})}/></label><label>Password<span className="password-field"><input type={show?'text':'password'} autoComplete="current-password" required value={f.password} onChange={e=>setF({...f,password:e.target.value})}/><button type="button" className="password-toggle" title={show?'Hide password':'Show password'} aria-label={show?'Hide password':'Show password'} onClick={()=>setShow(!show)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></span></label><Btn className="primary full" loading={busy} loadingText="Signing in…"><LogIn size={17}/> Sign in</Btn></form><p className="auth-foot"><Link className="ghost full" to="/forgot">Forgot password?</Link></p></AuthLayout>}
function Setup({onLogin,clinic}){const[f,setF]=useState({name:'',username:'',password:'',email:''}),[err,setErr]=useState(''),[busy,setBusy]=useState(false);const nav=useNavigate();const go=async e=>{e.preventDefault();setBusy(true);try{await onLogin((await api.post('/auth/setup',f)).doctor);nav('/',{replace:true})}catch(x){setErr(x.message)}finally{setBusy(false)}};return <AuthLayout clinic={clinic} title="Set up your clinic workspace." subtitle="Create the first administrator account to get started." points={[[Clock,'One-time setup','Takes less than a minute.'],[ShieldCheck,'Secure from the start','Your data never leaves your server.'],[Users,'Ready for your team','Add doctors once you are in.']]}><p className="eyebrow">FIRST-TIME SETUP</p><h1>Create administrator</h1><p className="sub">Set up your clinic account.</p>{err&&<div className="error">{err}</div>}<form onSubmit={go}>{[['name','Full name'],['username','Username'],['email','Email'],['password','Password']].map(([k,l])=><label key={k}>{l}<input type={k==='password'?'password':'text'} required={k!=='email'} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label>)}<Btn className="primary full" loading={busy} loadingText="Creating account…"><UserPlus size={17}/> Create administrator</Btn></form></AuthLayout>}
function Forgot({clinic}){const[email,setEmail]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);const go=async e=>{e.preventDefault();setBusy(true);try{const x=await api.post('/auth/forgot',{email});setMsg(x.resetToken?`Development reset token: ${x.resetToken}`:'If the account exists, reset instructions have been prepared.');}finally{setBusy(false)}};return <AuthLayout clinic={clinic}><KeyRound size={30}/><h1>Reset password</h1><p className="sub">Enter the account email.</p>{msg&&<div className="note">{msg}</div>}<form onSubmit={go}><label>Email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><Btn className="primary full" loading={busy} loadingText="Generating…"><Mail size={17}/> Generate reset</Btn></form><p className="auth-foot"><Link to="/login">Back to sign in</Link></p></AuthLayout>}
function ResetPassword({clinic}){
 const params=new URLSearchParams(window.location.search),
 token=params.get('token')||'',
 [password,setPassword]=useState(''),
 [confirm,setConfirm]=useState(''),
 [msg,setMsg]=useState(''),
 [err,setErr]=useState(''),
 [done,setDone]=useState(false),
 [busy,setBusy]=useState(false);

 const go=async e=>{
   e.preventDefault();
   setErr('');
   setMsg('');

   if(!token){
     setErr('This password reset link is missing its token.');
     return;
   }

   if(password.length<8){
     setErr('Password must be at least 8 characters.');
     return;
   }

   if(password!==confirm){
     setErr('Passwords do not match.');
     return;
   }

   setBusy(true);
   try{
     await api.post('/auth/reset',{token,password});
     setDone(true);
     setMsg('Your password has been reset successfully.');
   }catch(e){
     setErr(e.message||'This reset link is invalid or expired.');
   }finally{
     setBusy(false);
   }
 };

 return <AuthLayout clinic={clinic}>
     <KeyRound size={30}/>
     <h1>Set new password</h1>
     <p className="sub">Choose a new password for your account.</p>

     {err&&<div className="error">{err}</div>}
     {msg&&<div className="note">{msg}</div>}

     {!done&&<form onSubmit={go}>
       <label>New password
         <input
           type="password"
           autoComplete="new-password"
           required
           minLength="8"
           value={password}
           onChange={e=>setPassword(e.target.value)}
         />
       </label>

       <label>Confirm new password
         <input
           type="password"
           autoComplete="new-password"
           required
           minLength="8"
           value={confirm}
           onChange={e=>setConfirm(e.target.value)}
         />
       </label>

       <Btn className="primary full" loading={busy} loadingText="Resetting…"><KeyRound size={17}/> Reset password</Btn>
     </form>}

     <p className="auth-foot"><Link to="/login">{done?'Back to sign in':'Cancel'}</Link></p>
 </AuthLayout>
}const PatientTable=React.memo(function PatientTable({rows,onEdit,onDelete,onDeleteTreatment,onDeletePayment,onNewTreatment,perTreatment=false,treatmentFilter=null}){
  const[menu,setMenu]=useState(null);
  const hasActions=!!(onEdit||onDelete||onDeleteTreatment||onDeletePayment||onNewTreatment);
  const items=useMemo(()=>{
    const out=[];
    (rows||[]).forEach(p=>{
      if(!perTreatment){
        out.push({key:String(p._id),patient:p,treatment:null,payment:null,isFirstInTreatment:true,isLastInTreatment:true,isFirstPatient:true,isLastPatient:true,isOriginal:true});
        return;
      }
      let list=p.treatments&&p.treatments.length?p.treatments:[null];
      if(treatmentFilter)list=list.filter(t=>treatmentFilter(t,p));
      if(!list.length)list=[null];
      list.forEach((t,i)=>{
        const rawPayments=(t&&t.payments)||[];
        const payments=sortedPayments(rawPayments);
        const treatLast=i===list.length-1;
        if(t&&payments.length){
          let running=0;
          const feeAmt=Number(t.totalFee||0);
          const chronological=payments.map(pay=>{
            running=Math.min(feeAmt,running+Number(pay.amount||0));
            return {payment:pay,paymentIndex:rawPayments.indexOf(pay),runningBalance:Math.max(0,Number((feeAmt-running).toFixed(2)))};
          });
          const ordered=[...chronological].reverse();
          ordered.forEach((entry,j)=>{
            out.push({
              key:String(p._id)+':'+String(t._id??i)+':'+(entry.payment._id||j),
              patient:p,treatment:t,payment:entry.payment,
              paymentIndex:entry.paymentIndex,
              runningBalance:entry.runningBalance,
              sortKey:paymentDateKey(entry.payment)||'',
              sortTime:paymentTimeKey(entry.payment),
              isFirstInTreatment:j===0,
              isLastInTreatment:j===ordered.length-1,
              isFirstPatient:i===0&&j===0,
              isLastPatient:treatLast&&j===ordered.length-1,
              isOriginal:treatLast&&j===0
            });
          });
        }else{
          const fallback={date:t?t.date:p.gregDate,ethDate:t?t.ethDate:p.ethDate};
          out.push({
            key:String(p._id)+':'+(t?String(t._id??i):i),
            patient:p,treatment:t,payment:null,
            runningBalance:t?Number(t.balance||0):0,
            sortKey:paymentDateKey(fallback)||'',
            sortTime:0,
            isFirstInTreatment:true,isLastInTreatment:true,
            isFirstPatient:i===0,isLastPatient:treatLast,isOriginal:treatLast
          });
        }
      });
    });
    if(perTreatment){
      out.sort((a,b)=>{
        const ak=a.sortKey||'', bk=b.sortKey||'';
        if(ak!==bk){ if(!ak)return 1; if(!bk)return -1; return ak<bk?1:-1; }
        return (b.sortTime||0)-(a.sortTime||0);
      });
    }
    return out;
  },[rows,perTreatment,treatmentFilter]);
  useEffect(()=>{
    if(!menu)return;
    const close=()=>setMenu(null);
    const onKey=e=>e.key==='Escape'&&close();
    const onClick=e=>{if(e.target.closest&&e.target.closest('.row-menu'))return;close()};
    window.addEventListener('scroll',close,true);
    window.addEventListener('resize',close);
    window.addEventListener('keydown',onKey);
    document.addEventListener('click',onClick);
    return()=>{window.removeEventListener('scroll',close,true);window.removeEventListener('resize',close);window.removeEventListener('keydown',onKey);document.removeEventListener('click',onClick)};
  },[menu]);
  const openMenu=(it,e)=>{e.stopPropagation();const r=e.currentTarget.getBoundingClientRect();const up=window.innerHeight-r.bottom<250;const right=Math.min(Math.max(window.innerWidth-r.right,8),window.innerWidth-8);setMenu(menu&&menu.key===it.key?null:{key:it.key,it,rect:{top:r.bottom,right,up,menuBottom:window.innerHeight-r.top}})};
  return <div className="table-wrap"><table>
<thead><tr><th scope="col">Patient</th><th scope="col">Card</th><th scope="col">Ticket</th><th scope="col">Procedure</th><th scope="col">Fee</th>{perTreatment&&<th scope="col">Paid</th>}{perTreatment&&<th scope="col">Balance</th>}<th scope="col">Cut</th>{hasActions&&<th scope="col">Actions</th>}</tr></thead>
<tbody>{items.length?items.map(it=>{
  const p=it.patient;
  const t=it.treatment;
  const pay=it.payment;
  const procedure=t?t.procedure:p.procedure;
  const fee=t?Number(t.totalFee||0):Number(p.totalFee||0);
  const paid=pay?Number(pay.amount||0):(t?Number(t.paidAmount||0):Number(p.paidAmount||0));
  const bal=pay?Number(it.runningBalance||0):(t?Number(t.balance||0):Number(p.balance||0));
  const cut=pay?Number(pay.commission||0):(t?Number(t.myEarning||0):Number(p.myEarning||0));
  const rowMenuKey=it.key;
  const rowDate=pay?(pay.ethDate||pay.date):(perTreatment&&t?(t.ethDate||t.date||p.ethDate):p.ethDate);
  return <tr key={it.key} className={perTreatment&&!it.isFirstInTreatment?'payment-continuation-row':''}>
<td className="c-patient">
  <b>{p.patientName||'Untitled draft'}{p.status==='draft'&&<span className="pill draft" style={{marginLeft:6,fontSize:'10px'}} title="Incomplete draft record">Draft</span>}</b>
  <small>{rowDate}</small>
  <small>{pay&&pay.receivedAt?new Date(pay.receivedAt).toLocaleString():(p.createdAt?new Date(p.createdAt).toLocaleString():'')}</small>
</td>
<td className="c-card" data-label="Card">{p.cardNumber||' '}</td>
<td className="c-ticket" data-label="Ticket">{(t&&t.ticketNo)||p.ticketNo||' '}</td>
<td className="c-proc">{procedure}</td>
<td className="c-fee num" data-label="Fee">{it.isFirstInTreatment?money(fee):<span className="cell-faint">Same treatment</span>}{!perTreatment&&bal>0&&<span className="pill warn small" style={{marginLeft:6,fontSize:'10px'}} title="Outstanding balance">Bal: {money(bal)}</span>}</td>
{perTreatment&&<td className="c-paid num" data-label="Paid">{money(paid)}</td>}
{perTreatment&&<td className="c-bal num" data-label="Balance">{bal>0?<b className="amount-due">{money(bal)}</b>:<span className="cell-faint">{money(0)}</span>}</td>}
<td className="c-cut num" data-label="Cut"><b>{money(cut)}</b></td>
{hasActions?<td className="row-actions c-actions">
  <button type="button" className={'icon row-menu-toggle'+(menu&&menu.key===rowMenuKey?' is-open':'')} title="More actions" aria-label="More actions" aria-haspopup="menu" aria-expanded={menu&&menu.key===rowMenuKey?'true':'false'} onClick={e=>openMenu(it,e)}>
    <MoreVertical size={16}/>
  </button>
</td>:null}
</tr>;
}):<tr><td colSpan={(perTreatment?8:6)+(hasActions?1:0)} className="empty">No records found.</td></tr>}</tbody></table>
{menu&&createPortal((
  <div className="row-menu" role="menu" style={menu.rect.up?{bottom:menu.rect.menuBottom-4,right:menu.rect.right}:{top:menu.rect.top+6,right:menu.rect.right}}>
    {onEdit&&<button type="button" role="menuitem" className="row-menu-item" onClick={()=>{setMenu(null);onEdit(menu.it.patient)}}><Edit3 size={15}/><span>Edit patient</span></button>}
    {onNewTreatment&&<button type="button" role="menuitem" className="row-menu-item" onClick={()=>{setMenu(null);onNewTreatment(menu.it.patient)}}><Plus size={15}/><span>New treatment</span></button>}
    {menu.it.payment&&onDeletePayment&&<button type="button" role="menuitem" className="row-menu-item danger" onClick={()=>{const{patient,treatment,payment,paymentIndex}=menu.it;setMenu(null);onDeletePayment(patient,treatment,payment,paymentIndex)}}><Trash2 size={15}/><span>Delete this payment</span></button>}
    {menu.it.treatment&&onDeleteTreatment&&<button type="button" role="menuitem" className="row-menu-item danger" onClick={()=>{setMenu(null);onDeleteTreatment(menu.it.patient,menu.it.treatment)}}><Trash2 size={15}/><span>Delete treatment</span></button>}
    {onDelete&&<button type="button" role="menuitem" className="row-menu-item danger" onClick={()=>{setMenu(null);onDelete(menu.it.patient)}}><Trash2 size={15}/><span>Delete patient</span></button>}
  </div>
),document.body)}
</div>});
PatientTable.displayName='PatientTable';
function greetingFor(date=new Date()){
  const h=date.getHours();
  return h<12?'Good morning':h<17?'Good afternoon':'Good evening';
}
function doctorTitle(name=''){
  const first=String(name).trim().split(/\s+/)[0]||'';
  if(!first)return '';
  return /^dr\.?$/i.test(first)?String(name).trim().replace(/^dr\.?\s*/i,'Dr. ').split(/\s+/).slice(0,2).join(' '):`Dr. ${first}`;
}
const RANGES=[['today','Today'],['week','7 days'],['eth_month','Month'],['all','All time']];

function Dashboard({clinic,doctor}){
  const[d,setD]=useState();
  const[err,setErr]=useState('');
  const[range,setRange]=useState('eth_month');
  const[months,setMonths]=useState([]);
  const[cal,setCal]=useState();
  const[calRef,setCalRef]=useState(null);
  const[calDay,setCalDay]=useState(null);
  const[calDayData,setCalDayData]=useState();
  const[balances,setBalances]=useState([]);
  const[rhythmMetric,setRhythmMetric]=useState('visits');

  useEffect(()=>{
    api.get('/patients/balances?q=&from=&to=')
      .then(r=>setBalances(Array.isArray(r)?r:[]))
      .catch(()=>{});
  },[]);
  const go=useTransitionNavigate();

  useEffect(()=>{
    setErr('');
    api.get('/dashboard?range='+range)
      .then(setD)
      .catch(e=>setErr(e.message||'Unable to load dashboard.'));
  },[range]);

  useEffect(()=>{
    api.get('/dashboard/monthly')
      .then(m=>setMonths(m.months||[]))
      .catch(()=>{});
  },[]);

  useEffect(()=>{
    api.get('/dashboard/calendar'+(calRef?`?month=${encodeURIComponent(ETH_MONTHS[calRef.monthIndex-1])}&year=${calRef.year}`:''))
      .then(setCal).catch(()=>{});
  },[calRef]);

  useEffect(()=>{
    if(!cal||!calDay){setCalDayData(undefined);return;}
    setCalDayData(undefined);
    api.get(`/dashboard/calendar?month=${encodeURIComponent(cal.month)}&year=${cal.year}&day=${calDay}`)
      .then(setCalDayData)
      .catch(()=>setCalDayData(undefined));
  },[cal,calDay]);

  if(err)return <div className="error">{err}</div>;
  if(!d)return <Loading/>;

  const recent=d.recent||[];
  const owes=p=>Number(p.balance||0)>0;
  const pendingClosures=months.filter(m=>m.canClose&&!m.closed);
  // The last 7 Ethiopian months up to this one, with empty months shown as zero.
  // Pagume (the short 13th month) only appears when it had visits.
  const monthCounts=new Map(months.map(m=>[`${m._id.month} ${m._id.year}`,Number(m.count||0)]));
  const monthIncome=new Map(months.map(m=>[`${m._id.month} ${m._id.year}`,Number(m.income||0)]));
  const currentKey=`${d.ethToday.month} ${d.ethToday.year}`;
  const points=[];
  for(let ref={monthIndex:d.ethToday.monthIndex,year:d.ethToday.year};points.length<7;ref=ethPrevMonth(ref.monthIndex,ref.year)){
    const label=ETH_MONTHS[ref.monthIndex-1];
    const key=`${label} ${ref.year}`;
    if(ref.monthIndex===13&&!monthCounts.get(key))continue;
    points.unshift({key,label,year:ref.year,visits:monthCounts.get(key)||0,income:monthIncome.get(key)||0});
  }
  const trendTotal=points.reduce((a,p)=>a+p.visits,0);
  const trendIncome=points.reduce((a,p)=>a+p.income,0);
  const busiest=points.reduce((a,p)=>p.visits>(a?.visits||0)?p:a,null);
  const etb=v=>`${Math.round(Number(v||0)).toLocaleString()} ETB`;
  const owing=balances.filter(owes).sort((x,y)=>Number(y.balance)-Number(x.balance));
  // Recent visits grouped by day, newest first: Today, Yesterday, then the Ethiopian date.
  const isoDay=dt=>`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
  const todayIso=isoDay(new Date());
  const yesterdayIso=isoDay(new Date(Date.now()-864e5));
  const visitDays=[];
  [...recent].sort((x,y)=>String(y.gregDate||'').localeCompare(String(x.gregDate||''))).slice(0,6).forEach(p=>{
    const k=p.gregDate||p.ethDate||'';
    let g=visitDays.find(x=>x.key===k);
    if(!g){g={key:k,label:k===todayIso?'Today':k===yesterdayIso?'Yesterday':(p.ethDate||k).replace(/\s+\d{4}$/,''),rows:[]};visitDays.push(g);}
    g.rows.push(p);
  });


  const calWeekdays=['እሁድ','ሰኞ','ማክሰ','ረቡዕ','ሐሙስ','ዓርብ','ቅዳሜ'];
  const calLen=cal?ethMonthLength(cal.year,cal.monthIndex):30;
  const calStart=cal?ethWeekday(cal.year,cal.monthIndex,1):0;
  const calVisit=cal?Object.fromEntries(cal.days.map(x=>[x.day,x])):{};
  const calIsCurrent=!!(cal&&cal.month===d.ethToday.month&&cal.year===d.ethToday.year);
  const stepCal=n=>{if(!cal)return;setCalDay(null);setCalRef(n<0?ethPrevMonth(cal.monthIndex,cal.year):ethNextMonth(cal.monthIndex,cal.year));};
  const todayCal=()=>{setCalDay(null);setCalRef(null);};
  const pickDay=day=>setCalDay(cur=>cur===day?null:day);

  const rangeLabel={today:'Today',week:'Last 7 days',eth_month:'This month',all:'All time'}[range]||'This month';
  const curPeriod=d.periods?d.periods[range==='eth_month'?'month':range]:null;
  const curIncome=curPeriod?curPeriod.income:(d.rangeIncome||0);
  const curCut=curPeriod?curPeriod.cut:(d.rangeCut||0);
  const curVisits=curPeriod?curPeriod.count:(d.count||0);
  const outstanding=Number(d.outstanding||0);
  const birr=v=>Math.round(Number(v||0)).toLocaleString();
  const monthVisits=d.periods?.month?.count??curVisits;
  const today=new Date();
  const gregLabel=today.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric',year:'numeric'});
  const ethLabel=`${d.ethToday.day} ${d.ethToday.month} ${d.ethToday.year}`;
  const title=doctorTitle(doctor?.name);

  const shortMoney=v=>{
    const n=Number(v||0);
    return n>=1e6?`${(n/1e6).toFixed(1)}M`:n>=1e3?`${(n/1e3).toFixed(1)}k`:String(Math.round(n));
  };

  return <div className="dash">
    <header className="dash-hero">
      <div>
        <p className="dash-date meta-row"><span>{gregLabel}</span><span>{ethLabel}</span></p>
        <h1>{greetingFor(today)}{title?`, ${title}`:''}</h1>
        <p className="dash-sub">
          {monthVisits} visit{monthVisits===1?'':'s'} this month
          {outstanding>0?`, ${money(outstanding)} still to collect.`:'. Every balance is settled.'}
        </p>
      </div>
      <NavTo className="primary dash-add" to="/patients/new"><Plus size={18}/> Add patient</NavTo>
    </header>

    <div className="dash-row lead">
      <section className="dash-panel pulse-panel">
        <header className="dash-panel-head">
          <div>
            <h2>Clinic pulse</h2>
            <p className="dph-sub">Operational health, {rangeLabel.toLowerCase()}</p>
          </div>
          <div className="dph-side">
            <select className="dash-range" value={range} onChange={e=>setRange(e.target.value)} aria-label="Dashboard range">
              <option value="today">Today</option>
              <option value="week">Last 7 days</option>
              <option value="eth_month">This month</option>
              <option value="all">All time</option>
            </select>
            <span className="live-dot">Stable</span>
          </div>
        </header>
        <div className="pulse-wave"><PulseWave/></div>
        <div className="pulse-metrics">
          <button type="button" className="pulse-metric" title={`Visits: ${curVisits}`} onClick={()=>go('/patients')}>
            <span className="pm-icon blue"><Users size={16}/></span>
            <b>{curVisits}</b>
            <small>Visits</small>
          </button>
          <button type="button" className="pulse-metric" title={`Money made: ${money(curIncome)}`} onClick={()=>go('/monthly')}>
            <span className="pm-icon cyan"><ReceiptText size={16}/></span>
            <b>{shortMoney(curIncome)}</b>
            <small>Money made</small>
          </button>
          <button type="button" className="pulse-metric" title={`Doctor's cut: ${money(curCut)}`} onClick={()=>go('/monthly')}>
            <span className="pm-icon amber"><TrendingUp size={16}/></span>
            <b>{shortMoney(curCut)}</b>
            <small>Doctor's cut</small>
          </button>
        </div>
      </section>

      <section className="dash-panel dash-calendar-panel">
        <header className="dash-panel-head">
          <div>
            <h2>{cal?`${cal.month} ${cal.year}`:'Ethiopian calendar'}</h2>
            <p className="dph-sub">Tap a day to see its payments</p>
          </div>
          <div className="dph-side">
            {calRef&&<button type="button" className="text-btn" onClick={todayCal}>Today</button>}
            <button type="button" className="icon-btn sm" aria-label="Previous month" onClick={()=>stepCal(-1)} disabled={!cal}><ChevronLeft size={17}/></button>
            <button type="button" className="icon-btn sm" aria-label="Next month" onClick={()=>stepCal(1)} disabled={!cal}><ChevronRight size={17}/></button>
          </div>
        </header>
        <div className="cal">
          <div className="cal-week">{calWeekdays.map(w=><span key={w}>{w}</span>)}</div>
          <div className="cal-grid" key={cal?`${cal.month}${cal.year}`:'cal'}>
            {Array.from({length:calStart},(_,i)=><span key={'b'+i} className="cal-cell cal-blank"/>)}
            {Array.from({length:calLen},(_,i)=>{
              const day=i+1;
              const v=calVisit[day];
              const isToday=calIsCurrent&&d.ethToday.day===day;
              return <button type="button" key={day}
                className={'cal-cell'+(isToday?' is-today':'')+(v?' has-visits':'')+(calDay===day?' is-selected':'')}
                onClick={()=>pickDay(day)}
                aria-pressed={calDay===day}
                aria-label={`${cal?cal.month:''} ${day}, ${cal?cal.year:''}: ${v?`${v.count} payment${v.count>1?'s':''}`:'no payments'}`}>
                <span className="cal-num">{day}</span>
                {v&&<i className="cal-dot"/>}
              </button>;
            })}
          </div>
        </div>
      </section>
    </div>

    <div className="dash-row">
      <section className="dash-panel visits-panel">
        <header className="dash-panel-head">
          <div>
            <h2>Recent visits</h2>
            <p className="dph-sub">Newest first</p>
          </div>
          <button type="button" className="text-btn" onClick={()=>go('/patients')}>All patients <ChevronRight size={15}/></button>
        </header>
        {visitDays.length?<div className="visit-days">
          {visitDays.map(g=><div className="visit-day" key={g.key}>
            <h3>{g.label}</h3>
            <div className="visit-group">
              {g.rows.map(p=>
                <button type="button" className="visit-row" key={p._id||p.cardNumber} onClick={()=>go(`/patients/edit/${p._id}`)}>
                  <Avatar name={p.patientName} size={38}/>
                  <span className="visit-main">
                    <b>{p.patientName}</b>
                    <small>{p.procedure||'Visit'}</small>
                  </span>
                  <span className="visit-money">
                    <b>{etb(p.paidAmount)}</b>
                    {owes(p)?<small className="owed">{etb(p.balance)} owed</small>:<small>Paid in full</small>}
                  </span>
                  <ChevronRight size={17} className="card-chevron"/>
                </button>
              )}
            </div>
          </div>)}
        </div>:<div className="empty-state">
          <div className="es-icon"><CalendarDays size={21}/></div>
          <b>No visits yet</b>
          <p>Record your first patient visit to see it here.</p>
        </div>}
      </section>

      <section className="dash-panel collect-panel">
        <header className="dash-panel-head">
          <div>
            <h2>To collect</h2>
            <p className="dph-sub">{owing.length?`${owing.length} patient${owing.length===1?'':'s'} still owe${owing.length===1?'s':''}`:'Nobody owes anything'}</p>
          </div>
          <button type="button" className="text-btn" onClick={()=>go('/balances')}>All balances <ChevronRight size={15}/></button>
        </header>
        <button type="button" className="collect-total" onClick={()=>go('/balances')}>
          <strong><CountUp value={outstanding} format={birr}/></strong>
          <span>ETB outstanding</span>
        </button>
        {pendingClosures.map(m=>
          <button type="button" className="collect-close" key={'m'+m._id.month+m._id.year} onClick={()=>go('/monthly')}>
            <span className="tile tone-blue"><CalendarDays size={18}/></span>
            <span className="collect-main">
              <b>{m._id.month} {m._id.year} is ready to close</b>
              <small>Pay {etb(m.payable)} and close the month</small>
            </span>
            <ChevronRight size={17} className="card-chevron"/>
          </button>
        )}
        <div className="collect-list">
          {owing.slice(0,3).map(p=>
            <button type="button" className="collect-row" key={p._id} onClick={()=>go('/balances',{state:{pay:p._id}})}>
              <Avatar name={p.patientName} size={38}/>
              <span className="collect-main">
                <b>{p.patientName}</b>
                <small>{p.procedure||'Treatment'}</small>
              </span>
              <b className="collect-amount">{etb(p.balance)}</b>
              <ChevronRight size={17} className="card-chevron"/>
            </button>
          )}
          {!owing.length&&<div className="empty-state"><div className="es-icon"><ShieldCheck size={21}/></div><b>All settled</b><p>Every balance has been paid.</p></div>}
        </div>
      </section>
    </div>

    <section className="dash-panel rhythm-panel">
      <header className="dash-panel-head">
        <div>
          <h2>Monthly rhythm</h2>
          <p className="dph-sub">{rhythmMetric==='visits'?'Visits':'Money made'} across the last {points.length} Ethiopian months</p>
        </div>
        <div className="seg" role="tablist" aria-label="Rhythm measure">
          {[['visits','Visits'],['income','Money made']].map(([key,label])=>
            <button key={key} type="button" role="tab" aria-selected={rhythmMetric===key} className={'seg-btn'+(rhythmMetric===key?' active':'')} onClick={()=>setRhythmMetric(key)}>{label}</button>
          )}
        </div>
      </header>
      <RhythmCurve
        key={rhythmMetric}
        points={points.map(p=>({...p,value:rhythmMetric==='visits'?p.visits:p.income}))}
        currentKey={currentKey}
        format={rhythmMetric==='visits'?(v=>String(v)):shortMoney}
        unit={rhythmMetric==='visits'?'visits':'ETB'}
        onSelect={()=>go('/monthly')}/>
      <footer className="rhythm-foot">
        <span className="rhythm-total"><b>{rhythmMetric==='visits'?trendTotal:etb(trendIncome)}</b> {rhythmMetric==='visits'?`visit${trendTotal===1?'':'s'} in total`:'in total'}</span>
        {busiest&&<span className="rhythm-chip"><TrendingUp size={14}/> Busiest month: {busiest.label}</span>}
        <button type="button" className="text-btn" onClick={()=>go('/monthly')}>Monthly report <ChevronRight size={15}/></button>
      </footer>
    </section>

    <Modal open={!!calDay} onClose={()=>setCalDay(null)}
      title={calDay&&cal?`${calDay} ${cal.month} ${cal.year}`:'Payments'}
      subtitle={calDayData?`${calDayData.count} payment${calDayData.count===1?'':'s'}, clinic income ${money(calDayData.income)}`:'Loading…'}>
      {calDayData
        ? (calDayData.patients.length
          ? <ul className="cal-list cal-list-modal">
              {calDayData.patients.map((p,idx)=><li key={`${p._id||''}|${p.treatmentId||''}|${p.ethDate||''}|${p.amount??''}|${idx}`}>
                <div className="cal-list-main"><b>{p.patientName}</b><span>{[p.procedure,p.cardNumber].filter(Boolean).join(', ')}</span></div>
                <div className="cal-list-fig"><b>{money(p.totalFee)}</b><span>{money(p.myEarning)}</span></div>
              </li>)}
            </ul>
          : <div className="cal-empty">No payments recorded on this date.</div>)
        : <div className="cal-empty">Loading…</div>}
    </Modal>
  </div>;
}
function Patients(){
  const nav=useNavigate();
  const[rows,setRows]=useState([]);
  const[q,setQ]=useState('');
  const[from,setFrom]=useState('');
  const[to,setTo]=useState('');
  const[balance,setBalance]=useState('');
  const[status,setStatus]=useState('all');
  const[busy,setBusy]=useState('');
  const filtersRef=useRef(null);
  const lastScrollY=useRef(0);
  const loadRef=useRef(()=>{});

  useEffect(()=>{
    let ticking=false;
    const onScroll=()=>{
      if(ticking)return;
      ticking=true;
      requestAnimationFrame(()=>{
        const y=window.scrollY;
        const delta=y-lastScrollY.current;
        const threshold=window.innerHeight*.4;
        if(Math.abs(delta)>10&&filtersRef.current){
          const shouldHide=delta>0&&y>threshold;
          filtersRef.current.classList.toggle('filters-hidden',shouldHide);
          lastScrollY.current=y;
        }
        ticking=false;
      });
    };
    window.addEventListener('scroll',onScroll,{passive:true});
    return()=>window.removeEventListener('scroll',onScroll);
  },[]);

  const buildQuery=(over={})=>{
    const v=k=>over[k]!==undefined?over[k]:{q,from,to,balance,status}[k];
    return `/patients?q=${encodeURIComponent(v('q'))}&from=${v('from')}&to=${v('to')}&balance=${v('balance')}&status=${v('status')}`;
  };

  const load=(over={})=>{
    setBusy('search');
    return api.get(buildQuery(over)).then(setRows).finally(()=>setBusy(''));
  };

  useEffect(()=>{loadRef.current=load});

  const changeBalance=value=>{
    setBalance(value);
    load({balance:value});
  };

  const changeStatus=value=>{
    setStatus(value);
    load({status:value});
  };

  useEffect(()=>{
    load();
  },[]);

  const clearFilters=()=>{
    setQ('');
    setFrom('');
    setTo('');
    setBalance('');
    setStatus('all');
    setBusy('clear');
    api.get('/patients?q=&from=&to=&balance=&status=all').then(setRows).finally(()=>setBusy(''));
  };

  const del=useCallback(async r=>{
    const count=(r.treatments&&r.treatments.length)||1;
    if(window.confirm(`Delete ${r.patientName}${count>1?` and all ${count} treatments`:''}? This cannot be undone.`)){
      await api.del('/patients/'+r._id);
      loadRef.current();
    }
  },[]);

  const delTreatment=useCallback(async(r,t)=>{
    if(!t)return;
    const label=t.procedure||'this treatment';
    if(!window.confirm(`Delete the treatment "${label}" for ${r.patientName}? This cannot be undone.`))return;
    try{
      await api.del('/patients/'+r._id+'/treatments/'+t._id);
      loadRef.current();
    }catch(e){
      alert(e.message||'Unable to delete treatment.');
    }
  },[]);

  const editPatient=useCallback(r=>{window.location.href='/patients/edit/'+r._id},[]);
  const newTreatment=useCallback(r=>nav('/patients/'+r._id+'/treatment/new'),[nav]);

  const delPayment=useCallback(async(r,t,pay,index)=>{
    if(!t||!pay)return;
    const when=pay.ethDate||pay.date||'';
    if(!window.confirm(`Delete this ${money(pay.amount)} payment${when?` (${when})`:''} for ${r.patientName}? The treatment and its other payments stay. This cannot be undone.`))return;
    try{
      await api.del('/patients/'+r._id+'/treatments/'+t._id+'/payments/'+(pay._id||index));
      loadRef.current();
    }catch(e){
      alert(e.message||'Unable to delete payment.');
    }
  },[]);

  const totalFees=useMemo(()=>rows.reduce((a,r)=>a+Number(r.totalFee||0),0),[rows]);
  const totalCut=useMemo(()=>rows.reduce((a,r)=>a+Number(r.myEarning||0),0),[rows]);
  const totalBal=useMemo(()=>rows.reduce((a,r)=>a+Number(r.balance||0),0),[rows]);
  const activeFilters=!!(q.trim()||from||to||balance||status==='draft');
  const treatmentFilter=useMemo(()=>balance==='due'
    ?t=>Number(t.balance||0)>0
    :balance==='paid'
      ?t=>Number(t.balance||0)<=0
      :null,[balance]);

  return <>
    <PageHead
      title="Patients"
      subtitle="Search, filter and manage patient records"
      action={
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <Link className="ghost" to="/balances">
            <ReceiptText size={16}/>
            Balances
          </Link>
          <Link className="primary patients-new-button" to="/patients/new">
            <Plus size={18}/>
            New patient
          </Link>
        </div>
      }
    />

    <section className="patients-workspace">

      <div ref={filtersRef} className="patients-toolbar">

        <div className="patients-search">
          <Search size={18}/>
          <input
            placeholder="Search name, card, ticket or procedure"
            value={q}
            onChange={e=>setQ(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&load()}
          />
        </div>

        <div className="patients-date">
          <label>Balance</label>
          <select value={balance} onChange={e=>changeBalance(e.target.value)}>
            <option value="">All patients</option>
            <option value="due">With outstanding balance</option>
            <option value="paid">Fully settled</option>
          </select>
        </div>

        <div className="patients-date">
          <label>Record</label>
          <select value={status} onChange={e=>changeStatus(e.target.value)}>
            <option value="all">All records</option>
            <option value="active">Active records</option>
            <option value="draft">Drafts</option>
          </select>
        </div>

        <div className="patients-date">
          <label>From</label>
          <input
            type="date"
            value={from}
            onChange={e=>setFrom(e.target.value)}
          />
        </div>

        <div className="patients-date">
          <label>To</label>
          <input
            type="date"
            value={to}
            onChange={e=>setTo(e.target.value)}
          />
        </div>

        <Btn className="patients-filter-button" loading={busy==='search'} loadingText="Searching…" onClick={load}>
          <Search size={16}/>
          Search
        </Btn>

        <Btn className="patients-clear-button" loading={busy==='clear'} loadingText="Clearing…" onClick={clearFilters}>
          Clear
        </Btn>

        <a className="patients-export-button" href="/api/export/patients.csv">
          <Download size={16}/>
          Export CSV
        </a>

      </div>

      <div className="patients-summary">
        <div>
          <span>Patient visits</span>
          <strong>{rows.length}</strong>
        </div>

        <div>
          <span>Total fees</span>
          <strong>{money(totalFees)}</strong>
        </div>

        <div>
          <span>Doctor earnings</span>
          <strong>{money(totalCut)}</strong>
        </div>

        {totalBal>0&&(
          <div>
            <span>Outstanding</span>
            <strong style={{color:'var(--danger-text)'}}>{money(totalBal)}</strong>
          </div>
        )}

        <div className="patients-summary-note">
          {activeFilters?'Filters active':'Showing recorded visits'}
        </div>
      </div>

      <div className="patients-table-wrap">
        <PatientTable
          rows={rows}
          perTreatment
          treatmentFilter={treatmentFilter}
          onEdit={editPatient}
          onNewTreatment={newTreatment}
          onDelete={del}
          onDeleteTreatment={delTreatment}
          onDeletePayment={delPayment}
        />
      </div>

    </section>
  </>
}
function PatientForm(){
  const nav=useNavigate();
  const loc=useLocation();
  const toast=useToast();
  const addingTreatment=loc.pathname.includes('/treatment/new');
  const editing=loc.pathname.includes('/edit/');
  const id=addingTreatment?loc.pathname.split('/')[2]:loc.pathname.split('/').pop();

  const makeTreatment=(initial={})=>({
    id:Math.random().toString(36).slice(2,9),
    _id:initial._id,
    date:initial.date||'',
    ethDate:initial.ethDate||'',
    ticketNo:initial.ticketNo||'',
    procedure:initial.procedure||'',
    totalFee:initial.totalFee!=null?initial.totalFee:'',
    paymentType:initial.paymentType||(Number(initial.balance||0)>0?'partial':'full'),
    paidToday:initial.paidToday!=null?initial.paidToday:(initial.paidAmount!=null?initial.paidAmount:(initial.totalFee!=null?initial.totalFee:'')),
    balance:Number(initial.balance||0),
    payments:initial.payments||[]
  });

  const[f,setF]=useState({
    gregDate:new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Addis_Ababa'}),
    ethDate:'',
    patientName:'',
    firstName:'',
    lastName:'',
    cardNumber:'',
    ticketNo:'',
    doctorPct:4,
    status:'active'
  });

  const[treatments,setTreatments]=useState([makeTreatment()]);
  const[baseTreatments,setBaseTreatments]=useState([]);
  const[presets,setPresets]=useState([]);
  const[err,setErr]=useState('');
  const[busy,setBusy]=useState(false);
  const[sugBusy,setSugBusy]=useState(null);
  const[showBreakdown,setShowBreakdown]=useState(false);

  useEffect(()=>{
    api.get('/patients/presets/list').then(setPresets);

    if(editing||addingTreatment){
      api.get('/patients/'+id).then(p=>{
        const parts=(p.patientName||'').trim().split(/\s+/);
        const today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Addis_Ababa'});
        setF({
          ...p,
          gregDate:addingTreatment?today:(p.gregDate||today),
          ethDate:addingTreatment?'':p.ethDate,
          firstName:parts[0]||'',
          lastName:parts.slice(1).join(' '),
          doctorPct:p.doctorPct??4
        });
        if(addingTreatment){
          setBaseTreatments([...(p.treatments||[])].reverse());
          setTreatments([makeTreatment({date:today})]);
        }else if(p.treatments&&p.treatments.length){
          setTreatments([...p.treatments].reverse().map(t=>makeTreatment({
            _id:t._id,
            date:t.date,
            ethDate:t.ethDate,
            ticketNo:t.ticketNo,
            procedure:t.procedure,
            totalFee:t.totalFee,
            paymentType:t.paymentType||(Number(t.balance||0)>0?'partial':'full'),
            paidToday:t.paidAmount!=null?t.paidAmount:t.totalFee,
            balance:Number(t.balance||0),
            payments:t.payments||[]
          })));
        }else{
          setTreatments([makeTreatment({
            _id:p._id,
            date:p.gregDate,
            ethDate:p.ethDate,
            ticketNo:p.ticketNo,
            procedure:p.procedure,
            totalFee:p.totalFee,
            paymentType:Number(p.balance||0)>0?'partial':'full',
            paidToday:p.paidAmount!=null?p.paidAmount:(Number(p.balance||0)>0?p.totalFee-p.balance:p.totalFee),
            balance:Number(p.balance||0),
            payments:[]
          })]);
        }
      });
    }
  },[id,editing,addingTreatment]);

  const set=(k,v)=>setF(x=>({...x,[k]:v}));

  useEffect(()=>{
    if(f.gregDate){
      try{
        set('ethDate',ethiopianDate(f.gregDate));
      }catch{}
    }
  },[f.gregDate]);

  const updateTreatment=(idx,k,v)=>{
    setTreatments(prev=>{
      const next=[...prev];
      const cur={...next[idx],[k]:v};
      if(k==='paymentType'){
        if(v==='full'){
          cur.paidToday=cur.totalFee;
          cur.balance=0;
        }else{
          if(cur.paidToday===cur.totalFee){
            cur.paidToday='';
          }
          const fee=Number(cur.totalFee||0);
          const paid=Number(cur.paidToday||0);
          cur.balance=Math.max(0,Number((fee-paid).toFixed(2)));
        }
      }else if(k==='totalFee'){
        const fee=Number(v||0);
        if(cur.paymentType==='full'){
          cur.paidToday=v;
          cur.balance=0;
        }else{
          const paid=Number(cur.paidToday||0);
          cur.balance=Math.max(0,Number((fee-paid).toFixed(2)));
        }
      }else if(k==='paidToday'){
        const fee=Number(cur.totalFee||0);
        const paid=Number(v||0);
        cur.balance=Math.max(0,Number((fee-paid).toFixed(2)));
      }
      next[idx]=cur;
      return next;
    });
  };

  const addTreatment=()=>{
    setTreatments(prev=>[...prev,makeTreatment()]);
  };

  const removeTreatment=idx=>{
    if(treatments.length<=1)return;
    setTreatments(prev=>prev.filter((_,i)=>i!==idx));
  };

  const suggest=async idx=>{
    const item=treatments[idx];
    if(!item.procedure?.trim()){
      alert('Please enter or select a procedure first');
      return;
    }
    setSugBusy(idx);
    try{
      const x=await api.get(
        '/patients/suggest-fee?procedure='+encodeURIComponent(item.procedure)
      );
      if(x.fee!=null){
        updateTreatment(idx,'totalFee',x.fee);
      }else{
        alert('No preset fee for this procedure');
      }
    }finally{
      setSugBusy(null);
    }
  };

  const totalFee=Number(treatments.reduce((sum,t)=>sum+Number(t.totalFee||0),0).toFixed(2));
  const totalPaidToday=Number(treatments.reduce((sum,t)=>sum+Number(t.paidToday||0),0).toFixed(2));
  const totalBalance=Number(treatments.reduce((sum,t)=>sum+Number(t.balance||0),0).toFixed(2));
  const doctorEarning=Math.round(totalPaidToday*Number(f.doctorPct||0))/100;
  const pct=Number(f.doctorPct||0);
  const treatmentOffset=addingTreatment?baseTreatments.length:0;
  const treatmentNo=i=>`Treatment #${treatmentOffset+i+1}`;
  const breakdownRows=treatments
    .filter(t=>t.procedure.trim()||Number(t.totalFee)>0)
    .map((t,i)=>({
      key:t.id||('breakdown'+i),
      procedure:t.procedure.trim()||treatmentNo(i),
      ticket:(t.ticketNo||'').trim(),
      fee:Number(t.totalFee||0),
      received:Number(t.paidToday||0),
      balance:Number(t.balance||0),
      existing:!!t._id
    }));

  const fullName=[f.firstName,f.lastName].filter(Boolean).join(' ').trim();

  const nextOnEnter=e=>{
    if(e.key!=='Enter'||e.shiftKey||e.altKey||e.ctrlKey||e.metaKey)return;
    const t=e.target;
    if(!t||t.tagName!=='INPUT')return;
    const fields=[...e.currentTarget.querySelectorAll('input')].filter(el=>!el.disabled&&!el.readOnly);
    const i=fields.indexOf(t);
    if(i>-1&&i<fields.length-1){e.preventDefault();fields[i+1].focus();}
  };

  const submitSave=async({draft=false}={})=>{
    setBusy(true);
    setErr('');

    try{
      const validTreatments=treatments.filter(t=>t.procedure.trim()||Number(t.totalFee)>0);
      if(!draft){
        if(!validTreatments.length){
          throw new Error('Please add at least one treatment procedure.');
        }
        for(let i=0;i<validTreatments.length;i++){
          const t=validTreatments[i];
          if(!t.procedure.trim()){
            throw new Error(`${treatmentNo(i)} requires a procedure name.`);
          }
          if(t.totalFee===''||isNaN(Number(t.totalFee))||Number(t.totalFee)<0){
            throw new Error(`${treatmentNo(i)} requires a valid fee.`);
          }
          if(t.paymentType==='partial'){
            const paid=Number(t.paidToday||0);
            if(paid>Number(t.totalFee)){
              throw new Error(`${treatmentNo(i)}: Amount paid today cannot exceed treatment fee.`);
            }
          }
        }
      }

      const data={
        ...f,
        status:draft?'draft':(addingTreatment?f.status||'active':'active'),
        patientName:fullName,
        doctorPct:Number(f.doctorPct||4),
        totalFee,
        myEarning:doctorEarning,
        paidAmount:totalPaidToday,
        balance:totalBalance,
        procedure:validTreatments.map(t=>t.procedure.trim()).join(', '),
        treatments:[
          ...(addingTreatment?baseTreatments.map(bt=>({
            _id:bt._id,
            date:bt.date,
            ethDate:bt.ethDate,
            ticketNo:bt.ticketNo,
            procedure:bt.procedure,
            totalFee:Number(bt.totalFee||0),
            doctorPct:Number(bt.doctorPct||f.doctorPct||4),
            paymentType:bt.paymentType,
            paidToday:Number(bt.paidAmount||0),
            paidAmount:Number(bt.paidAmount||0),
            balance:Number(bt.balance||0),
            payments:bt.payments||[]
          })):[]),
          ...validTreatments.map(t=>({
            _id:t._id,
            date:t.date||f.gregDate,
            ethDate:t.ethDate||f.ethDate,
            ticketNo:(t.ticketNo||'').trim(),
            procedure:t.procedure.trim(),
            totalFee:Number(t.totalFee||0),
            doctorPct:Number(f.doctorPct||4),
            myEarning:Math.round(Number(t.paidToday||0)*Number(f.doctorPct||4))/100,
            paymentType:t.paymentType,
            paidToday:Number(t.paidToday||0),
            paidAmount:Number(t.paidToday||0),
            balance:Number(t.balance||0),
            payments:t.payments||[]
          }))
        ]
      };

      const saved=(editing||addingTreatment)?await api.put('/patients/'+id,data):await api.post('/patients',data);
      if(draft){
        toast('Draft saved. It stays hidden from active records until you finalize it.');
        if(!editing&&!addingTreatment&&saved&&saved._id){
          nav('/patients/edit/'+saved._id,{replace:true});
        }
        return;
      }
      nav('/patients');
    }catch(x){
      setErr(x.message);
    }finally{
      setBusy(false);
    }
  };
  const save=e=>{e.preventDefault();return submitSave();};

  return <>
    <PageHead
      title={addingTreatment?'New treatment':editing?'Edit patient':'New patient'}
      subtitle={addingTreatment?`Record an additional treatment for ${fullName||'this patient'}.`:editing?(f.status==='draft'?'This is a draft. Complete the details and save to finalize it.':'Update the patient visit record.'):'Record a new patient visit.'}
      action={
        <button type="button" className="ghost page-head-back" onClick={()=>nav('/patients')}>
          <ChevronLeft size={16}/>
          Cancel
        </button>
      }
    />

    <div className="patient-form-layout">

      <form className="patient-form-card" onSubmit={save} onKeyDown={nextOnEnter}>
        {err&&(
          <div className="patient-form-error">
            <span>{err}</span>
          </div>
        )}

        <div className="patient-form-section">
          <div className="patient-form-heading">
            <div className="patient-form-number">01</div>
            <div>
              <h2>Visit details</h2>
              <p>Date and patient identification</p>
            </div>
          </div>

          <div className="patient-form-grid">

            <label>
              <span>Ethiopian date</span>
              <input
                placeholder="e.g. ጥቅምት 9 2019"
                value={f.ethDate||''}
                onChange={e=>set('ethDate',e.target.value)}
              />
            </label>

            <label>
              <span className="card-label-row">
                Card number
                <span className="date-tag">
                  {f.gregDate?new Date(f.gregDate+'T00:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'Pick date'}
                  <input
                    type="date"
                    required
                    aria-label="Gregorian date"
                    value={f.gregDate||''}
                    onChange={e=>set('gregDate',e.target.value)}
                  />
                </span>
              </span>
              <input
                required={!addingTreatment}
                placeholder="Patient card number"
                value={f.cardNumber||''}
                readOnly={addingTreatment}
                className={addingTreatment?'input-readonly-soft':undefined}
                onChange={e=>set('cardNumber',e.target.value)}
              />
            </label>

            <label>
              <span>First name</span>
              <input
                required
                placeholder="First name"
                value={f.firstName||''}
                readOnly={addingTreatment}
                className={addingTreatment?'input-readonly-soft':undefined}
                onChange={e=>set('firstName',titleCase(e.target.value))}
              />
            </label>

            <label>
              <span>Last name <em>Optional</em></span>
              <input
                placeholder="Last name"
                value={f.lastName||''}
                readOnly={addingTreatment}
                className={addingTreatment?'input-readonly-soft':undefined}
                onChange={e=>set('lastName',titleCase(e.target.value))}
              />
            </label>

          </div>
        </div>

        <div className="patient-form-divider"/>

        <div className="patient-form-section">
          <div className="patient-form-heading">
            <div className="patient-form-number">02</div>
            <div>
              <h2>Treatments</h2>
              <p>Procedures, pricing, payment terms &amp; outstanding balances</p>
            </div>
          </div>

          <div className="treatments-stack">
            {treatments.map((t,idx)=>(
              <div key={t.id||idx} className="treatment-item-card">
                <div className="treatment-item-header">
                  <div className="treatment-item-title">
                    <span className="treatment-item-pill">{treatmentNo(idx)}</span>
                    {t.procedure&&<span className="treatment-item-name">{t.procedure}</span>}
                  </div>
                  {treatments.length>1&&(
                    <button
                      type="button"
                      className="icon danger treatment-remove-btn"
                      title="Remove treatment"
                      onClick={()=>removeTreatment(idx)}
                    >
                      <Trash2 size={15}/>
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                <div className="patient-form-grid">
                  <label>
                    <span>Procedure</span>
                    <input
                      list="presets"
                      required
                      placeholder="Select or enter procedure"
                      value={t.procedure||''}
                      onChange={e=>updateTreatment(idx,'procedure',e.target.value)}
                    />
                  </label>

                  <label>
                    <span>Price (ETB)</span>
                    <div className="patient-price-field">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        value={t.totalFee??''}
                        onChange={e=>updateTreatment(idx,'totalFee',e.target.value)}
                      />
                      <Btn
                        type="button"
                        className="patient-suggest-button"
                        loading={sugBusy===idx}
                        loadingText="…"
                        onClick={()=>suggest(idx)}
                      >
                        Suggest
                      </Btn>
                    </div>
                  </label>
                </div>

                <div className="patient-form-grid treatment-pay-details">
                    <label>
                      <span>Ticket number <em>Optional</em></span>
                      <input
                        placeholder="Ticket number"
                        value={t.ticketNo||''}
                        onChange={e=>updateTreatment(idx,'ticketNo',e.target.value)}
                      />
                    </label>

                    <label>
                      <span>Payment type</span>
                      <div className="payment-type-selector">
                        <button
                          type="button"
                          className={'payment-type-btn'+(t.paymentType==='full'?' active':'')}
                          onClick={()=>updateTreatment(idx,'paymentType','full')}
                        >
                          Full Payment
                        </button>
                        <button
                          type="button"
                          className={'payment-type-btn'+(t.paymentType==='partial'?' active':'')}
                          onClick={()=>updateTreatment(idx,'paymentType','partial')}
                        >
                          Partial Payment
                        </button>
                      </div>
                    </label>

                    {t.paymentType==='partial'?(
                      <label>
                        <span>Amount received (ETB)</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max={t.totalFee||undefined}
                          placeholder="0.00"
                          value={t.paidToday??''}
                          title={t._id?'Total received for this treatment. Changing it replaces the recorded amount.':'Initial payment received today'}
                          onChange={e=>updateTreatment(idx,'paidToday',e.target.value)}
                        />
                      </label>
                    ):(
                      <label>
                        <span>Amount received (ETB)</span>
                        <input
                          value={t.totalFee?`${money(t.totalFee)} (Full)`:'0.00 ETB'}
                          readOnly
                          className="input-readonly-soft"
                        />
                      </label>
                    )}

                    <div className="treatment-balance-badge-wrap">
                      <span>Outstanding balance</span>
                      <div className={'treatment-balance-badge'+(t.balance>0?' has-balance':'')}>
                        {t.balance>0?(
                          <>
                            <span className="balance-dot"/>
                            <strong>{money(t.balance)}</strong>
                            <small>Pending later settlement</small>
                          </>
                        ):(
                          <>
                            <Check size={14} className="balance-check"/>
                            <span>Fully paid (0.00 ETB)</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="ghost add-treatment-btn"
            onClick={addTreatment}
          >
            <Plus size={16}/>
            <span>Add another treatment</span>
          </button>

          <datalist id="presets">
            {presets.map(p=>(
              <option key={p._id} value={p.procedure}/>
            ))}
          </datalist>

          <div className="patient-form-divider"/>

          <div className="patient-form-grid">
            <label>
              <span>Doctor cut</span>
              <div className="patient-percent-field">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={f.doctorPct??4}
                  onChange={e=>set('doctorPct',e.target.value)}
                />
                <b>%</b>
              </div>
            </label>
          </div>
        </div>

        <div className="patient-earnings-card">
          <div className="patient-earnings-icon">
            <ReceiptText size={20}/>
          </div>

          <div className="patient-earnings-text">
            <span>Your earnings</span>
            <small>
              {Number(f.doctorPct||0).toFixed(1)}% of the amount received
            </small>
          </div>

          <strong>{money(doctorEarning)}</strong>
        </div>
      </form>

      <aside className="patient-summary">
        <h3>
          {fullName||(addingTreatment?'New treatment':editing?'Editing record':'New visit')}
          {editing&&f.status==='draft'&&<span className="pill draft" style={{marginLeft:8,verticalAlign:'middle'}}>Draft</span>}
        </h3>
        <p className="summary-sub">{treatments.map(t=>t.procedure).filter(Boolean).join(', ')||'Fill in the treatment details to preview the summary.'}</p>

        {addingTreatment&&baseTreatments.length>0&&(
          <div className="patient-existing-treatments">
            <span className="patient-existing-title">Existing treatments (unchanged)</span>
            <div className="patient-existing-list">
              {baseTreatments.map((bt,bi)=>(
                <div key={bt._id||bi} className="patient-existing-item">
                  <b>{bt.procedure}</b>
                  <small>{bt.ticketNo?`Ticket #${bt.ticketNo}, `:''}Fee {money(bt.totalFee)}, received {money(bt.paidAmount)}, balance {money(bt.balance)}</small>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="summary-rows">
          <div className="summary-row"><span>Patient</span><b>{fullName||'Not set'}</b></div>
          <div className="summary-row"><span>Date</span><b>{f.ethDate||f.gregDate||'Not set'}</b></div>
          <div className="summary-row"><span>Card</span><b>{f.cardNumber||'Not set'}</b></div>
          <div className="summary-row"><span>Treatments</span><b>{treatments.filter(t=>t.procedure.trim()).length||1}</b></div>
          <div className="summary-row"><span>Doctor cut</span><b>{Number(f.doctorPct||0).toFixed(1)}%</b></div>
        </div>

        {breakdownRows.length>0&&(
          <div className="patient-breakdown">
            <button
              type="button"
              className="patient-breakdown-toggle"
              onClick={()=>setShowBreakdown(v=>!v)}
              aria-expanded={showBreakdown}
            >
              <span className="patient-existing-title">Per-treatment breakdown ({breakdownRows.length})</span>
              <ChevronDown size={14} style={{transform:showBreakdown?'rotate(180deg)':'none',flex:'none'}}/>
            </button>
            {showBreakdown&&(
              <div className="patient-breakdown-list">
                {breakdownRows.map(r=>(
                  <div key={r.key} className="patient-breakdown-item">
                    <div className="patient-breakdown-head">
                      <div className="patient-breakdown-title">
                        <b>{r.procedure}</b>
                        {r.ticket&&<span className="patient-breakdown-ticket">Ticket #{r.ticket}</span>}
                      </div>
                      {r.existing&&<span className="patient-breakdown-tag">recorded</span>}
                    </div>
                    <div className="patient-breakdown-money">
                      <span>Fee <b>{money(r.fee)}</b></span>
                      <span>Received <b>{money(r.received)}</b></span>
                      <span>Balance <b style={{color:r.balance>0?'var(--danger-text)':'inherit'}}>{money(r.balance)}</b></span>
                      <span>Earnings <b>{money(Math.round(r.received*pct)/100)}</b></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="summary-rows">
          <div className="summary-row"><span>Total fee</span><b>{money(totalFee)}</b></div>
          <div className="summary-row"><span>Total received</span><b>{money(totalPaidToday)}</b></div>
          <div className="summary-row">
            <span>Outstanding balance</span>
            <b style={{color:totalBalance>0?'var(--danger-text)':'inherit'}}>
              {money(totalBalance)}
            </b>
          </div>

          <div className="summary-divider"/>

          <div className="summary-total">
            <span>Your earnings</span>
            <strong>{money(doctorEarning)}</strong>
          </div>
        </div>

        {totalBalance>0&&(
          <div className="patient-balance-notice">
            {money(totalBalance)} balance will be tracked in Outstanding Balances
          </div>
        )}

        <div className="patient-summary-badge">
          <ShieldCheck size={14}/>
          Recorded on the clinic server
        </div>

        <div className="patient-form-actions">
          {!addingTreatment&&(
            <Btn
              className="patient-draft-button"
              loading={busy}
              loadingText="Saving…"
              disabled={busy}
              type="button"
              onClick={()=>submitSave({draft:true})}
            >
              Save as draft
            </Btn>
          )}

          <Btn className="primary patient-save-button" loading={busy} loadingText={addingTreatment?'Adding…':editing?(f.status==='draft'?'Finalizing…':'Updating…'):'Saving…'} disabled={busy} type="submit" onClick={save}>
            <CheckCircle2 size={18}/>
            {addingTreatment?'Add treatment':editing?(f.status==='draft'?'Save & finalize record':'Update record'):'Save patient record'}
          </Btn>
        </div>
      </aside>

    </div>
  </>
}

function ReceivePaymentModal({patient,treatment,onClose,onSuccess}){
  const[amount,setAmount]=useState('');
  const[date,setDate]=useState(()=>new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Addis_Ababa'}));
  const[note,setNote]=useState('');
  const[ticketNo,setTicketNo]=useState(()=>treatment.ticketNo||patient.ticketNo||'');
  const[busy,setBusy]=useState(false);
  const[err,setErr]=useState('');
  const ref=useRef(`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`);

  const bal=Number(treatment.balance||0);
  const numAmount=Number(amount||0);
  const newBalance=Math.max(0,Number((bal-numAmount).toFixed(2)));

  const payFull=()=>setAmount(bal.toFixed(2));

  const submit=async e=>{
    e.preventDefault();
    if(numAmount<=0){
      setErr('Payment amount must be greater than 0.');
      return;
    }
    if(numAmount>bal+0.001){
      setErr(`Payment cannot exceed the outstanding balance (${money(bal)}).`);
      return;
    }
    setBusy(true);
    setErr('');
    try{
      const res=await api.post(`/patients/${patient._id}/treatments/${treatment._id}/pay`,{
        amount:numAmount,
        date,
        ethDate:ethiopianDate(date),
        ticketNo:ticketNo.trim(),
        note:note.trim(),
        ref:ref.current
      });
      onSuccess(res.patient);
    }catch(x){
      if(/already recorded/i.test(x.message||'')){
        onSuccess();
        return;
      }
      setErr(x.message||'Payment recording failed.');
    }finally{
      setBusy(false);
    }
  };

  return <Modal
    open={true}
    onClose={onClose}
    title="Receive payment"
    subtitle={`${treatment.procedure} for ${patient.patientName}`}
  >
    <form onSubmit={submit}>
      {err&&<div className="error">{err}</div>}

      <div className="payment-summary-box">
        <div className="payment-summary-metric">
          <span>Treatment fee</span>
          <b>{money(treatment.totalFee)}</b>
        </div>
        <div className="payment-summary-metric">
          <span>Paid so far</span>
          <b>{money(treatment.paidAmount)}</b>
        </div>
        <div className="payment-summary-metric highlight">
          <span>Outstanding balance</span>
          <strong style={{color:'var(--danger-text)'}}>{money(bal)}</strong>
        </div>
      </div>

      <div className="payment-fields-grid">
        <label>
          <span>Payment date</span>
          <input
            type="date"
            required
            value={date}
            onChange={e=>setDate(e.target.value)}
          />
        </label>

        <label>
          <span>Ethiopian date</span>
          <input
            value={ethiopianDate(date)}
            readOnly
            className="input-readonly-soft"
          />
        </label>

        <label className="patient-form-wide">
          <span style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <span>Amount to pay (ETB)</span>
            <button
              type="button"
              onClick={payFull}
              style={{background:'none',border:'none',color:'var(--accent)',cursor:'pointer',fontSize:'12px',fontWeight:650}}
            >
              Pay full balance ({money(bal)})
            </button>
          </span>
          <input
            type="number"
            step="0.01"
            min="0.01"
            max={bal}
            required
            placeholder="0.00"
            value={amount}
            onChange={e=>setAmount(e.target.value)}
            autoFocus
          />
        </label>

        <label className="patient-form-wide">
          <span>Ticket number <em>Optional</em></span>
          <input
            placeholder="e.g. 1024"
            value={ticketNo}
            onChange={e=>setTicketNo(e.target.value)}
          />
        </label>

        <label className="patient-form-wide">
          <span>Payment note / method <em>Optional</em></span>
          <input
            placeholder="e.g. Cash, CBE Birr, Telebirr, Installment"
            value={note}
            onChange={e=>setNote(e.target.value)}
          />
        </label>
      </div>

      <div className="payment-preview-card">
        <span>Remaining balance after payment:</span>
        <strong>{money(newBalance)}</strong>
      </div>

      <div style={{display:'flex',justifyContent:'flex-end',gap:10,marginTop:20}}>
        <button type="button" className="ghost" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <Btn className="primary" loading={busy} loadingText="Recording payment…" type="submit">
          <CheckCircle2 size={16}/>
          Record payment
        </Btn>
      </div>
    </form>
  </Modal>;
}

function PaymentHistoryModal({patient,treatment,onClose,onChanged}){
  const[tx,setTx]=useState(treatment);
  const[editKey,setEditKey]=useState(null);
  const[form,setForm]=useState({amount:'',date:'',ticketNo:'',note:''});
  const[busy,setBusy]=useState('');
  const[err,setErr]=useState('');

  const payments=tx.payments||[];

  useEffect(()=>{setTx(treatment);setEditKey(null);},[treatment]);

  const startEdit=(p,idx)=>{
    if(busy)return;
    setErr('');
    setEditKey(p._id||('idx:'+idx));
    setForm({
      amount:String(p.amount??''),
      date:p.date||'',
      ticketNo:p.ticketNo||'',
      note:p.note||''
    });
  };

  const cancelEdit=()=>{
    setEditKey(null);
    setErr('');
  };

  const saveEdit=async(p,idx)=>{
    const amt=Number(form.amount);
    if(!(amt>0)){
      setErr('Payment amount must be greater than 0.');
      return;
    }
    setBusy('save:'+idx);
    setErr('');
    try{
      const res=await api.put(`/patients/${patient._id}/treatments/${treatment._id}/payments/${p._id||idx}`,{
        amount:amt,
        date:form.date,
        ethDate:form.date?ethiopianDate(form.date):undefined,
        ticketNo:form.ticketNo.trim(),
        note:form.note.trim()
      });
      setTx(res.treatment);
      setEditKey(null);
      onChanged&&onChanged(res.patient);
    }catch(x){
      setErr(x.message||'Could not update payment.');
    }finally{
      setBusy('');
    }
  };

  const removePayment=async(p,idx)=>{
    if(busy)return;
    if(!confirm(`Delete this ${money(p.amount)} payment? This cannot be undone.`))return;
    setBusy('del:'+idx);
    setErr('');
    try{
      const res=await api.del(`/patients/${patient._id}/treatments/${treatment._id}/payments/${p._id||idx}`);
      setTx(res.treatment);
      onChanged&&onChanged(res.patient);
    }catch(x){
      setErr(x.message||'Could not delete payment.');
    }finally{
      setBusy('');
    }
  };

  return <Modal
    open={true}
    onClose={onClose}
    wide
    title="Payment history"
    subtitle={`${treatment.procedure} for ${patient.patientName}`}
  >
    <div className="payment-history-wrap">
      <div className="payment-summary-box">
        <div className="payment-summary-metric">
          <span>Total fee</span>
          <b>{money(tx.totalFee)}</b>
        </div>
        <div className="payment-summary-metric">
          <span>Total paid</span>
          <b style={{color:'var(--mint-text)'}}>{money(tx.paidAmount)}</b>
        </div>
        <div className="payment-summary-metric">
          <span>Remaining balance</span>
          <b style={{color:Number(tx.balance||0)>0?'var(--danger-text)':'inherit'}}>
            {money(tx.balance)}
          </b>
        </div>
      </div>

      {err&&<div className="error" style={{marginTop:14}}>{err}</div>}

      {payments.length===0?(
        <div className="card" style={{padding:'28px',textAlign:'center',marginTop:16}}>
          <p style={{margin:0,color:'var(--muted)',fontSize:'14px'}}>
            No payment transactions recorded for this treatment.
          </p>
        </div>
      ):(
        <div className="table-wrap" style={{marginTop:16}}>
          <table className="payment-history-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Ticket</th>
                <th>Note / Method</th>
                <th>Recorded at</th>
                <th style={{textAlign:'right'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p,idx)=>{
                const key=p._id||('idx:'+idx);
                const editing=editKey===key;
                const rowBusy=busy.endsWith(':'+idx);

                return (
                  <tr key={key}>
                    <td>{idx+1}</td>
                    <td>
                      {editing?(
                        <input
                          type="date"
                          required
                          value={form.date}
                          onChange={e=>setForm(f=>({...f,date:e.target.value}))}
                          style={{maxWidth:150}}
                        />
                      ):(
                        <span>
                          <b>{p.ethDate||p.date}</b>
                          {p.ethDate&&p.date&&<small style={{display:'block',color:'var(--muted)',fontSize:'11px'}}>{p.date}</small>}
                        </span>
                      )}
                    </td>
                    <td>
                      {editing?(
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={form.amount}
                          onChange={e=>setForm(f=>({...f,amount:e.target.value}))}
                          style={{maxWidth:110}}
                          autoFocus
                        />
                      ):(
                        <b style={{color:'var(--mint-text)'}}>{money(p.amount)}</b>
                      )}
                    </td>
                    <td>
                      {editing?(
                        <input
                          placeholder="Ticket"
                          value={form.ticketNo}
                          onChange={e=>setForm(f=>({...f,ticketNo:e.target.value}))}
                          style={{maxWidth:110}}
                        />
                      ):(
                        p.ticketNo||treatment.ticketNo||'None'
                      )}
                    </td>
                    <td>
                      {editing?(
                        <input
                          placeholder="Note / method"
                          value={form.note}
                          onChange={e=>setForm(f=>({...f,note:e.target.value}))}
                        />
                      ):(
                        p.note||'None'
                      )}
                    </td>
                    <td>
                      <small style={{color:'var(--muted)'}}>
                        {p.receivedAt?new Date(p.receivedAt).toLocaleString():'Unknown'}
                      </small>
                    </td>
                    <td style={{textAlign:'right'}}>
                      <div style={{display:'inline-flex',gap:6,alignItems:'center'}}>
                        {editing?(
                          <>
                            <button
                              type="button"
                              className="primary small"
                              disabled={rowBusy}
                              onClick={()=>saveEdit(p,idx)}
                              title="Save payment"
                            >
                              <Check size={13}/>
                              {rowBusy?'Saving…':'Save'}
                            </button>
                            <button
                              type="button"
                              className="ghost small"
                              disabled={rowBusy}
                              onClick={cancelEdit}
                              title="Cancel"
                            >
                              <X size={13}/>
                            </button>
                          </>
                        ):(
                          <>
                            <button
                              type="button"
                              className="icon"
                              disabled={!!busy}
                              onClick={()=>startEdit(p,idx)}
                              title="Edit payment"
                            >
                              <Edit3 size={15}/>
                            </button>
                            <button
                              type="button"
                              className={'icon danger'+(busy==='del:'+idx?' is-loading':'')}
                              disabled={!!busy}
                              onClick={()=>removePayment(p,idx)}
                              title="Delete payment"
                            >
                              <Trash2 size={15}/>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <div style={{display:'flex',justifyContent:'flex-end',marginTop:22}}>
        <button type="button" className="ghost" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  </Modal>;
}

function OutstandingBalances(){
  const[rows,setRows]=useState([]);
  const[q,setQ]=useState('');
  const[from,setFrom]=useState('');
  const[to,setTo]=useState('');
  const[busy,setBusy]=useState(false);
  const[payTarget,setPayTarget]=useState(null);
  const[historyTarget,setHistoryTarget]=useState(null);
  const toast=useToast();
  const loc=useLocation();
  const nav=useNavigate();
  const payFromState=useRef(loc.state?.pay||null);
  useEffect(()=>{
    const id=payFromState.current;
    if(!id||!rows.length)return;
    payFromState.current=null;
    nav('.',{replace:true,state:null});
    const patient=rows.find(r=>r._id===id);
    const treatment=patient?.treatments?.find(t=>Number(t.balance||0)>0);
    if(patient&&treatment)setPayTarget({patient,treatment});
  },[rows]);

  const load=()=>{
    setBusy(true);
    api.get(`/patients/balances?q=${encodeURIComponent(q)}&from=${from}&to=${to}`)
      .then(setRows)
      .finally(()=>setBusy(false));
  };

  useEffect(()=>{
    load();
  },[]);

  const clearFilters=()=>{
    setQ('');
    setFrom('');
    setTo('');
    setBusy(true);
    api.get('/patients/balances?q=&from=&to=')
      .then(setRows)
      .finally(()=>setBusy(false));
  };

  const totalBalance=rows.reduce((acc,r)=>acc+Number(r.balance||0),0);
  const totalTreatmentsWithBal=rows.reduce((acc,r)=>{
    return acc+(r.treatments?.filter(t=>Number(t.balance||0)>0).length||0);
  },0);
  const totalFees=rows.reduce((acc,r)=>acc+Number(r.totalFee||0),0);
  const totalPaid=rows.reduce((acc,r)=>acc+Number(r.paidAmount||0),0);

  return <>
    <PageHead
      title="Outstanding balances"
      subtitle="Track unpaid treatment balances, receive later payments, and review transaction history."
      action={
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <Link className="ghost" to="/patients">
            <Users size={16}/>
            All patients
          </Link>
          <Link className="primary" to="/patients/new">
            <Plus size={16}/>
            New patient
          </Link>
        </div>
      }
    />

    <section className="balances-workspace">
      <div className="balances-stats-grid">
        <div className="stat-card">
          <span>Total outstanding balance</span>
          <strong style={{color:totalBalance>0?'var(--danger-text)':'inherit'}}>
            {money(totalBalance)}
          </strong>
          <small>Awaiting settlement</small>
        </div>
        <div className="stat-card">
          <span>Patients with balance</span>
          <strong>{rows.length}</strong>
          <small>Active patient accounts</small>
        </div>
        <div className="stat-card">
          <span>Treatments pending</span>
          <strong>{totalTreatmentsWithBal}</strong>
          <small>Individual treatments</small>
        </div>
        <div className="stat-card">
          <span>Total collected so far</span>
          <strong style={{color:'var(--mint-text)'}}>{money(totalPaid)}</strong>
          <small>From {money(totalFees)} recorded</small>
        </div>
      </div>

      <div className="patients-toolbar">
        <div className="patients-search">
          <Search size={18}/>
          <input
            placeholder="Search patient, card, ticket or procedure"
            value={q}
            onChange={e=>setQ(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&load()}
          />
        </div>

        <div className="patients-date">
          <label>From</label>
          <input type="date" value={from} onChange={e=>setFrom(e.target.value)}/>
        </div>

        <div className="patients-date">
          <label>To</label>
          <input type="date" value={to} onChange={e=>setTo(e.target.value)}/>
        </div>

        <Btn className="patients-filter-button" loading={busy} loadingText="Searching…" onClick={load}>
          <Search size={16}/>
          Search
        </Btn>

        <Btn className="patients-clear-button" onClick={clearFilters}>
          Clear
        </Btn>
      </div>

      <div className="balances-list">
        {rows.length===0?(
          <div className="card" style={{padding:'48px 24px',textAlign:'center'}}>
            <CheckCircle2 size={40} style={{color:'var(--mint)',margin:'0 auto 14px'}}/>
            <h3 style={{margin:'0 0 6px',fontFamily:'var(--font-display)',fontSize:'18px'}}>
              All accounts settled
            </h3>
            <p style={{margin:0,color:'var(--muted)',fontSize:'14px'}}>
              There are no outstanding treatment balances matching your current filters.
            </p>
          </div>
        ):(
          rows.map(patient=>(
            <div key={patient._id} className="balance-patient-card">
              <div className="balance-patient-header">
                <div>
                  <div style={{display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
                    <h3 className="balance-patient-name">{patient.patientName}</h3>
                    <span className="pill warn">
                      Total balance: {money(patient.balance)}
                    </span>
                  </div>
                  <div className="balance-patient-meta">
                    <span>Date: {patient.ethDate||patient.gregDate}</span>
                    {patient.cardNumber&&<span>Card: #{patient.cardNumber}</span>}
                    {patient.ticketNo&&<span>Ticket: #{patient.ticketNo}</span>}
                  </div>
                </div>
                <Link to={`/patients/edit/${patient._id}`} className="ghost small">
                  <Edit3 size={14}/>
                  Edit patient
                </Link>
              </div>

              <div className="balance-treatments-table-wrap">
                <table className="balance-treatments-table">
                  <thead>
                    <tr>
                      <th>Treatment</th>
                      <th>Price (Fee)</th>
                      <th>Paid today / so far</th>
                      <th>Outstanding balance</th>
                      <th>Status</th>
                      <th style={{textAlign:'right'}}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patient.treatments?.map((t,idx)=>{
                      const hasBal=Number(t.balance||0)>0;
                      return (
                        <tr key={t._id||idx} className={hasBal?'row-pending-balance':'row-settled'}>
                          <td>
                            <b>{t.procedure}</b>
                          </td>
                          <td>{money(t.totalFee)}</td>
                          <td>{money(t.paidAmount)}</td>
                          <td>
                            <b style={{color:hasBal?'var(--danger-text)':'var(--mint-text)'}}>
                              {money(t.balance)}
                            </b>
                          </td>
                          <td>
                            {hasBal?(
                              <span className="pill warn small">
                                {Number(t.paidAmount||0)>0?'Partial':'Unpaid'}
                              </span>
                            ):(
                              <span className="pill success small">Settled</span>
                            )}
                          </td>
                          <td style={{textAlign:'right'}}>
                            <div style={{display:'inline-flex',gap:8,alignItems:'center'}}>
                              {hasBal&&(
                                <Btn
                                  className="primary small"
                                  onClick={()=>setPayTarget({patient,treatment:t})}
                                >
                                  <ReceiptText size={14}/>
                                  Receive payment
                                </Btn>
                              )}
                              <button
                                type="button"
                                className="ghost small"
                                onClick={()=>setHistoryTarget({patient,treatment:t})}
                                title="View payment history"
                              >
                                <Clock size={14}/>
                                History ({t.payments?.length||0})
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>
    </section>

    {payTarget&&(
      <ReceivePaymentModal
        patient={payTarget.patient}
        treatment={payTarget.treatment}
        onClose={()=>setPayTarget(null)}
        onSuccess={()=>{
          setPayTarget(null);
          toast(`Payment recorded for ${payTarget.patient.patientName}`,'success');
          load();
        }}
      />
    )}

    {historyTarget&&(
      <PaymentHistoryModal
        patient={historyTarget.patient}
        treatment={historyTarget.treatment}
        onClose={()=>setHistoryTarget(null)}
        onChanged={updated=>{
          if(updated){
            const t=(updated.treatments||[]).find(x=>String(x._id)===String(historyTarget.treatment._id));
            if(t)setHistoryTarget({patient:updated,treatment:t});
          }
          load();
        }}
      />
    )}
  </>;
}
function Monthly(){
  const[d,setD]=useState();
  const[err,setErr]=useState('');
  const[busy,setBusy]=useState('');

  const load=()=>{
    setErr('');

    api.get('/dashboard/monthly')
      .then(setD)
      .catch(e=>setErr(e.message||'Unable to load monthly report.'));
  };

  useEffect(()=>{
    load();
  },[]);

  if(err)return <div className="error">{err}</div>;
  if(!d)return <Loading/>;

  const close=async m=>{
    if(confirm(`Mark ${m._id.month} ${m._id.year} as paid and closed?`)){
      setBusy('close:'+m._id.month+m._id.year);
      try{
        await api.post('/dashboard/monthly/close',{
          month:m._id.month,
          year:m._id.year
        });
        load();
      }catch(e){
        alert(e.message);
      }finally{
        setBusy('');
      }
    }
  };

  return <>
    <PageHead
      title="Monthly earnings"
      subtitle="Ethiopian-month percentage earnings and salary payment history."
    />

    <Reveal>
      <section className="monthly-chart-card">
        <div className="monthly-chart-head">
          <div>
            <span className="dashboard-kicker">Trend</span>
            <h2>Earnings trend</h2>
          </div>
          <span className="pill"><TrendingUp size={13}/> Based on recorded visits</span>
        </div>

        <div style={{height:270}}>
          <Suspense fallback={null}>
            <EarningsChart
              data={[...(d.months||[])].reverse().map(m=>({
                name:`${m._id.month.slice(0,3)} ${String(m._id.year).slice(-2)}`,
                earnings:Math.round(Number(m.payable||0))
              }))}
            />
          </Suspense>
        </div>
      </section>
    </Reveal>

    <section className="monthly-report-card">

      <div className="monthly-report-header">
        <div>
          <span className="monthly-report-label">Financial history</span>
          <h2>Monthly report</h2>
          <p>Track clinic income, your percentage, and monthly payment status.</p>
        </div>

        <div style={{display:'flex',gap:'10px',flexWrap:'wrap',justifyContent:'flex-end'}}>

          <Btn
            className="ghost monthly-telegram-button"
            loading={busy==='header'}
            loadingText="Sending…"
            onClick={async()=>{
              setBusy('header');
              try{
                await api.post('/telegram/monthly',{});
                alert('Monthly report sent');
              }catch(e){
                alert(e.message);
              }finally{
                setBusy('');
              }
            }}
          >
            <Send size={16}/>
            Send Telegram
          </Btn>
        </div>
      </div>

      <div className="monthly-table-wrap">
        <table className="monthly-table">

          <thead>
            <tr>
              <th scope="col">Ethiopian month</th>
              <th scope="col">Patients</th>
              <th scope="col">Income</th>
              <th scope="col">Doctor %</th>
              <th scope="col">Doctor earnings</th>
              <th scope="col">Status / action</th>
            </tr>
          </thead>

          <tbody>
            {d.months.map(m=>(
              <tr
                key={m._id.month+m._id.year}
                className={m.isCurrent?'monthly-current-row':''}
              >

                <td>
                  <div className="monthly-month-cell">
                    <div className="monthly-month-icon">
                      <CalendarDays size={17}/>
                    </div>

                    <div>
                      <b>{m._id.month} {m._id.year}</b>

                      {m.isCurrent ? (
                        <small className="monthly-current-text">
                          
                          Current month
                        </small>
                      ) : (
                        <small>
                          Completed month
                        </small>
                      )}
                    </div>
                  </div>
                </td>

                <td>
                  <span className="monthly-number">
                    {m.count}
                  </span>
                </td>

                <td>
                  <span className="monthly-money">
                    {money(m.income)}
                  </span>
                </td>

                <td>
                  <span className="monthly-percent">
                    {m.pct.toFixed(2)}%
                  </span>
                </td>

                <td>
                  <b className="monthly-earnings">
                    {money(m.payable)}
                  </b>

                  {m.pagumeCarry > 0 && (
                    <small
                      style={{
                        display:'block',
                        marginTop:'4px',
                        fontSize:'11px',
                        lineHeight:'1.3',
                        opacity:0.75
                      }}
                    >
                      Includes Pagume {m._id.year - 1} carryover: {money(m.pagumeCarry)} ETB
                    </small>
                  )}
                </td>

                <td>
  <div className="monthly-action-cell">

    <div style={{display:'flex',gap:'8px',flexWrap:'wrap',alignItems:'center'}}>

      {m.canClose && !m.closed ? (
        <Btn
          className="primary small monthly-close-button"
          loading={busy==='close:'+m._id.month+m._id.year}
          loadingText="Closing…"
          onClick={()=>close(m)}
        >
          <CheckCircle2 size={15}/>
          Paid & Close Month
        </Btn>
      ) : m.closed ? (
        <span className="pill success monthly-status-pill">
          <CheckCircle2 size={14}/>
          Paid & Closed
        </span>
      ) : (
        <span className="pill monthly-status-pill">
          {m.isCurrent ? 'Current month' : 'Completed month'}
        </span>
      )}

      <button
  className="ghost small"
  onClick={()=>{
    const apiBase = import.meta.env.VITE_API_URL || '/api';

    window.open(
      `${apiBase}/reports/monthly.html?month=${encodeURIComponent(m._id.month)}&year=${encodeURIComponent(m._id.year)}`,
      '_blank',
      'noopener,noreferrer'
    );
  }}
>
  <FileText size={14}/>
  HTML Report
</button>

<Btn
  className="ghost small"
  loading={busy==='tg:'+m._id.month+m._id.year}
  loadingText="Sending…"
  onClick={async()=>{
    setBusy('tg:'+m._id.month+m._id.year);
    try{
      await api.post('/telegram/monthly-period',{
        month:m._id.month,
        year:m._id.year
      });
      alert('Monthly report sent');
    }catch(e){
      alert(e.message);
    }finally{
      setBusy('');
    }
  }}
>
  <Send size={14}/>
  Send Telegram
</Btn>

    </div>

  </div>
</td>

              </tr>
            ))}
          </tbody>

        </table>
      </div>

    </section>
  </>
}
function Doctors(){
  const[rows,setRows]=useState([]);
  const[show,setShow]=useState(false);
  const[f,setF]=useState({name:'',username:'',password:'',email:'',role:'doctor',baseSalary:45000});
  const[busy,setBusy]=useState(false);
  const[rowBusy,setRowBusy]=useState('');
  const[loaded,setLoaded]=useState(false);
  const toast=useToast();
  const load=()=>api.get('/doctors').then(r=>{setRows(r);setLoaded(true)});

  useEffect(()=>{load()},[]);

  const add=async e=>{
    e.preventDefault();
    setBusy(true);
    try{
      await api.post('/doctors',f);
      setShow(false);
      setF({name:'',username:'',password:'',email:'',role:'doctor',baseSalary:45000});
      load();
      toast('Doctor account created');
    }catch(x){
      toast(x.message,'error');
    }finally{
      setBusy(false);
    }
  };

  const remove=async d=>{
    const p=prompt(`Enter ${d.name}'s password to delete this account:`);
    if(p){
      setRowBusy('del:'+d._id);
      try{
        await api.del('/doctors/'+d._id,{password:p});
        load();
        toast('Doctor removed');
      }catch(e){
        toast(e.message,'error');
      }finally{
        setRowBusy('');
      }
    }
  };

  const sw=async d=>{
    const p=prompt(`Enter ${d.name}'s password to switch to this account:`);
    if(p){
      setRowBusy('sw:'+d._id);
      try{
        await api.post('/doctors/'+d._id+'/switch',{password:p});
        toast('Switched account. Reload to continue.');
      }catch(e){
        toast(e.message,'error');
      }finally{
        setRowBusy('');
      }
    }
  };

  return <div className="doctors-page settings-page">
    <PageHead
      title="Doctors"
      subtitle="Manage accounts, roles and secure account switching."
      action={<button className="primary" onClick={()=>setShow(true)}><Plus size={18}/>Add doctor</button>}
    />

    <div className="doctor-grid">
      {rows.map(d=>
        <Reveal key={d._id}>
          <div className="doctor-card">
            <div className="doctor-card-head">
              <div className="avatar">{d.name?.[0]}</div>
              <div className="doctor-card-id">
                <b>{d.name}</b>
                <span>@{d.username}</span>
              </div>
              <span className="pill">{d.role}</span>
            </div>

            <div className="doctor-card-body">
              <div className="summary-rows">
                <div className="summary-row">
                  <span>Email</span>
                  <b>{d.email||'Not set'}</b>
                </div>
                <div className="summary-row">
                  <span>Base salary</span>
                  <b>{money(d.baseSalary)}</b>
                </div>
              </div>
            </div>

            <div className="doctor-card-actions">
              <Btn className="ghost small" loading={rowBusy==='sw:'+d._id} loadingText="Switching…" onClick={()=>sw(d)}>
                <RefreshCw size={14}/>
                Switch
              </Btn>
              <button
                className="icon danger"
                disabled={rowBusy==='del:'+d._id}
                onClick={()=>remove(d)}
                aria-label={`Delete ${d.name}`}
              >
                {rowBusy==='del:'+d._id?<Spinner/>:<Trash2 size={16}/>}
              </button>
            </div>
          </div>
        </Reveal>
      )}
    </div>

    {loaded&&rows.length===0&&(
      <div className="card empty-state">
        <div className="empty-illustration"><UserRoundCog size={26}/></div>
        <b>No doctor accounts</b>
        <p>Add your first doctor to start managing the team.</p>
      </div>
    )}

    <Modal open={show} onClose={()=>setShow(false)} title="Add doctor" subtitle="Create a new clinic account.">
      <form className="form" onSubmit={add}>
        <div className="form-grid">
          {[['name','Name'],['username','Username'],['password','Password'],['email','Email'],['baseSalary','Base salary']].map(([k,l])=>
            <label key={k}>{l}<input type={k==='password'?'password':'text'} required={['name','username','password'].includes(k)} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/></label>
          )}
          <label>
            Role
            <select value={f.role} onChange={e=>setF({...f,role:e.target.value})}>
              <option>doctor</option>
              <option>admin</option>
            </select>
          </label>
        </div>
        <div className="patient-form-actions">
          <button type="button" className="ghost" onClick={()=>setShow(false)}>Cancel</button>
          <Btn className="primary" loading={busy} loadingText="Creating…">Create doctor</Btn>
        </div>
      </form>
    </Modal>
  </div>
}
function Backup(){
  const [status,setStatus]=useState(null);
  const [loading,setLoading]=useState(true);
  const [testing,setTesting]=useState(false);
  const [downloading,setDownloading]=useState(false);
  const [uploading,setUploading]=useState(false);
  const [disconnecting,setDisconnecting]=useState(false);
  const [importing,setImporting]=useState(false);
  const [restoring,setRestoring]=useState(false);

  const loadStatus=async()=>{
    try{
      setLoading(true);
      setStatus(await api.get('/admin/backup/status'));
    }catch(e){
      alert(e.message);
    }finally{
      setLoading(false);
    }
  };

  useEffect(()=>{
    loadStatus();
  },[]);

  const download=async()=>{
    setDownloading(true);
    try{
      const b=await api.download('/admin/backup');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(b);
      a.download='hakim-backup.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
    }catch(e){
      alert(e.message);
    }finally{
      setDownloading(false);
    }
  };

  const restore=e=>{
    const file=e.target.files?.[0];
    if(!file)return;

    if(!window.confirm('Restore this database backup? The current database will be replaced.')){
      e.target.value='';
      return;
    }

    setRestoring(true);
    const r=new FileReader();

    r.onload=async()=>{
      try{
        await api.post('/admin/restore',JSON.parse(r.result));
        alert('Database restored successfully.');
        location.reload();
      }catch(x){
        alert(x.message);
      }finally{
        e.target.value='';
        setRestoring(false);
      }
    };

    r.readAsText(file);
  };

  const importCsv=async e=>{
    const file=e.target.files?.[0];
    if(!file)return;
    setImporting(true);
    try{
      const form=new FormData();
      form.append('file',file);
      const result=await api.post('/export/patients.csv',form);
      alert('CSV import completed. '+(result.imported||0)+' patient record(s) imported.');
    }catch(err){
      alert(err.message);
    }finally{
      e.target.value='';
      setImporting(false);
    }
  };

  const uploadGoogleDrive=async()=>{
    try{
      setUploading(true);
      const result=await api.post('/admin/google-drive/upload',{});
      if(result.ok){
        alert('Backup uploaded successfully to Google Drive.');
      }else{
        alert(result.reason||'Google Drive upload failed.');
      }
      await loadStatus();
    }catch(e){
      alert(e.message);
    }finally{
      setUploading(false);
    }
  };

  const testBackup=async()=>{
    try{
      setTesting(true);
      const result=await api.post('/admin/backup/test',{});

      const googleDriveOk = !!result.googleDrive?.uploaded;
      const telegramOk = Array.isArray(result.telegram)
        && result.telegram.some(x => x.sent);

      if(googleDriveOk && telegramOk){
        alert('Backup completed successfully. Google Drive and Telegram backups were sent.');
      }else if(telegramOk){
        alert(
          'Backup completed. Telegram backup was sent successfully. ' +
          `Google Drive: ${result.googleDrive?.reason || 'not uploaded'}.`
        );
      }else if(googleDriveOk){
        alert(
          'Backup completed. Google Drive backup was uploaded successfully. ' +
          'Telegram backup was not sent.'
        );
      }else{
        alert(
          result.googleDrive?.reason ||
          'Backup was not completed.'
        );
      }

      await loadStatus();
    }catch(e){
      alert(e.message);
    }finally{
      setTesting(false);
    }
  };
  const connectGoogleDrive=()=>{
    window.location.href=(import.meta.env.VITE_API_URL||'/api')+'/admin/google-drive/start';
  };

  const disconnectGoogleDrive=async()=>{
    if(!window.confirm('Disconnect Google Drive from Hakim?'))return;

    setDisconnecting(true);
    try{
      await api.post('/admin/google-drive/disconnect',{});
      alert('Google Drive disconnected.');
      await loadStatus();
    }catch(e){
      alert(e.message);
    }finally{
      setDisconnecting(false);
    }
  };
  const statusReady=!loading && status?.backupDirReady;
  const googleConfigured=!loading && status?.googleDriveConfigured;

  return <>
    <PageHead
      title="Backup Center"
      subtitle="Protect your clinic data with local backups, cloud backups, and safe database recovery."
    />

    <section className="status-hero">
      <div className="status-hero-icon"><Database size={24}/></div>
      <div>
        <b>{loading?'Checking backup…':statusReady?'Backup system ready':'Backup not ready'}</b>
        <span>{loading?'Contacting the server…':statusReady?'Database and backup location verified':'Check your server configuration'}</span>
      </div>
      <div className="status-hero-meta">
        <div><small>Automatic backup</small><b>Daily on schedule</b></div>
        <div><small>Last automatic backup</small>
          <b style={status?.lastAutomaticBackup&&!status.lastAutomaticBackup.ok?{color:'var(--danger)'}:undefined}>
            {loading?'…':status?.lastAutomaticBackup
              ?(status.lastAutomaticBackup.ok?'Successful on '+status.lastAutomaticBackup.ethDate:'Failed on '+status.lastAutomaticBackup.ethDate)
              :'No automatic run yet'}
          </b>
        </div>
        <div><small>Google Drive</small><b>{loading?'…':googleConfigured?'Connected':'Not connected'}</b></div>
        <div><small>Database</small><b>MongoDB</b></div>
      </div>
    </section>

    <div className="grid-2">

      <section className="card">
        <div className="section-head">
          <div>
            <h2>Patient data</h2>
            <p>Export patient records to CSV or import records from a CSV file.</p>
          </div>
        </div>
        <div className="form-actions">
          <a className="ghost" href="/api/export/patients.csv">
            <Download size={16}/> Export Patient CSV
          </a>
          <label className={'ghost'+(importing?' is-loading':'')} style={{cursor:'pointer'}}>
            {importing?<><Spinner/>Importing…</>:<><Upload size={16}/>CSV import</>}
            <input type="file" accept=".csv,text/csv" onChange={importCsv} style={{display:'none'}}/>
          </label>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <div>
            <h2>Local backup</h2>
            <p>Save a complete copy of your clinic database to this computer.</p>
          </div>
        </div>
        <div className="form-actions">
          <Btn className="primary" loading={downloading} loadingText="Downloading…" onClick={download}>
            <Download size={16}/>Download Backup
          </Btn>
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <div>
            <h2>Google Drive</h2>
            <p>Save a backup copy to Google Drive cloud storage.</p>
          </div>
        </div>
        <div className="form-actions">
          {!loading && googleConfigured ? (
            <div className="row-actions">
              <Btn className="primary" loading={uploading} loadingText="Uploading…" onClick={uploadGoogleDrive}>
                <Upload size={16}/>
                Upload Backup
              </Btn>

              <Btn className="ghost" loading={disconnecting} loadingText="Disconnecting…" onClick={disconnectGoogleDrive}>
                Disconnect
              </Btn>
            </div>
          ) : (
            <button className="primary" onClick={connectGoogleDrive} disabled={loading}>
              <Upload size={16}/>
              Connect Google Drive
            </button>
          )}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <div>
            <h2>Disaster recovery</h2>
            <p>Restore your clinic data from a backup file.</p>
          </div>
        </div>
        <div className="form-actions">
          <label className={'primary'+(restoring?' is-loading':'')}>
            {restoring?<><Spinner/>Restoring…</>:<><Upload size={16}/>Choose Backup</>}
            <input hidden type="file" accept="application/json,.json" onChange={restore}/>
          </label>
        </div>
        <p className="note">Restoring replaces the current database. A safety copy is created first.</p>
      </section>

    </div>

    <section className="card">
      <div className="section-head">
        <div>
          <h2>Automatic backup</h2>
          <p>The server schedules a backup automatically every day. You can also run a backup manually below.</p>
        </div>

        <Btn className="ghost" loading={loading} loadingText="Refreshing…" onClick={loadStatus}>
          <RefreshCw size={15}/>Refresh
        </Btn>
      </div>

      <div className="grid-2 card-elevated" style={{marginTop:'16px'}}>
        <div style={{padding:'17px'}}>
          <span style={{display:'block',fontSize:'12px',color:'var(--muted)',marginBottom:'6px'}}>
            Backup location
          </span>
          <b style={{display:'block',fontSize:'14px',lineHeight:'1.45',wordBreak:'break-all'}}>
            {status?.backupDir||'Checking...'}
          </b>
        </div>

        <div style={{padding:'17px'}}>
          <span style={{display:'block',fontSize:'12px',color:'var(--muted)',marginBottom:'6px'}}>
            Schedule
          </span>
          <b style={{display:'block',fontSize:'14px'}}>
            Daily, set in Notifications
          </b>
        </div>
      </div>

      <div className="form-actions">
        <Btn className="primary" loading={testing} loadingText="Running backup…" onClick={testBackup}>
          <RefreshCw size={16}/>
          Run Backup Now
        </Btn>
      </div>

      <div style={{marginTop:'14px',fontSize:'13px',lineHeight:'1.5',color:'var(--muted)'}}>
        {statusReady
          ? 'Backup location is ready.'
          : loading
            ? 'Checking backup location...'
            : 'Backup location is not ready.'}
      </div>
    </section>

  </>
}
function NotificationsPage(){
 const[tg,setTg]=useState({botToken:'',chatId:'',enabled:false}),
 [f,setF]=useState({telegram_daily_report_time:'19:00',telegram_monthly_report_time:'19:00',telegram_backup_time:'19:00'}),
 [saved,setSaved]=useState(false),
[busy,setBusy]=useState(false),
  [savingTg,setSavingTg]=useState(false),
  [tab,setTab]=useState('telegram'),
  [lastMonthly,setLastMonthly]=useState(null);

 useEffect(()=>{
   Promise.all([
     api.get('/settings'),
     api.get('/auth/me')
   ]).then(([settings,me])=>{
     try{
       setLastMonthly(settings.last_monthly_report?JSON.parse(settings.last_monthly_report):null);
     }catch{}
setF({
       telegram_daily_report_time:settings.telegram_daily_report_time||'19:00',
       telegram_monthly_report_time:settings.telegram_monthly_report_time||'19:00',
       telegram_backup_time:settings.telegram_backup_time||'19:00'
     });
     setTg({
       botToken:me.doctor.telegram?.botToken||'',
       chatId:me.doctor.telegram?.chatId||'',
       enabled:!!me.doctor.telegram?.enabled
     });
   });
 },[]);

 const saveTelegram=async()=>{
   setSavingTg(true);
   try{
     const me=await api.get('/auth/me');
     await api.post('/doctors/'+me.doctor._id+'/telegram',tg);
     await api.put('/settings',{
       telegram_daily_report_time:f.telegram_daily_report_time,
       telegram_monthly_report_time:f.telegram_monthly_report_time,
       telegram_backup_time:f.telegram_backup_time
     });
     setSaved(true);
     setTimeout(()=>setSaved(false),1800);
   }catch(e){
     alert(e.message);
   }finally{
     setSavingTg(false);
   }
 };

 const test=async()=>{
   try{
     setBusy(true);
     const out=await api.post('/admin/telegram/test',{});
     alert(out.sent?'Telegram test sent.':(out.reason||'Telegram message was not sent.'));
   }catch(e){
     alert(e.message);
   }finally{
     setBusy(false);
   }
 };

 const sendDaily=async()=>{
   try{
     setBusy(true);
     const out=await api.post('/telegram/daily',{});
     alert(out.sent?'Daily report sent.':(out.reason||'Daily report was not sent.'));
   }catch(e){
     alert(e.message);
   }finally{
     setBusy(false);
   }
 };

  return <div className="alerts-page settings-page">
    <PageHead title="Notifications" subtitle="Telegram connection and scheduled clinic reports."/>

   <div className="tabs" role="tablist" aria-label="Notification sections">
     {[['telegram','Telegram'],['schedule','Schedules & reports']].map(([k,l])=>
       <button
         key={k}
         type="button"
         role="tab"
         aria-selected={tab===k}
         className={tab===k?'active':''}
         onClick={()=>setTab(k)}
       >
         {l}
       </button>
     )}
   </div>

   {tab==='telegram'&&(
     <div className="tab-panel">
       <section className="card form">
         <h2><Send size={19}/>Telegram</h2>
         <p>Configure the Telegram bot used for clinic notifications. Tokens remain server-side.</p>

         <div className="form-grid">
           <label>Bot token
             <input
               type="password"
               value={tg.botToken}
               onChange={e=>setTg({...tg,botToken:e.target.value})}
             />
           </label>

           <label>Chat ID
             <input
               value={tg.chatId}
               onChange={e=>setTg({...tg,chatId:e.target.value})}
             />
           </label>
         </div>

         <div className="toggle-row">
           <div>
             <b>Enable Telegram reporting</b>
             <span>Turn on automated clinic notifications</span>
           </div>
           <Switch checked={!!tg.enabled} onChange={v=>setTg({...tg,enabled:v})} label="Enable Telegram reporting"/>
         </div>

         <div className="form-actions">
           <Btn className="primary" loading={savingTg} loadingText="Saving…" onClick={saveTelegram}>
             Save notification settings
           </Btn>
           {saved&&<span className="pill success">Saved</span>}
         </div>
       </section>
     </div>
   )}

   {tab==='schedule'&&(
     <div className="tab-panel">
       <section className="card form">
         <h2><Clock size={19}/>Report schedule</h2>

<div className="form-grid">
            <label>Daily report time
              <input
                type="time"
                value={f.telegram_daily_report_time}
                onChange={e=>setF({...f,telegram_daily_report_time:e.target.value})}
              />
            </label>

            <label>Monthly report time
              <input
                type="time"
                value={f.telegram_monthly_report_time}
                onChange={e=>setF({...f,telegram_monthly_report_time:e.target.value})}
              />
            </label>

            <label>Automatic backup time
              <input
                type="time"
                value={f.telegram_backup_time}
                onChange={e=>setF({...f,telegram_backup_time:e.target.value})}
              />
            </label>
          </div>

          <p className="note">Reports and the automatic backup are sent by the server at these times (Africa/Addis_Ababa). The monthly report goes out on the last day of each Ethiopian month.</p>

          <div className="toggle-row">
            <div>
              <b>Last monthly report run</b>
              <span>
                {!lastMonthly&&'No run recorded yet. Deploy the latest server code so reports record their outcome here.'}
                {lastMonthly&&lastMonthly.skipped&&('Skipped on '+lastMonthly.ethDate+'. It is not the end of an Ethiopian month.'+
                  (lastMonthly.reason?' ('+lastMonthly.reason+')':''))}
                {lastMonthly&&!lastMonthly.skipped&&(
                  (lastMonthly.telegram||[]).length
                   ? ('Ran on '+lastMonthly.ethDate+'. '+(lastMonthly.telegram||[]).map(t=>t.doctor+': '+(t.sent?'sent':(t.reason||'failed'))).join(', '))
                   : 'Ran on '+lastMonthly.ethDate+'. No doctors have Telegram enabled.'
                )}
              </span>
            </div>
          </div>

          <div className="form-actions">
           <Btn className="primary" loading={savingTg} loadingText="Saving…" onClick={saveTelegram}>
             Save notification settings
           </Btn>
           {saved&&<span className="pill success">Saved</span>}
         </div>
       </section>

       <section className="card form">
         <h2><Send size={19}/>Manual reports</h2>
         <p>Send a report immediately without waiting for the scheduled time.</p>

         <div className="form-actions">
           <Btn className="ghost" loading={busy} loadingText="Sending…" onClick={test}>
             <Send size={16}/>Send Telegram test
           </Btn>

           <Btn className="ghost" loading={busy} loadingText="Sending…" onClick={sendDaily}>
             <FileText size={16}/>Send today's daily report
           </Btn>
         </div>
       </section>
      </div>
    )}
  </div>;
}

function SettingsPage(){
 const[doctor,setDoctor]=useState(null),
 [f,setF]=useState({}),
 [profile,setProfile]=useState({name:'',birthYear:'',email:''}),
 [username,setUsername]=useState(''),
 [password,setPassword]=useState(''),
 [saved,setSaved]=useState(false),
 [loginSaved,setLoginSaved]=useState(false),
 [savingProfile,setSavingProfile]=useState(false),
 [savingLogin,setSavingLogin]=useState(false),
 [savingSettings,setSavingSettings]=useState(false),
 [tab,setTab]=useState('profile');

 useEffect(()=>{
   Promise.all([
     api.get('/settings'),
     api.get('/auth/me')
   ]).then(([settings,me])=>{
     setF(settings);
     setDoctor(me.doctor);
     setProfile({
       name:me.doctor.name||'',
       birthYear:me.doctor.birthYear||'',
       email:me.doctor.email||''
     });
     setUsername(me.doctor.username||'');
   });
 },[]);

 const saveProfile=async()=>{
   setSavingProfile(true);
   try{
     const out=await api.put('/doctors/'+doctor._id,{
       name:profile.name,
       birthYear:profile.birthYear,
       email:profile.email,
       username:doctor.username
     });
     setDoctor(out);
     setProfile({
       name:out.name||'',
       birthYear:out.birthYear||'',
       email:out.email||''
     });
     setUsername(out.username||'');
     setSaved(true);
     setTimeout(()=>setSaved(false),1800);
   }catch(e){
     alert(e.message);
   }finally{
     setSavingProfile(false);
   }
 };

 const saveLogin=async()=>{
   setSavingLogin(true);
   try{
     const out=await api.put('/doctors/'+doctor._id,{
       name:doctor.name,
       birthYear:doctor.birthYear,
       email:doctor.email,
       username,
       password:password||undefined
     });
     setDoctor(out);
     setUsername(out.username||'');
     setPassword('');
     setLoginSaved(true);
     setTimeout(()=>setLoginSaved(false),1800);
   }catch(e){
     alert(e.message);
   }finally{
     setSavingLogin(false);
   }
 };

 const save=async()=>{
   setSavingSettings(true);
   try{
     await api.put('/settings',f);
     setSaved(true);
     setTimeout(()=>setSaved(false),1800);
   }catch(e){
     alert(e.message);
   }finally{
     setSavingSettings(false);
   }
 };

  return <div className="settings-page">
    <PageHead title="Settings"/>

   <div className="tabs" role="tablist" aria-label="Settings sections">
     {[['profile','Profile'],['login','Login credentials'],['clinic','Appearance & clinic']].map(([k,l])=>
       <button
         key={k}
         type="button"
         role="tab"
         aria-selected={tab===k}
         className={tab===k?'active':''}
         onClick={()=>setTab(k)}
       >
         {l}
       </button>
     )}
   </div>

   {tab==='profile'&&(
     <div className="tab-panel">
       <section className="card form">
         <h2><UserCog size={19}/>Profile</h2>
         <p>Personal details used across the clinic.</p>

         <div className="form-grid">
           <label>Name
             <input
               value={profile.name}
               onChange={e=>setProfile({...profile,name:e.target.value})}
             />
           </label>

           <label>Birth year (password recovery)
             <input
               type="number"
               value={profile.birthYear}
               onChange={e=>setProfile({...profile,birthYear:e.target.value})}
             />
           </label>

           <label>Recovery email
             <input
               type="email"
               value={profile.email}
               onChange={e=>setProfile({...profile,email:e.target.value})}
             />
           </label>
         </div>

         <div className="form-actions">
           <Btn className="primary" loading={savingProfile} loadingText="Saving…" onClick={saveProfile}>Save profile</Btn>
           {saved&&<span className="pill success">Saved</span>}
         </div>
       </section>
     </div>
   )}

   {tab==='login'&&(
     <div className="tab-panel">
       <section className="card form">
         <h2><KeyRound size={19}/>Login credentials</h2>
         <p>Change username or password for this account.</p>

         <div className="form-grid">
           <label>Username
             <input
               value={username}
               onChange={e=>setUsername(e.target.value)}
             />
           </label>

           <label>New password (leave blank to keep)
             <input
               type="password"
               value={password}
               onChange={e=>setPassword(e.target.value)}
             />
           </label>
         </div>

         <div className="form-actions">
           <Btn className="primary" loading={savingLogin} loadingText="Updating…" onClick={saveLogin}>Update login</Btn>
           {loginSaved&&<span className="pill success">Updated</span>}
         </div>
       </section>
     </div>
   )}

   {tab==='clinic'&&(
     <div className="tab-panel">
       <section className="card form">
         <h2><Palette size={19}/>Appearance & clinic</h2>

         <div className="form-grid">
           <label>Clinic name
             <input
               value={f.clinic_name||''}
               onChange={e=>setF({...f,clinic_name:e.target.value})}
             />
           </label>

           <label>Short name
             <input
               value={f.clinic_name_short||''}
               onChange={e=>setF({...f,clinic_name_short:e.target.value})}
             />
           </label>

           <label>Language
             <select
               value={f.ui_language||'en'}
               onChange={e=>setF({...f,ui_language:e.target.value})}
             >
               <option value="en">English</option>
               <option value="am">Amharic</option>
             </select>
           </label>
         </div>

         <div className="form-actions">
           <Btn className="primary" loading={savingSettings} loadingText="Saving…" onClick={save}>Save settings</Btn>
           {saved&&<span className="pill success">Saved</span>}
         </div>
       </section>
      </div>
    )}
  </div>;
}function App(){
  const[doctor,setDoctor]=useState(undefined),[setup,setSetup]=useState(false),[clinic,setClinic]=useState({});
  const lastActivity=useRef(Date.now());

  useEffect(()=>{
    api.get('/auth/clinic').then(setClinic).catch(()=>{});
  },[]);

  useEffect(()=>{
    api.get('/auth/status').then(x=>{
      if(x.setupRequired)setSetup(true);
      else api.get('/auth/me').then(x=>setDoctor(x.doctor)).catch(()=>setDoctor(null))
    }).catch(()=>setDoctor(null))
  },[]);

  useEffect(()=>{
    if(!doctor)return;

    const TIMEOUT=10*60*1000;
    const HEARTBEAT=2*60*1000;
    let timer;

    const logout=async()=>{
      try{await api.post('/auth/logout',{})}catch{}
      setDoctor(null);
    };

    const resetTimer=()=>{
      lastActivity.current=Date.now();
      clearTimeout(timer);
      timer=setTimeout(logout,TIMEOUT);
    };

    const events=['mousemove','mousedown','keydown','touchstart','scroll','click'];

    events.forEach(event=>
      window.addEventListener(event,resetTimer,{passive:true})
    );

    resetTimer();

    const heartbeat=setInterval(()=>{
      if(Date.now()-lastActivity.current<HEARTBEAT){
        api.get('/auth/me').then(x=>{
          if(x.doctor)setDoctor(x.doctor);
        }).catch(()=>setDoctor(null));
      }
    },HEARTBEAT);

    return()=>{
      clearTimeout(timer);
      clearInterval(heartbeat);
      events.forEach(event=>
        window.removeEventListener(event,resetTimer)
      );
    };
  },[doctor]);
if(doctor===undefined&&!setup)return <Splash/>;if(setup)return <Setup clinic={clinic} onLogin={d=>{setSetup(false);setDoctor(d)}}/>;if(!doctor)return <Routes><Route path="/forgot" element={<Forgot clinic={clinic}/>}/><Route path="/reset-password" element={<ResetPassword clinic={clinic}/>}/><Route path="*" element={<Login onLogin={setDoctor} clinic={clinic}/>}/></Routes>;return <Shell doctor={doctor} clinic={clinic} onLogout={async()=>{await api.post('/auth/logout',{});setDoctor(null)}}><Routes><Route path="/" element={<Dashboard clinic={clinic} doctor={doctor}/>}/><Route path="/patients" element={<Patients/>}/><Route path="/patients/new" element={<PatientForm/>}/><Route path="/patients/edit/:id" element={<PatientForm/>}/><Route path="/patients/:id/treatment/new" element={<PatientForm/>}/><Route path="/balances" element={<OutstandingBalances/>}/><Route path="/outstanding-balances" element={<Navigate to="/balances" replace/>}/><Route path="/monthly" element={<Monthly/>}/><Route path="/doctors" element={doctor.role==='admin'?<Doctors/>:<Navigate to="/"/>}/><Route path="/backup" element={doctor.role==='admin'?<Backup/>:<Navigate to="/"/>}/><Route path="/notifications" element={doctor.role==='admin'?<NotificationsPage/>:<Navigate to="/"/>}/><Route path="/settings" element={doctor.role==='admin'?<SettingsPage/>:<Navigate to="/"/>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></Shell>}
createRoot(document.getElementById('root')).render(<BrowserRouter><ToastProvider><App/></ToastProvider></BrowserRouter>);




