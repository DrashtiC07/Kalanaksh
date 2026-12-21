import { type CSSProperties, useLayoutEffect, useRef, useState } from 'react';

export const cuts = ['Jharokha', 'Scallop', 'Petal', 'Ripple'];

// Build each side in local coordinates so the repeats keep their pitch on long letters.
export function paperPath(w: number, h: number, cut: string) {
  const inset = 22;
  const x = w - inset, y = h - inset;
  if (cut === 'Jharokha') {
    const arch = (a: number, b: number) => w * a + ' ' + b;
    return `M22 84 Q22 58 ${arch(.17,60)} Q${arch(.15,37)} ${arch(.31,42)}
      Q${arch(.32,29)} ${arch(.40,32)} Q${arch(.47,30)} ${arch(.5,15)}
      Q${arch(.53,30)} ${arch(.60,32)} Q${arch(.68,29)} ${arch(.69,42)}
      Q${arch(.85,37)} ${arch(.83,60)} Q${x} 58 ${x} 84 V${y-35}
      q-36 0 -36 35 H58 q0 -35 -36 -35 Z`;
  }
  const radius = cut === 'Petal' ? 42 : 13;
  const points = [[x-radius,inset],[x,y-radius],[inset+radius,y],[inset,inset+radius]];
  let d = `M${inset+radius} ${inset}`;
  points.forEach(([endX,endY], i) => {
    const u = [1,0,-1,0][i], v = [0,1,0,-1][i];
    const length = (i%2 ? h : w) - 2*(inset+radius);
    const n = Math.max(1,Math.round(length/(cut==='Ripple'?75:27)));
    const at = (along:number, depth:number) => 
      [endX + u*along - v*depth, endY + v*along + u*depth].join(' ');
    for(let j=0;j<n;j++) {
      const pos = (t:number,depth:number) => at(length*((j+t)/n-1),depth);
      d += cut==='Ripple' ? `C${pos(.35,-26)} ${pos(.65,26)} ${pos(1,0)}`
        : cut==='Petal' ? `Q${pos(.5,4)} ${pos(1,0)}`
        : `Q${pos(.5,-18)} ${pos(1,0)}`;
    }
    d += cut==='Petal' ? `q` + [u*4-v*25,v*4+u*25,u*18-v*18,v*18+u*18].join(' ') +
      ` Q${at(10,38)} ${at(radius,radius)}` : `Q${at(radius,0)} ${at(radius,radius)}`;
  });
  return d+'Z';
}

export function Paper({cut}:{cut:string}) {
  const ref = useRef<SVGSVGElement>(null);
  const [path,setPath] = useState('');
  useLayoutEffect(()=>{
    const svg = ref.current!;
    const measure = () => setPath(paperPath(svg.clientWidth,svg.clientHeight,cut));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    return ()=>observer.disconnect();
  },[cut]);
  return <svg ref={ref} className="paper-cut" aria-hidden="true">
    <path d={path} stroke="#673713" strokeWidth="6" />
    <path d={path} stroke="#efcf85" strokeWidth="4" fill="#fff9e8"/>
    <path d={path} stroke="#aa7937" strokeWidth="1" fill="none"/>
    <path d={path} stroke="#fff2bd" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1 5" fill="none"/>
  </svg>;
}

export const papers = {
  Burgundy: '#852435', 'Dusty rose': '#d99c98', Sage: '#829781',
  Indigo: '#334870', Ivory: '#eee0bf',
};

export const waxes = {
  'Wine red': ['#500b18','#aa2536','#f69478'],
  'Antique gold': ['#603111','#be812f','#ffecad'],
  Champagne: ['#895630','#e8c58c','#fff6dd'],
  'Rose gold': ['#79312a','#d78370','#ffdac5'],
};
export const emblems = ['Lotus','Heart','Peacock','Initials'];

export function Emblem({kind, initials}:{kind:string; initials:string}) {
  if (kind === 'Heart') return <path d="M60 88C49 75 27 65 31 47C34 33 52 30 60 46C68 30 86 33 89 47C93 65 71 75 60 88Z"/>;
  if (kind === 'Initials' && initials) return <text x="60" y="72" textAnchor="middle" fontFamily="Georgia,serif" fontSize="36" fontStyle="italic">{initials}</text>;
  if (kind === 'Peacock') return <>
    {[-75,-50,-25,0,25,50,75].map(angle=>
      <path key={angle} transform={'rotate('+angle+' 60 65)'} fillRule="evenodd"
        d="M60 61Q46 33 60 27Q74 33 60 61M60 46Q69 34 60 32Q51 34 60 46"/>)}
    <path d="M38 61Q53 65 56 79Q63 83 67 75Q67 71 60 69Q52 65 59 58L54 54L62 55Q67 53 65 60Q61 64 69 68Q78 73 70 82Q57 97 38 61"/>
  </>;
  return <path d="M60 72Q38 58 60 32Q82 58 60 72ZM52 71Q31 67 31 47Q43 49 46 54Q46 64 52 71ZM68 71Q89 67 89 47Q77 49 74 54Q74 64 68 71ZM27 62Q38 77 57 75Q38 85 27 62ZM93 62Q82 77 63 75Q82 85 93 62ZM55 82L60 78L65 82L60 88Z"/>;
}

type Finish = { wax:keyof typeof waxes; emblem:string; initials:string };

function WaxSeal({wax,emblem,initials}:Finish) {
  const [dark,base,light] = waxes[wax];
  return <svg className="wax" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <linearGradient id="wax-rim" x2=".65" y2="1">
        {[dark,light,base,dark,base,dark].map((color,i)=>
          <stop key={i} offset={i/5} stopColor={color}/>)}
      </linearGradient>
      <radialGradient id="wax-face" cx=".6" cy=".8" r=".85">
        <stop stopColor={light}/><stop offset=".18" stopColor={base}/><stop offset=".79" stopColor={base}/><stop offset="1" stopColor={dark}/>
      </radialGradient>
      <linearGradient id="wax-gold" x2=".45" y2="1">
        <stop stopColor="#fff1b9"/><stop offset=".45" stopColor="#d99b56"/><stop offset=".7" stopColor="#ffdb8a"/><stop offset="1" stopColor="#bf783a"/>
      </linearGradient>
      <g id="wax-mark"><Emblem kind={emblem} initials={initials}/></g>
    </defs>
    <defs><g id="letter-wax-piece">
    <path fill="url(#wax-rim)" stroke={dark} strokeWidth="2" d="M56 5C73 2 82 12 93 16S105 33 111 43S110 61 113 72S100 91 96 99S73 109 66 114S47 110 36 108S18 99 15 89S2 74 6 61S5 42 13 35S22 16 33 15S46 6 56 5Z"/>
    <circle cx="60" cy="60" r="47" fill="url(#wax-face)" stroke="url(#wax-rim)" strokeWidth="5"/>
    <circle cx="60" cy="60" r="43" fill="none" stroke={light} strokeOpacity=".68" strokeWidth="1.4"/>
    <circle cx="60" cy="60" r="36" fill="none" stroke={dark} strokeOpacity=".7"/>
    <circle cx="60" cy="61" r="36" fill="none" stroke={light} strokeOpacity=".42"/>
    <circle cx="60" cy="60" r="40" fill="none" stroke={light} strokeWidth="1.6" strokeDasharray="1 4" strokeLinecap="round"/>
    <use href="#wax-mark" y="1.8" fill={light}/>
    <use href="#wax-mark" y="-1" fill={dark} stroke={dark} strokeWidth="1.3"/>
    <use href="#wax-mark" fill={wax==='Wine red' ? 'url(#wax-gold)' : dark}/>
    <path d="M19 38Q29 19 50 15M75 108Q94 102 101 87" stroke="#ffe1b2" opacity=".5" fill="none" strokeWidth="2" strokeLinecap="round"/>
    </g>
    </defs><use className="wax-first" href="#letter-wax-piece"/>
    <use className="wax-other" href="#letter-wax-piece"/>
  </svg>;
}

// A stitched diamond with a small reflective centre, repeated at the desk corners.
export function TextileCorners() {
  return <div className="textile-corners" aria-hidden="true">
    {[0,90,180,270].map(angle=><svg key={angle} viewBox="0 0 88 88" style={{transform:'rotate('+angle+'deg)'}}>
      <path d="M3 76V3H76M9 69V9H69" fill="none" stroke="currentColor" strokeWidth=".9"/>
      <path d="M6 75V6H75" stroke="currentColor" fill="none" strokeDasharray="2 3"/>
      {['','matrix(0 1 1 0 0 0)'].map(t=><g key={t} transform={t}>
        <path d="M28 10l10 10 10-10 6 6 6-6" fill="none" stroke="currentColor"/>
        <path d="M34 10l4 5 4-5M50 10l4 3 3-3" fill="var(--accent)"/>
        <circle cx="38" cy="24" r="1.8" fill="currentColor"/>
        <path d="M68 6l7-3 9 3-9 3Z" fill="currentColor"/>
      </g>)}
      <path fill="#973e40" stroke="#cc9951" d="M4 18L18 4l14 14-14 14Z"/>
      <path fill="#214e54" stroke="#ffe4ac" d="M10 10h16v16H10Z"/>
      <circle cx="18" cy="18" r="5" fill="#e7cf98" stroke="#c49454"/>
      <path fill="#fff8e4" d="M14 19Q13 13 21 14Z"/>
      <path fill="currentColor" d="M27 27Q35 26 37 37Q26 35 27 27"/>
    </svg>)}
  </div>;
}

export function Letterhead({foot=false}:{foot?:boolean}) {
  return <svg className={foot?'letter-finial':'letter-crest'} viewBox="0 0 156 34" aria-hidden="true">
    {[1,-1].map(dir=><g key={dir} transform={'translate(78 0) scale('+dir+' 1)'}>
      <path d="M13 21Q28 11 39 18T72 17M19 18Q37 29 56 21" fill="none" stroke="#b17b35" strokeWidth="1"/>
      <path d="M24 16Q27 7 37 9Q32 16 24 16M38 17Q46 10 52 16Q45 19 38 17M33 23Q42 22 44 28Q34 27 33 23" fill="#66784e"/>
      <path d="M54 19l4-5 4 5-4 3Z" fill="#a63e45"/>
      <circle cx="72" cy="17" r="1.6" fill="#ac7330"/>
    </g>)}
    <g transform="translate(78 22)" stroke="#ac7330" strokeWidth=".7">
      {[-66,-33,0,33,66].map(a=><path key={a} transform={'rotate('+a+')'} fill={a===0?'#9e3443':'#cf6562'} d="M0 1Q-8 -6 0 -16Q8 -6 0 1Z"/>)}
      <path d="M-14 -3Q0 6 14 -3Q0 10 -14 -3Z" fill="#c59344"/>
      <path d="M0 5l2 2-2 3-2-3Z" fill="#215856"/>
    </g>
  </svg>;
}

function Thread({colour}:{colour:string}) {
  return <svg className="seal-thread" viewBox="0 0 160 126" aria-hidden="true">
    <defs>
      <linearGradient id="thread-metal">
        <stop stopColor="#96551d"/><stop offset=".36" stopColor="#fff1a8"/>
        <stop offset=".72" stopColor="#dca64b"/><stop offset="1" stopColor="#71431a"/>
      </linearGradient>
    </defs>
    {['M83 14C77 59 37 40 43 78','M72 18C79 61 121 50 113 66'].map(d=>
      <g key={d} fill="none">
        <path d={d} stroke="#7c4118" strokeWidth="4.5"/>
        <path d={d} stroke="#ffdb80" strokeWidth="3"/>
        <path d={d} stroke="#995524" strokeWidth="2.5" strokeDasharray="1 2.8"/>
      </g>)}
    {['translate(43 78) rotate(10)','translate(113 66) rotate(-24)'].map(t=>
      <g key={t} transform={t}>
        <path d="M-4 8Q-5 27 -12 36Q0 42 12 36Q5 27 4 8Z" fill={colour} stroke="#865227"/>
        {[-3,-2,-1,0,1,2,3].map(i=><path key={i} d={'M'+i+' 10 Q'+i*1.4+' 25 '+i*3.6+' '+(38-Math.abs(i))} fill="none" stroke={i%2?'#ffe095':'#522015'} opacity=".75"/>)}
        <circle r="5" fill="url(#thread-metal)"/>
        <path d="M-4 5H4L6 13H-6Z" fill="url(#thread-metal)" stroke="#885524"/>
      </g>)}
  </svg>;
}

export function PressedFlowers() {
  return <svg className="pressed" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <linearGradient id="letter-leaf" x2="1" y2=".45">
        <stop stopColor="#344c38"/><stop offset=".55" stopColor="#798550"/><stop offset="1" stopColor="#acb572"/>
      </linearGradient>
      <linearGradient id="letter-petal" x2=".35" y2="1">
        <stop stopColor="#f6bb9d"/><stop offset=".5" stopColor="#cb5c61"/><stop offset="1" stopColor="#892842"/>
      </linearGradient>
    </defs>
    <path d="M13 92Q47 59 51 20M23 81Q68 64 81 44M34 66L23 42" fill="none" stroke="#877740" strokeWidth="1.6"/>
    <path fill="url(#letter-leaf)" d="M29 74Q1 68 10 46Q24 53 29 74M42 52Q48 32 71 29Q65 45 42 52M47 70Q72 80 91 61Q72 59 47 70"/>
    <path d="M14 54L29 74M42 52L64 35M47 70L82 64" stroke="#d7b35b"/>
    {[[50,20,1],[23,40,.65],[80,43,.8]].map(([x,y,r])=>
      <g key={x} transform={'translate('+x+' '+y+') scale('+r+')'}>
        {Array.from({length:7},(_,i)=><path key={i} transform={'rotate('+i*51.43+')'}
          d="M0 0Q-14 -14 -4 -18Q0 -16 4 -19Q13 -12 0 0" fill="url(#letter-petal)" opacity=".92" stroke="#932e45" strokeWidth=".6"/>)}
        {Array.from({length:7},(_,i)=><path key={i} transform={'rotate('+i*51.43+')'}
          d="M0 -5L0 -15M0 -6L3 -12M0 -6L-3 -12" stroke="#ffd8a6" opacity=".55" strokeWidth=".65"/>)}
        <circle r="5" fill="#823928"/><circle r="4" stroke="#ffcf6e" strokeDasharray="1 2" strokeWidth="3"/>
      </g>)}
  </svg>;
}

const flaps: Record<string,string> = {
  Jharokha: 'M0 0H1C.88 .17 .86 .29 .72 .36S.58 .57 .5 .60C.42 .57 .42 .43 .28 .36S.12 .17 0 0',
  Petal: 'M0 0H1Q.97 .28 .76 .28Q.75 .49 .5 .58Q.25 .49 .24 .28Q.03 .28 0 0',
  Ripple: 'M0 0H1C.9 .5 .82 .18 .69 .4S.56 .48 .5 .59C.44 .48 .44 .62 .31 .4S.1 .5 0 0',
  Scallop: 'M0 0H1' + Array.from({length:16}, (_,i) => {
    const y = (x:number) => .56 * (1 - Math.abs(8-x)/8);
    return `Q${1-(i+.5)/16} ${y(i+.5)+.073} ${1-(i+1)/16} ${y(i+1)}`;
  }).join(''),
};

export function CutSample({cut}:{cut:string}) {
  return <svg viewBox="0 0 80 44" aria-hidden="true">
    <rect width="80" height="44" rx="3" fill="#e2c09d"/>
    <path d="M0 0L40 27L80 0V44L40 20L0 44Z" fill="#b68169"/>
    <path d={flaps[cut]} transform="scale(80 50)" fill="#8c263b"/>
    <circle cx="40" cy="28" r="5" fill="#f9d893" stroke="#9b6b35"/>
  </svg>;
}

type MailProps = Finish & {
  fabric:string; cut:string; paper:keyof typeof papers; opening:boolean; open:()=>void;
};

export function Envelope({fabric,cut,paper,opening,open,...finish}:MailProps) {
  return <button className="fabric-mail" style={{'--fabric':fabric || 'none','--stock':papers[paper]} as CSSProperties}
    aria-label="Open letter" aria-busy={opening} onClick={open}>
    <svg aria-hidden="true" width="0" height="0">
      <clipPath id="letter-flap" clipPathUnits="objectBoundingBox">
        <path d={flaps[cut]}/>
      </clipPath>
    </svg>
    <span className="mail-lining"/>
    <span className="mail-note"/>
    <span className="mail-sides"/>
    <span className="mail-pocket"/>
    <span className="mail-flap"><span className="mail-inside"/></span>
    <Thread colour={papers[paper]}/>
    <WaxSeal {...finish}/>
  </button>;
}
