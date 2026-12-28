import { LoadingIndicator } from '../../components/LoadingIndicator';
import { lazy, Suspense, useState } from 'react';
import Letter, { letterSets, useFabric } from './Letter';
import { Envelope, Letterhead, Paper, PressedFlowers } from './Stationery';
import { craftCollection } from '../../shared/craftCatalog';
import './lettersPage.css';

import {extras} from '../extras';
const StampAlbum = lazy(() => import('../stamps/StampAlbum'));

function StationeryChoice({index,selected,choose}:{index:number;selected:boolean;choose:()=>void}) {
  const item=letterSets[index];
  const fabric=useFabric(item.craft,item.tone);
  return <button onClick={choose} aria-pressed={selected}>
    <span aria-hidden="true" style={{backgroundImage:fabric.url}}/>{item.name}
  </button>;
}

export default function LettersPage(){
  const [album,setAlbum]=useState(false)
  const [index,select]=useState(0);
  const [writing,write]=useState(false);
  const item=letterSets[index];
  const fabric=useFabric(item.craft,item.tone);
  const start=()=>write(true);
  return <>
    {extras.stamps && <div className="post-switch" role="group" aria-label="Post">
      <button aria-pressed={!album} onClick={()=>setAlbum(false)}>Letters</button>
      <button aria-pressed={album} onClick={()=>setAlbum(true)}>Stamps</button>
    </div>}
    {album ? <Suspense fallback={<LoadingIndicator />}><StampAlbum/></Suspense> : <div className="letters-page">
    <div className="letters-copy">
      <p className="textile-eyebrow">Kalanaksh  /  Letters</p>
      <h1>Put it in <em>writing.</em></h1>
      <p>Pick a textile, write a few lines and press your seal into the wax. Send a link they can open like a letter.</p>
      <div className="letters-choices" role="group" aria-label="Stationery sets">
        {letterSets.map((it,i)=><StationeryChoice key={it.name} index={i} selected={i===index} choose={()=>select(i)}/>)}
      </div>
      <button className="btn letters-start" onClick={start}>Write a letter <span aria-hidden="true">↗</span></button>
    </div>
    <figure className="letters-display">
      {!writing && <div className="letters-stack">
        <div className="stationery" data-cut={item.cut} style={{backgroundImage:fabric.url}} aria-hidden="true">
          <Paper cut={item.cut}/><Letterhead/><PressedFlowers/>
          <span>Dear friend,</span>
        </div>
        <Envelope cut={item.cut} fabric={fabric.url} paper={item.trim} wax={item.wax} emblem={item.emblem} initials="" opening={false} open={start}/>
      </div>}
      <figcaption aria-live="polite">{craftCollection.find(c=>c.id===item.craft)?.name} · {item.cut} fold · {item.wax} wax</figcaption>
    </figure>
    {writing && <Letter preset={item} close={()=>write(false)}/>}
  </div>}</>;
}
