// One zlib stream across all scanlines. No full-size RGBA backing store.
const width=6400, height=7680, rows=128
const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)
  return n
})

function chunk(type:string,data=new Uint8Array()){
  const bytes=new Uint8Array(data.length+12)
  const view=new DataView(bytes.buffer)
  view.setUint32(0,data.length)
  bytes.set(new TextEncoder().encode(type),4)
  bytes.set(data,8)
  let crc=0xffffffff
  for(let i=4;i<bytes.length-4;i++)crc=(crc>>>8)^crcTable[(crc^bytes[i])&255]
  view.setUint32(bytes.length-4,~crc)
  return bytes
}

export async function stampPng(svg:string,signal:AbortSignal){
  const source=new Image()
  // Keep procedural paper grain in previews only. At 8K it dominates PNG size.
  source.src=svg.replace(encodeURIComponent('filter="url(#grain)" opacity=".16"'), 'opacity="0"')
  await source.decode()
  signal.throwIfAborted()
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=rows
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  if(!ctx)throw Error('Canvas unavailable')
  const header=new Uint8Array(13)
  const view=new DataView(header.buffer)
  view.setUint32(0,width)
  view.setUint32(4,height)
  header.set([8,6],8)
  const parts:BlobPart[]=[new Uint8Array([137,80,78,71,13,10,26,10]),chunk('IHDR',header)]
  let y=0
  try{
    const pixels=new ReadableStream<Uint8Array<ArrayBuffer>>({
      async pull(stream){
        signal.throwIfAborted()
        ctx.clearRect(0,0,width,rows)
        ctx.drawImage(source,0,-y,width,height)
        const rgba=ctx.getImageData(0,0,width,rows).data
        const stride=width*4
        // Each PNG row begins with a zero (unfiltered) byte.
        const strip=new Uint8Array((stride+1)*rows)
        for(let i=0;i<rows;i++)
          strip.set(rgba.subarray(i*stride,(i+1)*stride),i*(stride+1)+1)
        stream.enqueue(strip)
        y+=rows
        if(y===height)stream.close()
        else await new Promise(resolve=>setTimeout(resolve,0))
      }
    })
    await pixels.pipeThrough(new CompressionStream('deflate')).pipeTo(
      new WritableStream({write(bytes){parts.push(chunk('IDAT',bytes))}}),{signal})
    return new Blob([...parts,chunk('IEND')],{type:'image/png'})
  }finally{canvas.width=0}
}
