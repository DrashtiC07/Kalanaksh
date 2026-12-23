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

// Prepare the file before the tap so mobile browsers can use a native download.
function StampDownload({image,place}:{image:string;place:string}){
  const [mobile]=useState(()=>window.matchMedia('(pointer: coarse), (max-width: 820px)'))
  const [png,setPng]=useState(mobile.matches)
  const [url,setUrl]=useState<string>()
  useEffect(()=>{
    const update=()=>setPng(mobile.matches)
    mobile.addEventListener('change',update)
    return ()=>mobile.removeEventListener('change',update)
  },[mobile])
  useEffect(()=>{
    if(!png)return
    let active=true
    let download=''
    const source=new Image()
    source.src=image
    source.decode().then(()=>{
      if(!active)return
      const canvas=document.createElement('canvas')
      canvas.width=source.naturalWidth
      canvas.height=source.naturalHeight
      const context=canvas.getContext('2d')
      if(!context)throw Error('Canvas unavailable')
      context.drawImage(source,0,0)
      canvas.toBlob(blob=>{
        if(!active)return
        download=blob ? URL.createObjectURL(blob) : ''
        setUrl(download)
      },'image/png')
    }).catch(()=>{if(active)setUrl('')})
    return ()=>{
      active=false
      if(download)URL.revokeObjectURL(download)
      setUrl(undefined)
    }
  },[image,png])
  if(png && !url)return <span className="letters-start" role="status">
    {url===''?'Could not prepare PNG. Please reload and try again.':'Preparing stamp…'}
  </span>
  return <a className="btn letters-start" href={png?url:image}
    download={'kalanaksh-'+place.toLowerCase()+(png?'.png':'.svg')}>Save stamp</a>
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
        {image ? <img src={image} alt={subject}/> : <p role="status">{image===''?'Stamp unavailable':'Preparing stamp…'}</p>}
      </div>
      <figcaption>{subject}, {place}
        {second && <small>{craft} × {second}</small>}
      </figcaption>
    </figure>
  </section>
}
