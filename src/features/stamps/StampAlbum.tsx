import {LoadingIndicator} from '../../components/LoadingIndicator'
import {useEffect,useState,useRef} from 'react'
import {PatternThumbnail} from '../../components/PatternThumbnail'
import {stampImage, stamps} from './stamps'
import {textilePlates,textileStamp} from './textileStamps'
import './album.css'

const plates = [
  ['Modhera','Sun Temple','bandhani'],
  ['Patan','Rani ki Vav','patola'],
  ['Kutch','Bhunga house','ajrakh'],
  ...textilePlates,
] as const
const originals = stamps.map(stampImage)

function StampDownload({image,place}:{image:string;place:string}){
  const [busy,setBusy]=useState(false)
  const [url,setUrl]=useState('')
  const [error,setError]=useState(false)
  const controller=useRef<AbortController | null>(null)
  useEffect(()=>()=>{controller.current?.abort(); if(url)URL.revokeObjectURL(url)},[url])
  const filename='kalanaksh-'+place.toLowerCase()+'.png'
  async function save(){
    const {signal}=controller.current=new AbortController()
    setBusy(true)
    setError(false)
    try{
      const {stampPng}=await import('./stampPng')
      const blob=await stampPng(image,signal)
      if(signal.aborted)return
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download=filename
      setUrl(link.href)
      link.click()
    }catch{if(!signal.aborted)setError(true)}
    finally{setBusy(false)}
  }
  return url ? <a className="btn letters-start" href={url} download={filename}>Save stamp</a> :
    <div className="stamp-save">
      <button className="btn letters-start" disabled={busy} onClick={save}>{busy?'Saving 8K\u2026':'Save stamp'}</button>
      {error && <p role="alert">PNG unavailable. <a href={image} download={filename.replace('.png','.svg')}>Save vector SVG</a></p>}
    </div>
}

export default function StampAlbum(){
  const [index,select]=useState(0)
  const [images,setImages]=useState(originals)
  useEffect(()=>{
    let active=true
    textilePlates.forEach((_,i)=>textileStamp(i).then(url=>{
      if(active)setImages(prev=>{
        const updated=prev.slice()
        updated[originals.length+i]=url
        return updated
      })
    }).catch(()=>{if(active)setImages(prev=>Object.assign(prev.slice(),{[originals.length+i]:''}))}))
    return ()=>{active=false}
  },[])
  const [place,subject,craft,second]=plates[index]
  const image=images[index]
  return <section className="stamp-album letters-page">
    <div className="letters-copy">
      <p className="textile-eyebrow">Gujarat / Stamp collection</p>
      <h1>Gujarat in <em>miniature.</em></h1>
      <p>Choose a place and save its illustrated stamp as a digital keepsake.</p>
      <div className="stamp-tray">{plates.map(([name],i)=>
        <button key={name} aria-pressed={index===i} onClick={()=>select(i)}>
          {images[i] && <img src={images[i]} alt=""/>}{name}
        </button>)}</div>
      {image && <StampDownload key={place} place={place} image={image}/>}
    </div>
    <figure aria-live="polite">
      <div className="stamp-plate">
        <PatternThumbnail key={craft} className="stamp-lining" id={craft} eager scale={.58}/>
        {image ? <img src={image} alt={subject}/> : image===''?<p role="status">Stamp unavailable</p>:<LoadingIndicator/>}
      </div>
      <figcaption>{subject}, {place}
        {second && <small>{craft} × {second}</small>}
      </figcaption>
    </figure>
  </section>
}
