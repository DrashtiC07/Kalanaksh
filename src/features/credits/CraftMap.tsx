import { PatternThumbnail } from '../../components/PatternThumbnail';
import { regions } from '../../shared/craftCatalog';
import { outline } from './gujarat';
import './craftMap.css';

type Region = typeof regions[number];
// Broad area markers, not village locations or district boundaries.
const markers = {
  'Kutch': ['ajrakh', 21, 23],
  'Saurashtra': ['bandhani', 38, 59],
  'North Gujarat': ['patola', 62, 13],
  'Central Gujarat': ['sodagari', 79, 40],
  'South Gujarat': ['zardozi', 81, 74],
} as const;

export function CraftMap({ region, select }: { region?: Region; select: (value?: Region) => void }) {
  const sample = region ? markers[region][0] : 'patola';
  return <div className="craft-atlas" role="group" aria-label="Filter crafts by region of Gujarat">
    <div className="atlas-fabric" aria-hidden="true">
      <PatternThumbnail id={sample} className="atlas-print" scale={.56} eager/>
    </div>
    <svg aria-hidden="true" viewBox="-10 -8 486 388">
      <defs>
        <clipPath id="atlas-shape" clipPathUnits="objectBoundingBox">
          <path d={outline} transform="scale(.002057613 .00257732) translate(10 8)"/>
        </clipPath>
        <clipPath id="atlas-seam"><path d={outline}/></clipPath>
      </defs>
      <path d={outline} fill="none" stroke="currentColor" strokeWidth="1.5"/>
      <g clipPath="url(#atlas-seam)" fill="none">
        <path d={outline} stroke="currentColor" strokeWidth="10" strokeDasharray="4 4" opacity=".65"/>
        <path d={outline} stroke="var(--bg-page)" strokeWidth="6"/>
      </g>
      <g transform="translate(44 282)" stroke="currentColor" fill="none">
        <circle r="22" strokeDasharray="1 3"/><circle r="17"/>
        {[0,90,180,270].map(a=><g key={a} transform={'rotate('+a+')'}>
          <path d="M0 0Q-13-10 0-30Q13-10 0 0Z"/>
          <path d="M0 0Q-13-10 0-30Z" fill="currentColor"/>
          <path d="M0 0L12-16 16-12Z" fill="#b28a4a" stroke="none"/>
        </g>)}
        <circle r="4" fill="#b28a4a"/>
        <text y="-37" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="serif" fontSize="14">N</text>
      </g>
    </svg>
    {regions.map(name=>{
      const [id,x,y] = markers[name];
      return <button key={name} style={{left:x+'%',top:y+'%'}}
        aria-pressed={region===name} aria-controls="craft-results" onClick={()=>select(name===region?undefined:name)}>
        <span className="atlas-name"><PatternThumbnail className="atlas-thread" id={id} scale={.22} eager/>{name}</span>
      </button>;
    })}
  </div>;
}
