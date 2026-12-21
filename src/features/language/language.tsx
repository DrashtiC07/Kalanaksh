import {useSyncExternalStore} from 'react'
import {extras} from '../extras'
let gujarati=false
try{gujarati=extras.gujarati && localStorage.getItem('kalanaksh-language')==='gu'}catch{/* Private mode */}
const listeners=new Set<()=>void>()
function subscribe(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}}
export function useGujarati(){
 return useSyncExternalStore(subscribe,()=>gujarati,()=>false)
}
export function LanguageSwitch(){
 const gu=useGujarati()
 if(!extras.gujarati)return null
 return <button type="button" lang={gu?'en':'gu'} style={{background:'transparent',color:'inherit',pointerEvents:'auto',cursor:'pointer',padding:'0 8px',border:0,minHeight:44,fontWeight:600}} onClick={()=>{
   gujarati=!gu
   try{localStorage.setItem('kalanaksh-language',gujarati?'gu':'en')}catch{/* Session only */}
   listeners.forEach(fn=>fn())
 }}>{gu?'English':'ગુજરાતી'}</button>
}
