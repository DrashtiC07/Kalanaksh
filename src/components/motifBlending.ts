export function blendPixel(r: number, g: number, b: number, tint: string): [number, number, number] {
  const t=[1,3,5].map(i=>parseInt(tint.slice(i,i+2),16)); const gray=.2126*r+.7152*g+.0722*b;
  return [r,g,b].map((v,i)=>Math.round((v*.94+gray*.06)*(.93+.07*t[i]/255))) as [number,number,number];
}
export function waterFade(y: number, height: number, x = 0.5, width = 1) { const horizontal=Math.abs(x/width-.5)*2; const boundary=height*(.86-.08*horizontal*horizontal); return Math.max(0, Math.min(1,(height-y)/(height-boundary))); }
type Layers={ art: HTMLCanvasElement; shadow: HTMLCanvasElement; padding: number };
const cache=new WeakMap<ImageBitmap,Map<string,Layers>>();
export function motifLayers(bitmap:ImageBitmap,paper:string,swan:boolean,dark:boolean):Layers {
  let entries=cache.get(bitmap); if(!entries){entries=new Map();cache.set(bitmap,entries);} const key=`${paper}:${swan}:${dark}`;const existing=entries.get(key);if(existing)return existing;
  const art=document.createElement('canvas');art.width=bitmap.width;art.height=bitmap.height;const ctx=art.getContext('2d')!;ctx.drawImage(bitmap,0,0);const image=ctx.getImageData(0,0,art.width,art.height);const data=image.data,original=new Uint8ClampedArray(data);
  for(let y=0;y<art.height;y++)for(let x=0;x<art.width;x++){const i=(y*art.width+x)*4; if(!original[i+3])continue; const [r,g,b]=blendPixel(original[i],original[i+1],original[i+2],paper);const wash=swan&&dark?Math.max(0,Math.min(1,(y/art.height-.58)/.22))*.85:0; const tone=[1,3,5].map(k=>parseInt(paper.slice(k,k+2),16)); data[i]=Math.round(r*(1-wash)+tone[0]*wash);data[i+1]=Math.round(g*(1-wash)+tone[1]*wash);data[i+2]=Math.round(b*(1-wash)+tone[2]*wash);let sum=original[i+3]*8,weight=8;for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const nx=x+dx,ny=y+dy;sum+=(nx>=0&&nx<art.width&&ny>=0&&ny<art.height)?original[(ny*art.width+nx)*4+3]:0;weight++;}data[i+3]=Math.round(sum/weight*(swan?waterFade(y,art.height,x,art.width):1));}ctx.putImageData(image,0,0);
  const padding=32,shadow=document.createElement('canvas');shadow.width=art.width+padding*2;shadow.height=art.height+padding*2;const sc=shadow.getContext('2d')!;sc.shadowColor=dark?'rgba(246,227,166,0.35)':'rgba(0,0,0,0.65)';sc.shadowBlur=18;sc.drawImage(art,padding,padding);sc.globalCompositeOperation='destination-out';sc.drawImage(art,padding,padding);sc.globalCompositeOperation='source-in';sc.fillStyle=dark?'#f6e3a6':'#000';sc.fillRect(0,0,shadow.width,shadow.height);
  const result={art,shadow,padding};entries.set(key,result);return result;
}
