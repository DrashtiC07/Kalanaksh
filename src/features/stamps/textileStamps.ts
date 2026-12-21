import { loadCraft } from '../../shared/craftCatalog'
import { getDefaultOptions } from '../../engine/utils'

export const textilePlates = [
  ['Ahmedabad','Tree of life','sodagari','patola'],
  ['Jamnagar','Dancing peacock','bandhani','ajrakh'],
  ['Mandvi','Sails of the Gulf','mashru','bandhani'],
] as const

// Embed the engine's vector tiles so a saved stamp works offline at any scale.
async function fabric(craft:string, id:string, side:number){
  const style=await loadCraft(craft)
  const {tile,size}=style.render(getDefaultOptions(style),style.presets[0])
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${side}" height="${side}" viewBox="0 0 ${size} ${size}">${tile}</pattern>`
}

const repeat=(n:number, draw:(i:number)=>string)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const tree=()=>`
  <path fill="url(#a)" d="M31 290V158Q31 95 160 45Q289 95 289 158V290Z"/>
  <path stroke="#603322" stroke-width="9" fill="none" d="M160 263Q150 229 160 187T160 99"/>
  ${repeat(2,i=>`<g transform="translate(160 0) scale(${i?1:-1} 1)">
    ${repeat(3,j=>`<g transform="translate(0 ${246-j*49}) scale(${1-j*.14})">
      <path fill="none" stroke="#603322" stroke-width="5" d="M0 0C24 -32 74 -6 91 -54M39 -21Q62 -34 52 -54"/>
      <path fill="url(#b)" d="M48 -22Q55 -65 104 -72Q101 -32 48 -22ZM34 -24Q-1 -41 19 -76Q52 -61 34 -24Z"/>
      <circle cx="52" cy="-54" r="7" fill="#b24329"/>
    </g>`)}
  </g>`)}
  <path fill="url(#b)" d="M160 129Q115 102 160 65Q205 102 160 129ZM40 287Q160 216 280 287Z"/>`

const peacock=()=>`
  ${repeat(11,i=>`<g transform="rotate(${(i-5)*16} 160 228)">
    <path d="M160 228Q105 105 160 41Q215 105 160 228Z" fill="url(#a)"/>
    <path d="M160 130Q126 103 160 63Q194 103 160 130Z" fill="#ffcb68"/>
    <ellipse cx="160" cy="98" rx="11" ry="17" fill="#22665e"/>
    <circle cx="160" cy="103" r="8" fill="#142e48"/>
    <path d="M160 135V222" fill="none"/>
  </g>`)}
  <path d="M148 280L158 245M173 280L179 245" fill="none" stroke-width="4"/>
  <path fill="#105659" d="M87 260Q187 228 164 175C145 125 206 124 206 155L190 164Q180 178 203 208Q219 274 87 260Z"/>
  <path fill="url(#b)" d="M74 252Q136 170 181 213Q179 269 74 252Z"/>
  <path fill="#ffc657" d="M204 148L224 160L203 158Z"/>
  <circle cx="190" cy="150" r="4" fill="#fff3d2"/>
  ${repeat(3,i=>`<path d="M181 135l${i*10-12} -20" stroke-width="3"/>`)}`

const sails=()=>`
  <circle cx="208" cy="111" r="51" fill="url(#b)"/>
  <path stroke-width="5" d="M146 56V247"/>
  <path fill="url(#a)" d="M142 75L50 216L143 188ZM153 83Q245 130 275 205L154 196Z"/>
  <path fill="#ffe5ac" d="M146 55L99 67L146 76Z"/>
  <path fill="url(#b)" d="M42 221Q153 245 278 210L238 257H92Z"/>
  ${repeat(3,i=>`<path transform="translate(${i%2*-19} ${i*15})" fill="${['#327e79','#f4c56e','#14344b'][i]}" d="M0 249${'q19 -20 38 0'.repeat(10)}v60H0Z"/>`)}`

const pending=new Map<number,Promise<string>>()
export function textileStamp(index:number):Promise<string>{
  if(!Object.hasOwn(textilePlates,index))return Promise.resolve('')
  const cached=pending.get(index)
  if(cached)return cached
  const [name,subject,first,second]=textilePlates[index]
  const ink=['#7c3023','#12394a','#183248'][index]
  const request=Promise.all([fabric(first,'a',54),fabric(second,'b',38)]).then(tiles=>{
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="288" viewBox="0 0 320 384">
      <defs>${tiles.join('')}<clipPath id="window"><rect x="31" y="41" width="258" height="249" rx="3"/></clipPath></defs>
      <path d="M0 0${'h4a4 4 0 0 0 8 0h4'.repeat(20)}${'v4a4 4 0 0 0 0 8v4'.repeat(24)}${'h-4a4 4 0 0 0 -8 0h-4'.repeat(20)}${'v-4a4 4 0 0 0 0 -8v-4'.repeat(24)}Z" fill="#fff1d1"/>
      <rect x="12" y="12" width="296" height="360" fill="url(#b)" stroke="${ink}"/>
      <rect x="24" y="26" width="272" height="332" fill="#fff1d1" stroke="${ink}" stroke-width="2"/>
      <g clip-path="url(#window)" stroke="#efbc6e" stroke-width="1.7" stroke-linejoin="round">
        <rect x="31" y="41" width="258" height="249" fill="${ink}"/>
        ${[tree,peacock,sails][index]()}
      </g>
      <g fill="${ink}" font-family="Georgia,serif" text-anchor="middle" font-weight="bold">
        <text x="161" y="319" letter-spacing="2" font-size="${index===0?27:30}">${name.toUpperCase()}</text>
        <text x="161" y="335" letter-spacing="1.5" font-size="11">${subject.toUpperCase()}</text>
        <text x="161" y="350" letter-spacing="2" font-size="10">KALANAKSH · GUJARAT</text>
      </g></svg>`
    return 'data:image/svg+xml,'+encodeURIComponent(svg)
  }).catch(error=>{pending.delete(index);throw error})
  pending.set(index,request)
  return request
}
