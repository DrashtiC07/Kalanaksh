
import { useEffect, useRef, useState } from 'react';
import { paperPath } from './Stationery';

export function Melody() {
  const stop = useRef<()=>void>(()=>{});
  const [on,toggle] = useState(false);
  useEffect(()=>()=>stop.current(),[]);
  function play() {
    if (on) { stop.current(); toggle(false); return; }
    const audio = new AudioContext();
    let i=0;
    const note=()=>{
      const hz=[294,440,554,659,554,440,330,0,370,494,587,740,659,494,440,0][i++%16];
      if (!hz) return;
      const t=audio.currentTime;
      for(const ratio of [1,2,0.5]){
        const osc=audio.createOscillator(), amp=audio.createGain();
        osc.frequency.value=hz*ratio;
        amp.gain.setValueAtTime(0,t);
        amp.gain.linearRampToValueAtTime(ratio===1?.045:.009,t+.055);
        amp.gain.exponentialRampToValueAtTime(.0001,t+2.6);
        osc.connect(amp).connect(audio.destination);
        osc.start(t); osc.stop(t+2.7);
      }
    };
    note();
    const timer=window.setInterval(note,720);
    stop.current=()=>{clearInterval(timer); void audio.close();};
    toggle(true);
  }
  return typeof AudioContext!=='undefined' && <button aria-pressed={on} onClick={play}>♫ Music {on?'on':'off'}</button>;
}

export async function keepsake(fabric:string,cut:string,to:string,body:string,from:string) {
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d')!;
  const script='40px LetterScript, LetterGujarati, cursive', hand='29px LetterHand, LetterGujarati, serif';
  const image=new Image();
  image.src=fabric.slice(5,-2);
  await Promise.all([image.decode(),document.fonts.load(script,to+from||' '),document.fonts.load(hand,body)]);
  const rows:{text:string,y:number,font:string,right:boolean}[]=[];
  let y=138;
  function write(text:string,font:string,right=false) {
    c.font=font;
    const segmenter=new Intl.Segmenter(undefined,{granularity:'grapheme'});
    function line(value:string) { rows.push({text:value,y,font,right}); y+=font===script?58:43; }
    for(const paragraph of text.split('\n')){
      let row='';
      for(const word of paragraph.split(/(\s+)/u)){
        if(row && c.measureText(row+word).width>572){line(row);row='';}
        if(c.measureText(word).width<=572)row+=word;
        else for(const {segment} of segmenter.segment(word)){
          if(c.measureText(row+segment).width>572){line(row);row='';}
          row+=segment;
        }
      }
      line(row);
    }
  }
  if(to.trim()){write(to,script);y+=18;}write(body,hand);
  y=Math.max(800,y+46);if(from)write(from,script,true);
  const h=y+88;
  if(h>8000)throw Error('Too many lines');
  const scale=Math.min(2,Math.floor(12000/h));
  canvas.width=720*scale;canvas.height=h*scale;c.scale(scale,scale);
  const pattern=c.createPattern(image,'repeat')!;
  pattern.setTransform(new DOMMatrix().scale(82/image.width));
  c.fillStyle=pattern;c.fillRect(0,0,720,h);
  const path=new Path2D(paperPath(720,h,cut));
  c.fillStyle='#fff9e8';c.fill(path);
  for (const [i,col] of ['#74432a','#efcf85','#a87539'].entries()){
    c.lineWidth=[7,5,1][i];c.strokeStyle=col;c.stroke(path);
  }
  for(const r of rows){
    c.font=r.font;c.fillStyle='#53262f';c.textAlign=r.right?'right':'left';
    c.fillText(r.text,r.right?646:74,r.y);
  }
  c.textAlign='center';c.fillStyle='#aa7937';c.font='20px serif';c.fillText('—  ❖  —',360,h-57);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve));
  if(!blob)throw Error('PNG unavailable');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kalanaksh-letter.png';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}