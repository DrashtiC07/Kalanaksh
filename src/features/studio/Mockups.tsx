import { useState } from 'react';
import './mockups.css';

const products=['Saree','Cushion','Gift box'] as const;
const cloth='url(#printed-cloth)';
const gold='url(#zari-thread)';
function Saree(){
  return <g transform="translate(129 28) rotate(-5 178 145)" filter="url(#cast)">
    {[2,1,0].map(i=><g key={i} transform={'translate('+(-i*7)+' '+i*13+')'}>
      <rect width="365" height="252" rx="11" fill={cloth}/>
      <rect width="365" height="252" rx="11" fill="url(#fold)"/>
      <path d="M7 247H358" stroke="#351716" opacity=".4" strokeWidth="6"/>
      <path d="M8 239H358" stroke={gold} strokeWidth="2"/>
    </g>)}
    <g transform="translate(16 -5) skewX(-3)">
      <rect width="266" height="282" rx="6" fill="#201310" opacity=".34" transform="translate(6 6)"/>
      <rect width="266" height="282" rx="6" fill={cloth}/>
      <path d="M0 203H266V277H0Z" fill="#44121e" opacity=".46"/>
      <path d="M0 198H266M0 206H266M0 266H266M0 274H266" stroke={gold} strokeWidth="3"/>
      {Array.from({length:14},(_,i)=><g key={i} transform={'translate('+(10+i*19)+' 236)'} fill={gold}>
        <path d="M0-21L9 0 0 21-9 0Z" fill="none" stroke={gold}/><path d="M0-10L5 0 0 10-5 0Z"/>
        <circle cy="48" r="3"/><path d="M0 45q-4 11-1 21m1-20 4 20m-4-20-5 18" stroke={gold} strokeWidth="2"/>
      </g>)}
      <rect width="266" height="282" rx="6" fill="url(#fold)"/>
    </g>
  </g>;
}
function Cushion(){
  const d='M158 25 Q190 36 209 31 Q301 14 391 31 Q414 34 442 25 Q453 26 449 39 Q442 59 446 78 C461 125 456 234 445 266 Q444 291 449 302 Q450 316 438 314 Q408 305 388 311 Q300 328 210 311 Q190 307 161 314 Q148 317 151 302 Q159 278 154 255 C139 178 145 98 155 69 Q156 52 151 39 Q147 25 158 25Z';
  return <g transform="rotate(-5 300 170)" filter="url(#cast)">
    <path d={d} fill={cloth} stroke="#513327" strokeWidth="5"/>
    <path d={d} fill="url(#plump)" stroke={gold} strokeWidth="2.4"/>
    <path d={d} transform="translate(9 5) scale(.97)" stroke="#fff5cf" strokeOpacity=".7" strokeDasharray="3 2" fill="none"/>
    {[0,90,180,270].map(angle=><g key={angle} transform={'rotate('+angle+' 300 170)'}>
      <g transform="translate(156 31) rotate(-30)">
        <path d="M0 0 Q-9 -4 -13 -2" stroke={gold} fill="none"/>
        <circle cx="-14" cy="-2" r="4" fill={gold}/>
        {Array.from({length:15},(_,i)=><path key={i} d={'M-17 -2 q-8 '+(i-7)*.6+' -'+(14+i%4)+' '+(i-7)} stroke={i%3?'#9f4228':'#dda046'} strokeWidth="1.7"/>)}
      </g>
      <path d="M157 31Q196 55 207 88Q183 58 157 31M165 49L197 93 169 61Z" fill="#140d0a" opacity=".19"/>
      <path d="M157 31L209 71 170 39Z" fill="#fff" opacity=".14"/>
    </g>)}
  </g>;
}
function Box(){
  return <g filter="url(#cast)">
    <g transform="matrix(1 .27 0 1 88 131)">
      <path d="M0 0H263V114H0Z" fill={cloth}/><path d="M0 0H263V114H0Z" fill="#291712" opacity=".22"/>
      <path d="M0 31H263" stroke="#241312" strokeOpacity=".52" strokeWidth="5"/>
      <path d="M108 0V114" stroke={gold} strokeWidth="6"/>
    </g>
    <g transform="matrix(1 -.63 0 1 351 202)">
      <path d="M0 0H163V114H0Z" fill={cloth}/><path d="M0 0H163V114H0Z" fill="#231410" opacity=".48"/>
      <path d="M0 31H163" stroke="#241312" strokeWidth="5" opacity=".56"/>
      <path d="M81 0V114" stroke={gold} strokeWidth="6"/>
    </g>
    <g transform="matrix(1 .27 1 -.63 88 131)">
      <path d="M0 0H263V163H0Z" fill={cloth}/>
      <path d="M108 0V163M0 81H263" stroke={gold} strokeWidth="6"/>
    </g>
    <g fill="none" stroke={gold} strokeWidth="4">
      <path d="M277 109C148 53 244 14 277 109C367 7 395 98 277 109Q240 129 222 112M277 109Q295 144 350 148"/>
      <g transform="translate(277 109)" strokeWidth="1">
        <circle r="21" fill="#862b20"/><circle r="17" strokeDasharray="1 2"/>
        {Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+i*45+')'} d="M0 0 Q-7 -9 0 -14 Q7 -9 0 0" fill={gold}/>)}
        <circle r="4" fill="#862b20"/>
      </g>
    </g>
  </g>;
}
export default function Mockups({image,repeat,name}:{image:string;repeat:number;name:string}){
  const [selected,choose]=useState<typeof products[number]>('Saree');
  const pitch=Math.max(20,repeat*(selected==="Saree" ? .43 : .56));
  return <div className="preview-canvas textile-proof">
    <svg role="img" aria-label={name+' on '+selected} viewBox={selected==="Cushion" ? "0 -18 600 394" : "0 0 600 350"}>
      <defs>
        <pattern id="printed-cloth" width={pitch} height={pitch} patternUnits="userSpaceOnUse">
          <image href={image} width={pitch} height={pitch}/><rect width={pitch} height={pitch} fill="url(#weft)"/>
        </pattern>
        <pattern id="weft" width="2.5" height="2.5" patternUnits="userSpaceOnUse">
          <path d="M0 0H3" stroke="#ffefcd" strokeOpacity=".28"/>
          <path d="M0 0V3" stroke="#27160d" strokeOpacity=".28"/>
        </pattern>
        <filter id="loom" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".026 .009" numOctaves="3" seed="13" result="drape"/>
          <feDisplacementMap in="SourceGraphic" in2="drape" scale={selected==='Saree'?10:6} xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="cast" x="-25%" y="-25%" width="160%" height="165%">
          <feDropShadow dx="5" dy="10" stdDeviation="8" floodColor="#361c10" floodOpacity=".32"/>
        </filter>
        <linearGradient id="zari-thread" x2=".86" y2=".45">
          {['#956634','#fce4a5','#ba8745','#fdedad','#976127'].map((color,i)=><stop key={color} stopColor={color} offset={i/4}/>)}
        </linearGradient>
        <linearGradient id="fold">
          {[0,.03,.18,.27,.52,.65,.85,.96,1].map((offset,i)=><stop key={offset} offset={offset} stopColor={i%2?'white':'#170a08'} stopOpacity={[.33,.1,0,.12,.04,.12,.08,.12,.32][i]}/>)}
        </linearGradient>
        <radialGradient id="plump" cx=".44" cy=".4" r=".68">
          <stop stopColor="white" stopOpacity=".16"/><stop offset=".48" stopColor="white" stopOpacity="0"/>
          <stop offset=".76" stopColor="#210e08" stopOpacity=".2"/><stop offset="1" stopColor="#150804" stopOpacity=".6"/>
        </radialGradient>
      </defs>
      <g filter={selected==='Gift box'?undefined:'url(#loom)'}>
        {selected==='Saree'?<Saree/>:selected==='Cushion'?<Cushion/>:<Box/>}
      </g>
    </svg>
    <div role="group" aria-label="Product preview">{products.map(p=><button key={p} aria-pressed={p===selected} onClick={()=>choose(p)}>{p}</button>)}</div>
  </div>;
}