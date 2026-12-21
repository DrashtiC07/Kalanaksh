export const stamps = ['Modhera','Patan','Kutch'] as const
const repeat = (n:number, draw:(i:number)=>string) => Array.from({length:n},(_,i)=>draw(i)).join('')
const path = (d:string, fill:string) => `<path d="${d}" fill="${fill}"/>`
const use = (id:string,x:number,y:number,s=1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`
const paper = '#fff1d1'
const birds = '<path d="M45 52q6 -2 9 3q3 -6 9 -5M66 35q4 -1 7 3q3 -5 7 -4M215 57q5 -1 8 3q4 -6 9 -5" fill="none" stroke="#582f2c" stroke-width="1.7"/>'

// Illustration coordinates are local to the 272 × 230 print window.
function modhera(){
  return `<circle cx="136" cy="84" r="63" fill="#ffedac"/>
  <g stroke="#ffe3a0" stroke-width="1.4">${repeat(48,i=>`<path transform="rotate(${i*7.5} 136 84)" d="M136 17V-100"/>`)}</g>
  ${birds}
  <path fill="#a74927" d="M0 107Q25 78 59 116Q89 97 117 127H192Q202 89 228 105Q249 73 272 99V172H0Z"/>
  <defs><g id="shrine" fill="#692b23">
    <path d="M-78 0V-9H-70V-17H-64V-67H-71L-79 -79H79L71 -67H64V-17H70V-9H78V0Z"/>
    ${repeat(8,i=>`<g transform="translate(${i*17-60} 0)"><path fill="#ec9342" d="M-5 -16V-29H-3V-52L-8 -65H7L2 -52V-29H4V-16Z"/><path stroke="#ffdc8f" d="M-3 -28V-48M-5 -60H4M-5 -23H4M-5 -20H4"/></g>`)}
    ${repeat(7,i=>`<g transform="translate(0 ${-78-i*7}) scale(${1-i*.13} 1)"><path d="M-80 0L-65 -9H65L80 0Z"/><path stroke="#ffbf64" stroke-width="3" d="M-74 -2H74"/><path stroke="#f49443" stroke-width="3" stroke-dasharray="3 4" d="M-66 -6H66"/></g>`)}
    <path d="M-11 -125Q-2 -130 0 -146Q2 -130 11 -125Z"/>
    <path stroke="#ffbe61" stroke-width="3" d="M-74 -7H74M-68 -14H68M-69 -72H69"/>
  </g></defs>
  ${use('shrine',136,162)}${use('shrine',18,165,.47)}${use('shrine',254,165,.47)}
  <path fill="#397471" d="M0 160H272V230H0Z"/>
  <path d="M136 227L91 161H181Z" fill="#ffc875" opacity=".56"/>
  <path stroke="#ffdf94" d="${repeat(23,i=>`M${84+i*31%87} ${163+i*3}h${5+i*17%38}`)}"/>
  ${repeat(2,i=>`<g transform="translate(${272*i} 0) scale(${1-2*i} 1)">${repeat(8,j=>path(`M0 ${160+j*9}h${80-j*6}l9 5v5H0Z`,j%2?'#863927':'#f6a24f'))}</g>`)}`
}

function patan(){
  return `${birds}<circle cx="136" cy="44" r="22" fill="#fff0c3"/>
  <defs><g id="tier">
    <path fill="#143d41" d="M0 0H272V175H0Z"/>
    <path fill="#498277" d="M0 0H272L214 54H58Z"/>
    ${repeat(5,i=>path(`M${i*11} ${i*10}h${272-i*22}l-5 5H${i*11+5}Z`,'#d69c69'))}
    <g id="pillar">
      <path fill="#276059" d="M0 6H53L79 45L61 58V124L74 141V174H0Z"/>
      <path fill="#f0c28a" d="M4 8H43L60 38L39 57V128L52 143V171H4Z"/>
      <path fill="#a45a41" d="M30 50H41V130H30ZM12 57H16V120H12Z"/>
      <path stroke="#173e42" stroke-width="4" d="M0 21H56M0 36H61M0 50H46M0 61H40M0 119H39M0 129H42M0 143H55M0 158H58"/>
      <path stroke="#f1c889" stroke-width="4" stroke-dasharray="3 4" d="M39 68V114M4 151H58M7 28H60"/>
      ${use('flower',22,90,1.4)}
    </g><use href="#pillar" transform="translate(272) scale(-1 1)"/>
  </g></defs>
  ${repeat(5,i=>{const s=.64**i;return use('tier',+(136*(1-s)).toFixed(2),+(146-130*s).toFixed(2),+s.toFixed(3))})}
  <path d="M119 146V133Q136 98 153 133V146Z" fill="#102d34"/>
  ${repeat(12,i=>`<path fill="#bc734d" stroke="#553833" stroke-width=".8" d="M${121-i*11} ${146+i*i*.62}h${30+i*22}v${2+i*1.3}H${121-i*11}Z"/><path stroke="#ffdaa0" stroke-width="${1+i*.32}" d="M${121-i*11} ${146+i*i*.62}h${30+i*22}"/>`)}
  ${repeat(2,i=>`<g transform="translate(${272*i}) scale(${1-i*2} 1)">${repeat(6,j=>path(`M0 ${149+j*14}h${87-j*14}v15H0Z`,j%2?'#347369':'#16454a'))}</g>`)}`
}

function kutch(){
  return `<circle cx="207" cy="44" r="29" fill="#ffe2a1"/>
  ${repeat(31,i=>use('star',i*71%272,i*29%87+i*7%23,.22+i%3*.12))}
  <path fill="#804055" d="M0 113Q41 78 106 112T272 97V177H0Z"/>
  <path fill="#ffd1a1" d="M0 128Q165 143 272 118V230H0Z"/>
  <path fill="#c76b50" d="M0 137Q100 155 272 133V230H0Z"/>
  <path fill="#693345" d="M0 224Q154 155 272 187V230H0Z"/>
  <path fill="#322640" d="M9 202Q36 148 29 100L5 74L30 90L51 62L34 96Q33 131 70 89Q51 114 39 119L30 199Z"/>
  ${repeat(20,i=>`<ellipse cx="${i*31%79}" cy="${69+i*17%23}" rx="${12+i%9}" ry="8" fill="#322640"/>`)}
  <defs><g id="hut">
    <ellipse rx="76" ry="12" fill="#47233a"/>
    <path fill="#ffe0ab" d="M-60 -60H60V0Q0 13 -60 0Z"/>
    <path fill="#dd8b5c" d="M-60 -60H60V-40Q-18 -22 -60 -42Z"/>
    <path stroke="#9b3930" stroke-width="4" d="M-60 -10Q0 0 60 -10M-60 -46Q0 -32 60 -46" fill="none"/>
    ${repeat(11,i=>use('star',i*10-50,-45+(5-Math.abs(i-5)),.55))}
    <path fill="#44243c" stroke="#b85132" stroke-width="4" d="M-13 6V-27Q0 -36 13 -27V6Z"/>
    ${use('flower',-37,-24,1.3)}${use('flower',37,-24,1.3)}
    <path fill="#803438" d="M-76 -58Q-16 -83 0 -117Q21 -81 76 -58Q0 -38 -76 -58Z"/>
    <path stroke="#ffbf5a" stroke-width="1.6" d="${repeat(37,i=>`M0 -108Q${i*2-36} -74 ${i*4-72} ${-49-Math.round((i-18)**2/36)}`)}" fill="none"/>
    <path fill="none" stroke="#522037" stroke-width="3" d="M-46 -72Q0 -61 46 -72M-25 -88Q0 -82 25 -88"/>
    <circle cy="-112" r="4" fill="#efac43"/>
  </g></defs>
  ${use('hut',77,156,.52)}${use('hut',179,189)}
  <path d="M0 186Q100 220 272 204V230H0Z" fill="#30243d"/>
  ${repeat(16,i=>use('star',8+17*i,211+i%3*5,.45))}`
}

const prints = [modhera,patan,kutch]
const cache = new Map<string,string>()
export function stampImage(id:string){
  const i=stamps.findIndex(s=>s===id)
  if(i<0)return ''
  const cached=cache.get(id)
  if(cached)return cached
  const ink=['#782f22','#154842','#40253f'][i]
  const sky=['#ee8f36','#77b4a7','#312952'][i]
  const horizon=['#ffcd72','#ffe6aa','#fc9679'][i]
  const edge=['h4a4 4 0 0 0 8 0h4','v4a4 4 0 0 0 0 8v4','h-4a4 4 0 0 0 -8 0h-4','v-4a4 4 0 0 0 0 -8v-4']
  const outline='M0 0'+edge.map((d,j)=>d.repeat(j%2?24:20)).join('')+'Z'
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="288" viewBox="0 0 320 384">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".58" stop-color="${horizon}"/></linearGradient>
      <path id="star" d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="#ffe5a8"/>
      <g id="flower">${repeat(8,j=>`<ellipse cy="-6" rx="2.3" ry="4" fill="${ink}" transform="rotate(${j*45})"/>`)}<circle r="3.4" fill="#e3a347"/></g>
      <filter id="grain"><feTurbulence baseFrequency=".54" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
    </defs>
    ${path(outline,paper)}
    <g stroke="${ink}" fill="none"><rect x="11" y="11" width="298" height="362" stroke-width="2"/><rect x="15" y="15" width="290" height="354"/>
    <rect x="21" y="61" width="278" height="236" stroke-width="2"/><path d="M28 346H84M236 346H292"/></g>
    <svg x="24" y="64" width="272" height="230" overflow="hidden"><rect width="272" height="230" fill="url(#sky)"/>${prints[i]()}</svg>
    ${use('flower',42,38,1.35)}${use('flower',278,38,1.35)}
    <g text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-weight="bold">
      <text x="163" y="47" font-size="25" letter-spacing="6">GUJARAT</text>
      <text x="162" y="332" font-size="34" letter-spacing="4">${id.toUpperCase()}</text>
      <text x="161" y="350" font-size="11" letter-spacing="1.5">${['SUN TEMPLE','RANI KI VAV','BHUNGA HOUSE'][i]}</text>
      <text x="161" y="364" font-size="10" letter-spacing="3">KALANAKSH</text>
    </g>
    <rect x="8" y="8" width="304" height="368" filter="url(#grain)" opacity=".16" style="mix-blend-mode:multiply"/>
  </svg>`
  const image='data:image/svg+xml,'+encodeURIComponent(svg)
  cache.set(id,image)
  return image
}
