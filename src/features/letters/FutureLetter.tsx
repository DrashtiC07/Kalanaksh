import {useState} from 'react';

const day=86400000;
const dateAt=(days:number)=>new Date(Date.now()+19800000+days*day).toISOString().slice(0,10);

export function FutureLetter({payload,expanded}:{payload:()=>string;expanded:boolean}){
  const [open,setOpen]=useState(expanded);
  const [email,setEmail]=useState(''), [date,setDate]=useState(()=>dateAt(365));
  const [code,setCode]=useState(''), [challenge,setChallenge]=useState('');
  const [busy,setBusy]=useState(false), [error,setError]=useState(''), [done,setDone]=useState(false);
  async function submit(){
    setBusy(true);setError('');
    try{
      const res=await fetch('/api/future',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify(challenge?{challenge,code,date,letter:payload()}:{email})});
      if(!res.ok){
        setError(res.status===429?'Too many tries. Please wait an hour.':res.status===400?'Check your date or request a fresh code.':'Delivery unavailable. Please try again later.');
        return;
      }
      const result=await res.json();
      if(result.scheduled)setDone(true);
      else if(result.challenge)setChallenge(result.challenge);
      else throw Error();
    }catch{setError('Could not confirm delivery. Check your connection.');}
    finally{setBusy(false);}
  }
  return <details className="future-note" open={open} onToggle={e=>setOpen(e.currentTarget.open)}><summary>To my future self</summary>
    {done?<p role="status">Scheduled for {date} (India time). Check your inbox that day.</p>:
    <form onSubmit={e=>{e.preventDefault();void submit();}}>
      <p>Choose a day to hear from yourself. We’ll verify your email first.</p>
      <label>Your email<input type="email" required maxLength={254} autoComplete="email" value={email} disabled={!!challenge||busy} onChange={e=>setEmail(e.target.value)}/></label>
      <label>Delivery date · India time<input type="date" required min={dateAt(1)} max={dateAt(1826)} value={date} disabled={busy} onChange={e=>setDate(e.target.value)}/></label>
      {challenge && <label>Email code · valid for 10 minutes<input required autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/></label>}
      <p>We store your email and letter encrypted until delivery. The link works for 30 days. Anyone with it can read the letter.</p>
      <button disabled={busy} className="seal-action">{busy?'Please wait…':challenge?'Schedule letter':'Email me a code'}</button>
      {challenge && <button type="button" disabled={busy} onClick={()=>{setChallenge('');setCode('');setError('');}}>Start over</button>}
      {error && <p role="alert">{error}</p>}
    </form>}
  </details>;
}