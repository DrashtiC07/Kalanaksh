import { Melody, keepsake } from './LetterExtras';
import { FutureLetter } from './FutureLetter';
import { openLetterLink, saveLetter, revoker } from './shortLink';
import { LetterPicker } from './LetterPicker';
import { Logo } from '../../components/Logo';
import { PatternThumbnail } from '../../components/PatternThumbnail';
import type { Palette } from '../../engine/types';
import { TextileCorners, Letterhead, CutSample, Emblem, Paper, Envelope, PressedFlowers, cuts, papers, waxes, emblems } from './Stationery';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { craftCollection, loadCraft } from '../../shared/craftCatalog';
import { getDefaultOptions } from '../../engine/utils';
import { tileToDataUri } from '../../engine/export';
import './letter.css';

// Only use a verified public Razorpay page. Never pass letter data to the tip page.
const chaiUrl = (() => {
  const value = import.meta.env.VITE_CHAI_URL?.trim();
  if (!value) return;
  try {
    const page = new URL(value);
    const hosted = ['https://pages.razorpay.com','https://rzp.io'];
    if (hosted.includes(page.origin) && page.protocol === 'https:' && page.pathname.length > 1 &&
        !page.username && !page.password && !page.search && !page.hash) return page.href;
  } catch { /* An invalid profile must not interrupt sharing. */ }
})();

const monogram = (text:string) => Array.from(text.toUpperCase().replace(/[^\p{L}]/gu,'')).slice(0,2).join('');
const stocks = Object.keys(papers) as (keyof typeof papers)[];
const finishes = Object.keys(waxes) as (keyof typeof waxes)[];

function read(encoded: string) {
  try {
    if (encoded.length > 12000) return;
    const values = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded), c => c.charCodeAt(0))));
    if (!Array.isArray(values) || ![5,6,10,12,13].includes(values.length) || !values.every(v => typeof v==='string')) return;
    const [wrap,edge,to,body,from,cut=cuts[0],paper='Burgundy',wax='Wine red',emblem='Lotus',initials='',borderTone='0',coverTone='0'] = values;
    if (![borderTone,coverTone].every(t => /^[0-9]$/.test(t))) return;
    if ([wrap,edge].every(id => craftCollection.some(c => c.id === id)) &&
      to.length<=48 && from.length<=48 && body.trim() && body.length<=1600 &&
      cuts.includes(cut) && Object.hasOwn(papers,paper) && Object.hasOwn(waxes,wax) &&
      emblems.includes(emblem) && initials===monogram(initials)) {
      return {wrap,edge,borderTone,coverTone,to:values[12]==='greeting' ? to : 'Dear '+(to||'friend')+',',body,from,cut,paper:paper as keyof typeof papers,wax:wax as keyof typeof waxes,emblem,initials};
    }
  } catch { /* An incomplete link gets its own recovery screen. */ }
}

function options<T extends string>(label:string, items:T[], selected:T, choose:(name:T)=>void, sample:(name:T)=>ReactNode) {
  return <fieldset className="cut-options"><legend>{label}</legend>
    {items.map(name=><button key={name} aria-pressed={selected===name} onClick={()=>choose(name)}>
      {sample(name)}{name}
    </button>)}
  </fieldset>;
}

export function useFabric(id: string, tone: string) {
  const [fabric, set] = useState({url:'', colours:[] as Palette[]});
  useEffect(() => {
    if (!id) return;
    let active = true;
    loadCraft(id).then(style => {
      const { tile, size } = style.render(getDefaultOptions(style), style.presets[Number(tone)] ?? style.presets[0]);
      if (active) set({
        url: 'url("' + tileToDataUri(tile,size) + '")',
        colours: style.presets,
      });
    }).catch(() => { if (active) set({url:'',colours:[]}); });
    return () => { active = false; };
  }, [id,tone]);
  return fabric;
}

export const letterSets = [
  { name:'Kumkum', craft:'bandhani', tone:'3', cut:'Scallop', trim:'Burgundy', wax:'Antique gold', emblem:'Lotus' },
  { name:'Panna', craft:'patola', tone:'1', cut:'Petal', trim:'Sage', wax:'Antique gold', emblem:'Peacock' },
  { name:'Gulab', craft:'sodagari', tone:'0', cut:'Ripple', trim:'Dusty rose', wax:'Rose gold', emblem:'Heart' },
  { name:'Zari', craft:'zardozi', tone:'2', cut:'Jharokha', trim:'Dusty rose', wax:'Champagne', emblem:'Lotus' },
  { name:'Haldi', craft:'bandhani', tone:'1', cut:'Scallop', trim:'Burgundy', wax:'Wine red', emblem:'Heart' },
] as const;

type LetterSet = typeof letterSets[number];

function PresetButton({item, selected, apply}:{item:LetterSet; selected:boolean; apply:()=>void}) {
  const {url} = useFabric(item.craft,item.tone);
  const [dark,base,light] = waxes[item.wax];
  return <button type="button" onClick={apply} aria-pressed={selected}>
    <span className="letter-swatch" style={{backgroundImage:url}} aria-hidden="true">
      <svg viewBox="0 0 120 120" style={{background:'linear-gradient(145deg,'+light+','+base+','+dark+')'}}>
        <Emblem kind={item.emblem} initials=""/>
      </svg>
    </span>
    <span><strong>{item.name}</strong>
      <span>{craftCollection.find(c=>c.id===item.craft)?.name} · {item.wax} · {item.emblem}</span>
    </span>
    {selected && <span aria-hidden="true">✓</span>}
  </button>;
}

type LetterProps={preset?:LetterSet;craft?:string;shared?:string;close:()=>void};
export default function Letter(props:LetterProps) {
  const short = props.shared?.match(/^[\w-]{22}$/)?.[0];
  const token=short ?? props.shared?.match(/^future\.([a-f0-9]{48})$/)?.[1];
  const [encoded,setEncoded]=useState<string>();
  useEffect(()=>{
    if(!token)return;
    const controller=new AbortController();
    const request = short ? openLetterLink(short,controller.signal) :
      fetch("/api/future",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({token})})
        .then(r=>r.json()).then(v=>v.letter);
    request.then(value=>setEncoded(value||"")).catch(()=>{if(!controller.signal.aborted)setEncoded("");});
    return ()=>controller.abort();
  },[token,short]);
  if(token && !encoded)return <main className="letter-fetch"><p role="status">{encoded===undefined?"Finding your letter…":"This letter is unavailable or has expired."}</p><a href="/">Visit Kalanaksh</a></main>;
  return <LetterRoom {...props} shared={token?encoded:props.shared}/>;
}

function Revoke({token,onDone}:{token:string,onDone:()=>void}) {
  const [remove,setRemove]=useState<()=>Promise<void>>()
  const [message,setMessage]=useState('')
  useEffect(()=>{void revoker(token).then(fn=>setRemove(()=>fn))},[token])
  if (!remove) return null
  return <div className="dispatch-edit">
    <button disabled={message==='Revoking…'} onClick={async()=>{
      if (!confirm('Revoke this link permanently? Saved copies will remain.')) return
      setMessage('Revoking…')
      try {await remove(); onDone()} catch {setMessage('Could not revoke. Try again.')}
    }}>Revoke link</button><span role="status">{message}</span>
  </div>
}

function LetterRoom({preset,craft=preset?.craft ?? 'bandhani',shared,close}:LetterProps) {
  const [data,setData] = useState(() => shared === undefined ? undefined : read(shared));
  const [edge, setEdge] = useState(data?.edge ?? craft);
  const [override, setOverride] = useState(data?.wrap ?? '');
  const [borderTone,setBorderTone] = useState(data?.borderTone ?? preset?.tone ?? '0');
  const [coverTone,setCoverTone] = useState(data?.coverTone ?? '0');
  const wrap = override || edge;
  function chooseBorder(id:string, tone='0') {
    setEdge(id);
    setBorderTone(tone);
    setOverride('');
  }
  function chooseCover(id:string, tone='0') {
    setOverride(id);
    setCoverTone(tone);
  }
  const [cut, setCut] = useState(data?.cut ?? preset?.cut ?? cuts[0]);
  const [paper, setPaper] = useState<keyof typeof papers>(data?.paper ?? preset?.trim ?? 'Burgundy');
  const [wax, setWax] = useState<keyof typeof waxes>(data?.wax ?? preset?.wax ?? 'Wine red');
  const [emblem, setEmblem] = useState(data?.emblem ?? preset?.emblem ?? 'Lotus');
  const [initials, setInitials] = useState(data?.initials ?? '');
  const [panel,setPanel] = useState<'paper'|'wax'|'presets'>('paper');
  function applySet(item:LetterSet) {
    chooseBorder(item.craft,item.tone);
    setCut(item.cut);
    setPaper(item.trim);
    setWax(item.wax);
    setEmblem(item.emblem);
  }
  const [opening,setOpening] = useState(false);
  const [future,setFuture]=useState(false);
  const [futureName,setFutureName]=useState("Dear future me,");
  const [recipient,setRecipient]=useState(data?.to ?? "Dear friend,");
  const to=future ? futureName : recipient;
  const setTo=future ? setFutureName : setRecipient;
  const [body, setBody] = useState(data?.body ?? '');
  const [from, setFrom] = useState(data?.from ?? '');
  const [reply,setReply]=useState(false);
  function writeBack(){
    setTo("Dear friend,");setBody("");setFrom("");setInitials("");
    if(emblem==="Initials")setEmblem("Lotus");
    setReply(true);setData(undefined);go(0);
  }
  const [step, go] = useState(data ? 2 : 0);
  const [status, report] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const border = useFabric(edge,borderTone);
  const customFabric = useFabric(override,coverTone);
  const envelope = override ? customFabric : border;
  useEffect(() => {
    const el = dialog.current!, previous = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = 'hidden';
    return () => { el.close(); document.body.style.overflow = previous; };
  }, []);
  useEffect(() => {
    report('');
    dialog.current?.querySelector<HTMLElement>('[data-start]')?.focus();
    dialog.current?.scrollTo(0,0);
  }, [step]);
  useEffect(()=>{
    if (!opening) return;
    const timer = window.setTimeout(()=>{setOpening(false); go(3);},1250);
    return ()=>clearTimeout(timer);
  },[opening]);
  function openLetter() {
    if (opening) return;
    if (emblem==='Initials' && !initials) {
      setPanel('wax');
      requestAnimationFrame(()=>dialog.current?.querySelector<HTMLInputElement>('input')?.focus());
      return;
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) go(3);
    else setOpening(true);
  }
  const saved = useRef<{payload:string,url:string} | null>(null);
  const [busy,setBusy] = useState(false);
  const [activeLink,setActiveLink] = useState('');
  const failure = 'Could not create a link. Please try again.';
  function payload() {
    const bytes = new TextEncoder().encode(JSON.stringify([wrap,edge,to,body,from,cut,paper,wax,emblem,emblem==='Initials'?initials:'',borderTone,override ? coverTone : borderTone,'greeting']));
    return btoa(String.fromCharCode(...bytes));
  }
  async function send(share: boolean) {
    if (busy) return;
    if (share && !navigator.share && status.startsWith('http')) return report('');
    const value = payload();
    let url = saved.current?.payload === value ? saved.current.url : '';
    report('');
    try {
      if (!url) {
        setBusy(true);
        url = await saveLetter(value);
        saved.current = {payload:value,url};
        setActiveLink(url);
      }
      if (share && navigator.share) {
        await navigator.share({title:'A letter for you',url});
        report('Shared');
      }
      else if (share) report(url);
      else { await navigator.clipboard.writeText(url); report('Link copied'); }
    } catch (e) { if (!url || (e as Error).name !== 'AbortError') report(url || failure); }
    finally { setBusy(false); }
  }
  const picker = (label:string, value:string, change:(v:string)=>void, fabric:string, match=false) => {
    const choices = craftCollection.map(({id,name})=>({
      id,name,sample:<PatternThumbnail className="letter-tile" id={id} scale={0.32}/>
    }));
    if (match) choices.unshift({id:'',name:'Match border',sample:<i className="letter-tile" style={{backgroundImage:border.url}}/>});
    return <LetterPicker label={label} value={value} onChange={change} choices={choices}
      preview={<i className="letter-tile" style={{backgroundImage:fabric}}/>}/>;
  };
  const palettePicker = (label:string, colours:Palette[], value:string, change:(tone:string)=>void) =>
    <LetterPicker label={label} value={value} onChange={change} choices={colours.map((colour,i)=>({
      id:String(i), name:colour.name || 'Palette '+(i+1),
      sample:<i className="letter-palette" style={{background:
        'linear-gradient(90deg,'+colour.ground+' 33%,'+colour.main+' 33% 66%,'+colour.accent+' 66%)'}}/>
    }))}/>;
  const letter = <article className="stationery" data-cut={cut} style={{backgroundImage:border.url}}>
    <Paper cut={cut}/><Letterhead/><PressedFlowers/><Letterhead foot/>
    <div>{to.trim() && <em>{to}</em>}<p>{body || 'Your words go here…'}</p><em>{from}</em></div>
  </article>;
  return <dialog ref={dialog} className="letter-room" aria-label="A Kalanaksh letter" onCancel={e=>{e.preventDefault();close();}}>
    <header><strong><Logo size={30}/>Kalanaksh <span>Letters</span></strong>
      <button onClick={close}>Close <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 3l10 10M3 13 13 3"/></svg></button>
    </header>
    {shared !== undefined && !data && !reply ? <p>This letter link is incomplete. Ask the sender for a fresh link.</p> :
    <div className="letter-work" data-step={step} data-opening={opening}>
      <section inert={opening} className={step>=2 && !data ? "letter-dispatch" : undefined}>
        {step>=2 && !data && <div className="dispatch-stamp" aria-hidden="true">
          <i style={{backgroundImage:envelope.url}}/>
          <svg viewBox="0 0 120 70" fill="none" stroke="currentColor">
            <path d="M1 27q10-6 20 0t20 0M1 34q10-6 20 0t20 0M1 41q10-6 20 0t20 0"/>
            <circle cx="68" cy="34" r="27"/><circle cx="68" cy="34" r="23"/>
            <path d="M55 26h26v16H55zM55 26l13 10 13-10M55 42l9-9m17 9-9-9"/>
          </svg>
        </div>}
        <small>{data ? 'SPECIAL DELIVERY' : step>=2 ? '03 / READY TO SEND' : ['01 / WRITE','02 / STATIONERY','03 / PREVIEW','03 / PREVIEW'][step]}</small>
        <h2 tabIndex={-1} data-start>{data && step===2 ? "Someone has written you a letter." : reply && step===0 ? "Write back." : ['A few words, by you.','Choose your textiles.','Your sealed letter.','With love.'][step]}</h2>
        {step===0 && <>
          {!reply && <div className="letter-tabs letter-purpose" role="group" aria-label="Who is this letter for?">
            <button aria-pressed={!future} onClick={()=>setFuture(false)}>Someone special</button>
            <button aria-pressed={future} onClick={()=>setFuture(true)}>To my future self</button>
          </div>}
          {future && <p className="future-hint">{import.meta.env.VITE_FUTURE_LETTERS==="true" ? "Choose your delivery date after sealing your letter." : "Write and preview your letter now. Scheduled email is not available yet."}</p>}
          <label>To<input maxLength={48} value={to} onChange={e=>setTo(e.target.value)}/></label>
          <label>Message<textarea rows={6} maxLength={1600} value={body} onChange={e=>setBody(e.target.value)} placeholder={future ? "Today, I want you to remember…" : "I was thinking of you…"}/></label>
          <label>Sign off<input maxLength={48} value={from} onChange={e=>setFrom(e.target.value)} placeholder="With love, …"/></label>
          <button className="seal-action" disabled={!body.trim()} onClick={()=>go(1)}>Choose stationery →</button></>}
        {step===1 && <>
          <div className="letter-tabs">
            <button aria-pressed={panel==='paper'} onClick={()=>setPanel('paper')}>Paper & folds</button>
            <button aria-pressed={panel==='wax'} onClick={()=>setPanel('wax')}>Wax seal</button>
            <button aria-pressed={panel==='presets'} onClick={()=>setPanel('presets')}>Presets</button>
          </div>
          {panel==='presets' ? <div className="letter-presets">
            {letterSets.map(item=><PresetButton key={item.name} item={item}
              selected={edge===item.craft && wrap===edge && borderTone===item.tone &&
                (!override || coverTone===borderTone) && cut===item.cut && paper===item.trim &&
                wax===item.wax && emblem===item.emblem}
              apply={()=>applySet(item)}/>)}
          </div> : panel==='paper' ? <>
            <div className="letter-pickers">
              {picker('Letter border',edge,chooseBorder,border.url)}
              {picker('Envelope',override,chooseCover,envelope.url,true)}
              {palettePicker('Border colour',border.colours,borderTone,tone=>chooseBorder(edge,tone))}
              {palettePicker('Envelope colour',envelope.colours,override ? coverTone : borderTone,tone=>chooseCover(wrap,tone))}
            </div>
            {options('Fold trim',stocks,paper,setPaper,name=><i style={{backgroundColor:papers[name]}}/>)}
            {options('Border & flap',cuts,cut,setCut,name=><CutSample cut={name}/>)}
          </> : <>
            {options('Wax colour',finishes,wax,setWax,name=><i style={{background:'linear-gradient(140deg,'+waxes[name].slice().reverse().join(',')+')'}}/>)}
            {options('Impression',emblems,emblem,setEmblem,name=><svg viewBox="20 20 80 80" aria-hidden="true" fill="currentColor"><Emblem kind={name} initials={initials || 'Aa'}/></svg>)}
            {emblem==='Initials' && <label>One or two initials<input value={initials} placeholder="Your initials" onChange={e=>setInitials(monogram(e.target.value))}/></label>}
          </>}
          <div className="letter-actions"><button onClick={()=>go(0)}>Edit words</button>
          <button className="seal-action" disabled={emblem==='Initials' && !initials} onClick={()=>go(2)}>Seal & preview</button></div>
        </>}
        {data && <div className="letter-receive">
          {step===2 ? <p>Tap the wax seal to open your letter.</p> : <>
            <button className="seal-action" onClick={writeBack}>Write back</button>
            {/^#letter=[\w-]{22}$/.test(location.hash) && <Revoke token={location.hash.slice(8)} onDone={close}/>}
            <button disabled={!border.url} onClick={()=>keepsake(border.url,cut,to,body,from).catch(()=>report("Please use Print / Save PDF instead."))}>Save PNG</button>
            <button onClick={()=>window.print()}>Print / Save PDF</button>
            <button onClick={()=>go(2)}>Close letter</button>
            <span role="status">{status}</span>
          </>}
          <Melody/>
        </div>}

        {step>=2 && !data && <>
          {import.meta.env.VITE_FUTURE_LETTERS==="true" ? <FutureLetter expanded={future} payload={payload}/> :
            future && <div className="future-note"><strong>To my future self</strong><p className="future-hint">Scheduled email is not available yet. Copy the link and save it in a private reminder.</p></div>}
          <div className="dispatch">
            <p>{step===2 ? 'Tap the seal to see how your letter opens.' : 'Your reader will see the sealed envelope first.'}</p>
            <div className="dispatch-actions">
              <button disabled={busy} className="seal-action" onClick={()=>send(false)}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d={status==='Link copied' ? 'M4 12l5 5L20 6' : 'M9 15l6-6M10 7l2-2a5 5 0 0 1 7 7l-2 2M14 17l-2 2a5 5 0 0 1-7-7l2-2'}/></svg>
                {busy ? 'Saving…' : status==='Link copied' ? 'Copied' : 'Copy link'}
              </button>
              <button disabled={busy} onClick={()=>send(true)}>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V3m-5 5 5-5 5 5M4 13v7h16v-7"/></svg>
                {typeof navigator.share==='function' ? 'Share' : status.startsWith('http') ? 'Hide link' : 'Show link'}
              </button>
            </div>
            <span className="sr-only" role="status">{status.startsWith('http') ? 'Letter link available below' : status}</span>
            {status.startsWith('http') && <input aria-label="Letter link" readOnly value={status} onFocus={e=>e.target.select()} onClick={e=>e.currentTarget.select()}/>}
            {status===failure && <p>{failure}</p>}
            {activeLink && saved.current?.payload===payload() && <Revoke key={activeLink} token={activeLink.split('#letter=')[1]} onDone={()=>{
              saved.current=null; setActiveLink(''); report('Link revoked')
            }}/>}
            {status==='Link revoked' && <p>Link revoked</p>}
            <p className="dispatch-note"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v1"/></svg>Sharing saves an encrypted copy for 365 days. Anyone with the link can read it.</p>
            <div className="dispatch-edit">
              <button disabled={busy} onClick={()=>go(1)}><span aria-hidden="true">←</span> Edit design</button>
              <button onClick={()=>step===2 ? openLetter() : go(2)}>{step===2 ? 'Open letter' : 'Close letter'}</button>
            </div>
          </div>

          {chaiUrl && (status==='Link copied' || status==='Shared') &&
            <a className="letter-chai" href={chaiUrl} target="_blank" rel="noopener noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M3 9h14v4a7 7 0 0 1-14 0Zm14 1h2a3 3 0 0 1 0 6h-2M2 22h17M7 6C5 4 9 4 7 2m5 4c-2-2 2-2 0-4"/>
              </svg>
              Buy me a chai <span>Optional &#8599;</span>
            </a>}</>}
      </section>
      <div className="letter-desk"><TextileCorners/>{opening && <div className="letter-petals" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>}<div className="letter-stage">
        {step===1 && <div className="letter-sample">{letter}</div>}
        {step===1 || step===2 ? <Envelope cut={cut} fabric={envelope.url} paper={paper} wax={wax} emblem={emblem} initials={initials} opening={opening} open={openLetter}/> : letter}
      </div></div>
    </div>}
  </dialog>;
}

