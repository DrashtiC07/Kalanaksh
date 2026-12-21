import {useEffect,useState} from 'react'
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
      {image && <a className="btn letters-start" href={image} download={'kalanaksh-'+place.toLowerCase()+'.svg'}>Save stamp</a>}
    </div>
    <figure aria-live="polite">
      <div className="stamp-plate">
        <PatternThumbnail key={craft} className="stamp-lining" id={craft} eager scale={.58}/>
        {image ? <img src={image} alt={subject}/> : <p role="status">{image===''?'Stamp unavailable':'Preparing stamp…'}</p>}
      </div>
      <figcaption>{subject}, {place}
        {second && <small>{craft} × {second}</small>}
      </figcaption>
    </figure>
  </section>
}
