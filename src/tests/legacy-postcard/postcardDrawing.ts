import { stickersAllowed } from './postcardAssets';
﻿import { motifLayers } from './motifBlending';
import { contrastInk } from '../../features/studio/exportPresets';

export const PAINTED_ART = true;
export type PostcardStyle = 'Swatch Stack' | 'Vector Jharokha' | 'Pink Jharokha' | 'Blue Haveli' | 'Sage Garden' | 'Rajhans' | 'Golden Corners' | 'Midnight Lotus';
export const postcardStyles: PostcardStyle[] = PAINTED_ART ? ['Pink Jharokha', 'Blue Haveli', 'Sage Garden', 'Rajhans', 'Golden Corners', 'Midnight Lotus', 'Swatch Stack', 'Vector Jharokha'] : ['Swatch Stack', 'Vector Jharokha'];
export const papers = { 'Peach': '#FBE4D6', 'Lotus Pink': '#F8D9E0', 'Garden Sage': '#CBD6BE', 'Rajhans Ivory': '#FFF8EE', 'Lotus Midnight': '#172044', Cream: '#f8f1df', Sandstone: '#e3ceb0', Indigo: '#243754', Kumkum: '#8d293b', 'Aqua & Marigold': '#E4F3F0', Mehendi: '#F6F0DF', 'Rani Pink': '#FBE4E4', 'Lilac & Zari': '#ECE4F6', 'Midnight Zari': '#151F3A', 'Cloud Dancer': '#F3F2EE' } as const;
export type PaperName = keyof typeof papers;
export type Motifs = Record<string, ImageBitmap>;
const motifsByStyle: Record<PostcardStyle, string[]> = { 'Swatch Stack': [], 'Vector Jharokha': [],
  'Pink Jharokha': ['gate-2', 'lotus-2', 'lotus-4', 'swan-1'],
  'Blue Haveli': ['gate-1', 'lotus-5', 'swan-3'],
  'Sage Garden': ['lotus-1', 'lotus-3'],
  'Rajhans': ['gate-2', 'lotus-1', 'swan-1'],
  'Golden Corners': ['lotus-4', 'swan-2'],
  'Midnight Lotus': ['gate-1', 'lotus-2', 'swan-2'],
};
const motifCache = new Map<string, Promise<ImageBitmap | null>>();
export const defaultFrames: Record<PostcardStyle, string> = { 'Swatch Stack':'gate-1', 'Vector Jharokha':'gate-1', 'Pink Jharokha':'gate-5', 'Blue Haveli':'gate-1', 'Sage Garden':'gate-3', 'Rajhans':'gate-2', 'Golden Corners':'gate-4', 'Midnight Lotus':'gate-1' };
export async function loadPostcardMotifs(style: PostcardStyle, frame = 'auto'): Promise<Motifs> {
  if (!PAINTED_ART || style === 'Swatch Stack' || style === 'Vector Jharokha') return {};
  const gate = frame === 'auto' ? defaultFrames[style] : frame;
  const entries = await Promise.all([gate, ...motifsByStyle[style].filter(name => !name.startsWith('gate'))].map(async name => {
    if (!motifCache.has(name)) motifCache.set(name, fetch(`${import.meta.env.BASE_URL}postcard/motifs/${name}.webp`).then(response => { if (!response.ok) throw new Error('Missing motif'); return response.blob(); }).then(blob => createImageBitmap(blob)).catch(() => null));
    return [name, await motifCache.get(name)!] as const;
  }));
  return Object.fromEntries(entries.filter((entry): entry is readonly [string, ImageBitmap] => entry[1] !== null));
}

const openingCache = new WeakMap<ImageBitmap, { left:number; top:number; width:number; height:number }>();
export function gateOpening(bitmap: ImageBitmap) {
  const hit=openingCache.get(bitmap); if(hit) return hit;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192;const ctx=canvas.getContext('2d')!;ctx.drawImage(bitmap,0,0,192,192);const pixels=ctx.getImageData(0,0,192,192).data;const visited=new Uint8Array(192*192);const queue=new Int32Array(192*192);let head=0,tail=0;const start=96*192+96;queue[tail++]=start;visited[start]=1;let minX=192,minY=192,maxX=0,maxY=0;
  while(head<tail){const point=queue[head++],x=point%192,y=Math.floor(point/192);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);for(const next of [x>0?point-1:-1,x<191?point+1:-1,y>0?point-192:-1,y<191?point+192:-1])if(next>=0&&!visited[next]&&pixels[next*4+3]<32){visited[next]=1;queue[tail++]=next;}}
  // Find an axis-aligned rectangle of transparent, centre-connected pixels.
  let best={left:.4,top:.4,width:.2,height:.2}, bestArea=0;
  for(let top=35;top<=96;top++) { let lo=0,hi=191; for(let bottom=top;bottom<175;bottom++) { let l=96,r=96;const row=bottom*192;if (!visited[row+96]) break;while(l>0 && visited[row+l-1])l--;while(r<191 && visited[row+r+1])r++;lo=Math.max(lo,l);hi=Math.min(hi,r);if(bottom>=96 && hi-lo>8){const area=(hi-lo)*(bottom-top);if(area>bestArea){bestArea=area;best={left:(lo+4)/192,top:(top+4)/192,width:Math.max(1,hi-lo-8)/192,height:Math.max(1,bottom-top-8)/192};}} } }
  openingCache.set(bitmap,best);return best;
}
const thumbCache=new Map<string,Promise<string>>();
export function gateThumbnail(name:string) { if(!thumbCache.has(name)) thumbCache.set(name,fetch(`${import.meta.env.BASE_URL}postcard/motifs/${name}.webp`).then(r=>r.blob()).then(blob=>createImageBitmap(blob,{resizeWidth:96,resizeHeight:96,resizeQuality:'high'})).then(bitmap=>{const c=document.createElement('canvas');c.width=c.height=96;c.getContext('2d')!.drawImage(bitmap,0,0);bitmap.close();return c.toDataURL('image/webp');}).catch(()=>''));return thumbCache.get(name)!; }

export type DrawingOptions = { style: PostcardStyle; paper: PaperName; headline: string; small: string; monogram: string; region: string; craftName: string; story: string; footer: boolean; tilt: boolean; back: boolean; position: string; font: string; accent: string; glitter: 'Off' | 'Soft' | 'Rich'; patternEnabled: boolean; stickerCount: 'Off' | 'Few' | 'More'; strength: number; seed: number; frame: string };

/** Wrap to two lines, shrinking until each line fits the available width. */
export function fitLines(text: string, maxWidth: number, measure: (text: string, size: number) => number, initial = 100) {
  let size=initial, lines:string[]=[];
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, {granularity:'grapheme'}) : null;
  const wrap=()=>{ const result=['']; for(const word of text.split(/\s+/).filter(Boolean)){ let i=result.length-1;const combined=(result[i]+' '+word).trim(); if(measure(combined,size)<=maxWidth){result[i]=combined;continue;} if(result[i])result.push(''); const clusters=segmenter ? Array.from(segmenter.segment(word), item=>item.segment) : Array.from(word); for(const cluster of clusters){i=result.length-1;if(result[i] && measure(result[i]+cluster,size)>maxWidth)result.push('');result[result.length-1]+=cluster;} } return result; };
  while(size>=24){lines=wrap();if(lines.length<=2 && lines.every(line=>measure(line,size)<=maxWidth))return {size,lines,overflow:false};size-=2;}
  return {size:24,lines,overflow:true};

}

let grain: HTMLCanvasElement | undefined;
function paperGrain() {
  if (grain) return grain;
  grain = document.createElement('canvas'); grain.width = grain.height = 64;
  const g = grain.getContext('2d')!; let seed = 413;
  for (let i = 0; i < 500; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; g.fillStyle = seed % 2 ? '#000' : '#fff'; g.fillRect(seed % 64, (seed >>> 8) % 64, 1, 1); }
  return grain;
}

export function intersectsLabel(x: number, y: number, size: number, left: number, top: number, width: number, height: number) { return x < left + width + 16 && x + size > left - 16 && y < top + height + 16 && y + size > top - 16; }

export function portraitCardRect(width: number, height: number) {
  const size = width * .86;
  return { x: (width - size) / 2, y: height * .47 - size / 2, size };
}

export function drawPostcard(canvas: HTMLCanvasElement, image: HTMLImageElement, o: DrawingOptions, motifs: Motifs = {}, stickers: HTMLImageElement[] = []) {
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
  const w = canvas.width, h = canvas.height; ctx.clearRect(0, 0, w, h);
  if (h / w > 1.15) {
    const paper = papers[o.paper], rect = portraitCardRect(w, h);
    const rgb = [1, 3, 5].map(i => parseInt(paper.slice(i, i + 2), 16));
    const tone = (factor: number) => `rgb(${rgb.map(v => Math.round(v * factor)).join(',')})`;
    ctx.fillStyle = tone(.86); ctx.fillRect(0, 0, w, h);
    const liner = ctx.createPattern(image, 'repeat');
    if (liner) {
      liner.setTransform(new DOMMatrix().scale(w / (7 * image.naturalWidth)));
      ctx.save(); ctx.fillStyle = liner; ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tone(.72); ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = .48; ctx.fillStyle = tone(.86); ctx.fillRect(0, 0, w, h); ctx.restore();
    }
    const vignette = ctx.createRadialGradient(w/2,h/2,w*.2,w/2,h/2,h*.65);
    vignette.addColorStop(0,'#0000'); vignette.addColorStop(1,'#00000014'); ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#d4af37';ctx.lineWidth=Math.max(1,w/1080);ctx.strokeRect(w*.03,h*.03,w*.94,h*.94);
    const card=document.createElement('canvas'); card.width=card.height=Math.round(rect.size);
    drawPostcard(card,image,o,motifs,stickers);
    const angle=((o.seed % 2001)/2000*2-1)*Math.PI/150;
    ctx.save();ctx.translate(w/2,rect.y+rect.size/2);ctx.rotate(angle);
    ctx.shadowColor='#00000029';ctx.shadowBlur=w*28/1080;ctx.shadowOffsetX=w*6/1080;ctx.shadowOffsetY=w*10/1080;ctx.drawImage(card,-rect.size/2,-rect.size/2,rect.size,rect.size);
    ctx.shadowColor='#0000004d';ctx.shadowBlur=w*3/1080;ctx.shadowOffsetX=w*2/1080;ctx.shadowOffsetY=w*3/1080;ctx.drawImage(card,-rect.size/2,-rect.size/2,rect.size,rect.size);ctx.restore();
    const ornamentY=rect.y-w*.075;ctx.strokeStyle='#d4af37';ctx.lineWidth=Math.max(1,w/1080);ctx.beginPath();ctx.moveTo(w*.39,ornamentY);ctx.lineTo(w*.61,ornamentY);ctx.stroke();
    if(o.footer){ctx.fillStyle=contrastInk(tone(.86));ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.round(w*.022)}px "Cormorant Garamond",serif`;ctx.fillText('KALANAKSH.VERCEL.APP',w/2,Math.min(h*.87,rect.y+rect.size+w*.08));}
    return;
  }
  // Preserve every drawn object's aspect ratio; extend the surrounding liner for non-square formats.
  const unit=Math.min(w,h)/1080; ctx.save(); ctx.fillStyle=papers[o.paper];ctx.fillRect(0,0,w,h);
  if (o.patternEnabled && !o.back) { const liner=ctx.createPattern(image,'repeat'); if(liner) { liner.setTransform(new DOMMatrix().scale(Math.min(w,h)/(7*image.naturalWidth)));ctx.globalAlpha=o.strength;ctx.fillStyle=liner;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1; } }
  ctx.translate((w-1080*unit)/2,(h-1080*unit)/2);ctx.scale(unit,unit); const verticalExtra=Math.max(0,(h/unit-1080)*.39);
  const paper = papers[o.paper], ink = contrastInk(paper), repeat = ctx.createPattern(image, 'repeat'); if (!repeat) throw new Error('Pattern unavailable');
  if ((o.style === 'Swatch Stack' || o.style === 'Vector Jharokha') && !o.back) {
    ctx.fillStyle=paper;ctx.fillRect(0,0,1080,1080);ctx.save();ctx.translate(540,500);
    if(o.style==='Swatch Stack') { for(const [x,y,angle] of [[-260,-170,-.12],[0,-160,.07],[250,-140,-.035]]) {ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.shadowColor='#0003';ctx.shadowBlur=18;ctx.shadowOffsetY=8;ctx.fillStyle=repeat;ctx.fillRect(-185,-230,370,460);ctx.shadowColor='transparent';ctx.strokeStyle='#fff9';ctx.setLineDash([10,8]);ctx.strokeRect(-168,-213,336,426);ctx.restore();} }
    else {ctx.strokeStyle='#b99a4a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-360,360);ctx.lineTo(-360,-100);ctx.bezierCurveTo(-360,-330,-100,-380,0,-445);ctx.bezierCurveTo(100,-380,360,-330,360,-100);ctx.lineTo(360,360);ctx.closePath();ctx.stroke();}
    ctx.fillStyle='#fff9ec';ctx.shadowColor='#0003';ctx.shadowBlur=18;ctx.shadowOffsetY=8;ctx.fillRect(-350,-115,700,300);ctx.shadowColor='transparent';ctx.strokeStyle='#b99a4a';ctx.strokeRect(-336,-101,672,272);ctx.strokeRect(-330,-95,660,260);
    const value=o.headline || 'Happy Navratri';const family=/[\u0a80-\u0aff]/.test(value)?(o.font==='festive'?'Kumar One':'Rasa'):'Cormorant Garamond';const measure=(t:string,n:number)=>{ctx.font=`${n}px "${family}"`;return ctx.measureText(t).width};const fitted=fitLines(value,600,measure,100);ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#46313a';ctx.font=`${fitted.size}px "${family}"`;fitted.lines.forEach((line,i)=>ctx.fillText(line,0,(i-(fitted.lines.length-1)/2)*fitted.size*1.1,600));if(o.small){ctx.font=`30px "${family}"`;ctx.fillText(o.small.toUpperCase(),0,130,600);}ctx.restore();if(o.footer){ctx.fillStyle='#46313a';ctx.font='22px serif';ctx.textAlign='center';ctx.fillText('kalanaksh.vercel.app',540,1020);}ctx.restore();return;
  }
  ctx.fillStyle=paper; ctx.fillRect(0,0,1080,1080);
  ctx.globalAlpha=.035; ctx.fillStyle=ctx.createPattern(paperGrain(),'repeat')!; ctx.fillRect(0,0,1080,1080); ctx.globalAlpha=1;
  const washes = o.style === 'Midnight Lotus' ? ['#26346B','#EBC4C8'] : ['#B7C6A8','#EFB9C7'];
  ctx.save(); ctx.globalCompositeOperation='multiply';
  for (const [x,y,r,c] of [[120,180,300,0],[910,100,280,1],[80,920,340,1],[960,930,310,0]] as const) { const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,washes[c]+'88'); g.addColorStop(1,washes[c]+'00'); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2); } ctx.restore();
  if (!o.back && o.patternEnabled) { const scale=1080/(7*image.naturalWidth); repeat.setTransform(new DOMMatrix().scale(scale)); ctx.globalAlpha=o.strength; ctx.fillStyle=repeat; ctx.fillRect(0,0,1080,1080); ctx.globalAlpha=1; }
  ctx.save();ctx.shadowColor='#0003';ctx.shadowBlur=20;ctx.shadowOffsetY=12;ctx.fillStyle=paper;ctx.fillRect(130,82-verticalExtra,820,908+verticalExtra*2);ctx.restore(); if(verticalExtra>0 && o.patternEnabled){ctx.save();ctx.globalAlpha=.4;ctx.fillStyle=repeat;ctx.fillRect(155,110-verticalExtra,770,40);ctx.fillRect(155,930+verticalExtra,770,40);ctx.restore();}
  if (o.back) {
    const dark=contrastInk(paper)==='#ffffff'; const textInk=dark ? '#fff5e4' : '#462a37';
    ctx.fillStyle=repeat; ctx.fillRect(130,82,820,90); ctx.fillStyle=paper;ctx.fillRect(130,172,820,818); ctx.fillStyle=textInk;ctx.textAlign='left';ctx.textBaseline='top';
    const hasGujarati=/[\u0a80-\u0aff]/.test(o.craftName+o.story+o.region); const body=hasGujarati?'Rasa':'Cormorant Garamond';
    const measure=(text:string,size:number)=>{ctx.font=`${hasGujarati?'500':'600'} ${size}px "${body}"`;return ctx.measureText(text).width;};
    const title=fitLines(o.craftName,390,measure,64); let y=215;
    ctx.font=`${hasGujarati?'500':'600'} ${title.size}px "${body}"`;title.lines.forEach(line=>{ctx.fillText(line,170,y);y+=title.size*1.15;}); y+=24;
    ctx.font=`${hasGujarati?'500':'600'} 24px "${body}"`;ctx.fillText(o.region.toUpperCase(),170,y,390);y+=44; ctx.strokeStyle='#b89b58';ctx.beginPath();ctx.moveTo(170,y);ctx.lineTo(300,y);ctx.stroke();y+=24;
    let fontSize=30, lines:string[]=[];const wrap=()=>{const result=[''];for(const word of o.story.split(/\s+/)){const i=result.length-1;const test=(result[i]+' '+word).trim();if(result[i] && measure(test,fontSize)>390)result.push(word);else result[i]=test;}return result;};
    do {lines=wrap();if(lines.length<=5)break;fontSize-=2;} while(fontSize>=18);
    ctx.font=`${hasGujarati?'500':'600'} ${fontSize}px "${body}"`;for(const line of lines.slice(0,5)){ctx.fillText(line,170,y,390);y+=fontSize*1.3;}
    ctx.strokeStyle='#b89b58';ctx.strokeRect(150,195,430,Math.min(655,y-195+25));ctx.strokeRect(155,200,420,Math.min(645,y-195+15));
    ctx.fillStyle=repeat;ctx.fillRect(690,235,170,170);ctx.strokeRect(685,230,180,180);ctx.beginPath();ctx.arc(700,380,80,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(700,380,70,0,Math.PI*2);ctx.stroke();ctx.fillStyle=textInk;ctx.font='italic 600 18px "Cormorant Garamond"';ctx.fillText('KALANAKSH',655,380);ctx.fillText(String(new Date().getFullYear()),675,405);
    for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(620,610+i*60);ctx.lineTo(880,610+i*60);ctx.stroke();}if(o.footer){ctx.textAlign='center';ctx.font='italic 600 22px "Cormorant Garamond"';ctx.fillText('KALANAKSH.VERCEL.APP',540,950);}ctx.restore();return;
  }
  const gold=ctx.createLinearGradient(150,100,900,900); ['#F6E3A6','#D4AF37','#A67C00','#F6E3A6'].forEach((c,i)=>gold.addColorStop(i/3,c));
  const names=motifsByStyle[o.style];
  const paint=(name:string,x:number,y:number,w:number,h:number) => { const image=motifs[name]; if(!image) return false; const dark=contrastInk(paper)==='#ffffff';const layers=motifLayers(image,paper,name.startsWith('swan'),dark);const px=layers.padding*w/image.width,py=layers.padding*h/image.height;ctx.save();ctx.globalCompositeOperation=dark?'screen':'multiply';ctx.globalAlpha=.18;ctx.drawImage(layers.shadow,x-px+5,y-py+6,w+px*2,h+py*2);ctx.restore();ctx.drawImage(layers.art,x,y,w,h);return true; };
  const gate=o.frame === 'auto' ? defaultFrames[o.style] : o.frame; if(!o.back && gate) paint(gate, 160, 112, 760, 800);
  ctx.strokeStyle=gold; ctx.lineWidth=2; ctx.strokeRect(140,92,800,888);
  // Original canvas line-art fallbacks when illustrated motif assets are unavailable.
  const lotus=(x:number,y:number,scale:number)=>{ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.shadowColor='#5f735544';ctx.shadowBlur=10;ctx.fillStyle='#78916f';ctx.beginPath();ctx.ellipse(0,30,95,28,-.2,0,Math.PI*2);ctx.fill();for(let i=-2;i<=2;i++){ctx.save();ctx.rotate(i*.28);ctx.beginPath();ctx.moveTo(0,30);ctx.quadraticCurveTo(-44,-25,0,-95);ctx.quadraticCurveTo(44,-25,0,30);ctx.fillStyle=i%2?'#efb9c7':'#f8d9e0';ctx.fill();ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.stroke();ctx.restore();}ctx.restore();};
  const swan=(x:number,y:number,flip=1)=>{ctx.save();ctx.translate(x,y);ctx.scale(flip,1);ctx.fillStyle='#fff8ee';ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,74,34,-.12,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-48,-10);ctx.bezierCurveTo(-100,-65,-35,-95,-55,-55);ctx.bezierCurveTo(-65,-35,-70,-25,-48,-10);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(0,30,110,12,0,0,Math.PI*2);ctx.stroke();ctx.restore();};
  if(!o.back){ const flowers=names.filter(name=>name.startsWith('lotus')); const birds=names.filter(name=>name.startsWith('swan')); if(!paint(flowers[0],20,710,300,300)) lotus(140,875,1.15); if(flowers[1]) paint(flowers[1],770,90,260,260); if(birds[0]) paint(birds[0],735,730,280,240); else if(o.style!=='Sage Garden') swan(865,875); if(o.style==='Rajhans' && birds[0]) { ctx.save(); ctx.translate(345,0); ctx.scale(-1,1); paint(birds[0],30,730,280,240); ctx.restore(); }  }

  ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillStyle=ink;
  const headline=o.back ? o.craftName : (o.headline || 'Happy Navratri');
  const family=/[\u0a80-\u0aff]/.test(headline+o.small) ? (o.font === 'festive' ? "'Kumar One','Nirmala UI',sans-serif" : "'Rasa','Nirmala UI',sans-serif") : o.font === 'festive' ? "Shrikhand,Georgia,serif" : o.font === 'script' ? "'Great Vibes',cursive" : "'Cormorant Garamond',Georgia,serif";
  const measured=(text:string,size:number)=>{ctx.font=`${size}px ${family}`; return ctx.measureText(text).width;};
  const open=motifs[gate] ? gateOpening(motifs[gate]) : {left:.3,top:.32,width:.4,height:.38}; const openWidth=760*open.width; const fitted=fitLines(headline, openWidth, measured, 100), sub=fitLines(o.back ? o.region : o.small, openWidth, measured, 40); if (fitted.lines.length > 1 && sub.lines.filter(Boolean).length > 0) { fitted.size = 60; sub.size = 24; }
  const headHeight=fitted.lines.filter(Boolean).length * fitted.size * 1.1, subHeight=sub.lines.filter(Boolean).length * sub.size * 1.1;
  const width=Math.min(842, Math.max(200, ...fitted.lines.map(line=>measured(line,fitted.size)+108), ...sub.lines.map(line=>measured(line,sub.size)+108)));
  const height=Math.max(108, headHeight+subHeight+(headHeight && subHeight ? 18 : 0)+108); if(fitted.overflow || sub.overflow) throw new Error('Headline or small line is too long to fit. Please shorten the text.');
  const topLimit= 112 + 800*open.top;
  const availableBottom=Math.min(870,topLimit+800*open.height); const labelY=Math.max(topLimit, Math.min(availableBottom-height, o.position === 'top' ? topLimit : o.position === 'bottom' ? availableBottom-height : (topLimit+availableBottom-height)/2));
  const centerX=160+760*(open.left+open.width/2); const left=centerX-width/2;
  ctx.strokeStyle=gold;ctx.beginPath();ctx.moveTo(centerX-60,labelY+20);ctx.lineTo(centerX+60,labelY+20);ctx.stroke();
  ctx.fillStyle=ink; ctx.font=`${fitted.size}px ${family}`;
  fitted.lines.filter(Boolean).forEach((line,i)=>ctx.fillText(line,centerX,labelY+54+fitted.size*.55+i*fitted.size*1.1));
  ctx.font=`italic ${sub.size}px ${family}`; sub.lines.filter(Boolean).forEach((line,i)=>ctx.fillText(line,centerX,labelY+54+headHeight+(headHeight?18:0)+sub.size*.55+i*sub.size*1.1));
  if (o.back) { ctx.font='28px Georgia,serif';  const lines=fitLines(o.story,650,(text,size)=>{ctx.font=`${size}px Georgia`;return ctx.measureText(text).width;},30); lines.lines.forEach((line,i)=>ctx.fillText(line,540,labelY+250+i*38,650)); ctx.globalAlpha=.25; for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(600,800+i*40);ctx.lineTo(900,800+i*40);ctx.stroke();}ctx.globalAlpha=1; }
  if (stickersAllowed() && !o.back && stickers.length) { const positions=[[325,885],[425,885],[525,885],[625,885]].sort((a,b)=>((a[0]*31+a[1]*17+o.seed)%997)-((b[0]*31+b[1]*17+o.seed)%997)); positions.slice(0,o.stickerCount === 'Few' ? 2 : o.stickerCount === 'More' ? 4 : 0).forEach(([x,y],i)=>{ const sticker=stickers[i%stickers.length]; const size=76+(i%3)*12; if (x < 130 || y < 82 || x+size > 950 || y+size > 990 || intersectsLabel(x-10,y-10,size+20,left,labelY,width,height) || (x < 930 && x+size > 150 && y < 870 && y+size > 65)) return; ctx.save(); ctx.translate(x,y); ctx.rotate((i%3-1)*.12); ctx.shadowColor='#0004'; ctx.shadowBlur=8; const mask=document.createElement('canvas'); mask.width=mask.height=128; const m=mask.getContext('2d')!; m.drawImage(sticker,0,0,128,128); m.globalCompositeOperation='source-in';m.fillStyle='#fff';m.fillRect(0,0,128,128); for(const [dx,dy] of [[-6,0],[6,0],[0,-6],[0,6],[-4,-4],[4,-4],[-4,4],[4,4]]) ctx.drawImage(mask,dx,dy,size,size);ctx.drawImage(sticker,0,0,size,size);ctx.restore(); }); }
  if (stickersAllowed() && !o.back && /holi/i.test(o.headline)) { ctx.save();ctx.globalCompositeOperation='multiply';const colours=['#E9558A','#F2C230','#7FBF6B','#F0883A'];for(let i=0;i<6;i++){const x=150+((o.seed*7+i*173)%780), y=900+((o.seed+i*17)%40);const gradient=ctx.createRadialGradient(x,y,0,x,y,55);gradient.addColorStop(0,colours[i%4]+'60');gradient.addColorStop(1,colours[i%4]+'00');ctx.fillStyle=gradient;ctx.fillRect(x-55,y-55,110,110);}ctx.restore(); }
  if (!o.back && o.glitter !== 'Off') { ctx.save(); ctx.globalCompositeOperation='screen'; let seed=o.seed; const count=o.glitter==='Rich'?100:42; for(let i=0;i<count;i++){seed=(seed*1664525+1013904223)>>>0; const x=seed%1080; seed=(seed*1664525+1013904223)>>>0; const y=seed%930; if(x>=left-20 && x<=left+width+20 && y>=labelY-20 && y<=labelY+height+20) continue; ctx.fillStyle=i%3===0?'#E8B4A0':'#F3DFA2'; ctx.globalAlpha=.55; ctx.beginPath(); ctx.arc(x,y,i%17===0?5:2,0,Math.PI*2); ctx.fill(); } ctx.restore(); }
  ctx.save(); ctx.globalAlpha=.035; ctx.fillStyle=ctx.createPattern(paperGrain(),'repeat')!; ctx.fillRect(0,0,1080,1080); ctx.restore();
  if(o.footer){ctx.fillStyle=paper;ctx.beginPath();ctx.roundRect(340,932,400,46,23);ctx.fill();ctx.fillStyle=ink;ctx.font='600 22px \"Cormorant Garamond\",serif';ctx.fillText(o.back?'Made with Kalanaksh Â· kalanaksh.vercel.app':'kalanaksh.vercel.app',540,955,800);}
  ctx.restore();
}

