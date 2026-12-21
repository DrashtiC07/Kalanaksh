import {textilePlates,textileStamp} from './textileStamps'
import {expect,it} from 'vitest'
import {stampImage,stamps} from './stamps'

it('renders distinct local SVG illustrations for the three stamps',()=>{
 const urls=stamps.map(stampImage)
 expect(new Set(urls).size).toBe(3)
 for(const url of urls)expect(url).toMatch(/^data:image\/svg\+xml,/)
})
it.each(['','constructor','<svg>','Patan#'])('rejects unknown stamp input %s',value=>{
 expect(stampImage(value)).toBe('')
})

it.each(textilePlates.map(([place],i)=>[place,i] as const))('embeds both local textiles for %s',async(place,index)=>{
 const svg=decodeURIComponent(await textileStamp(index))
 expect(svg).toContain(place.toUpperCase())
 expect(svg.match(/<pattern id="[ab]"/g)).toHaveLength(2)
 expect(svg).not.toContain('<image')
})

it('exports compact stamps with descriptive captions instead of issue numbers',async()=>{
 const images=[...stamps.map(stampImage),...await Promise.all(textilePlates.map((_,i)=>textileStamp(i)))]
 const captions=['Sun Temple','Rani ki Vav','Bhunga house',...textilePlates.map(p=>p[1])]
 images.forEach((url,i)=>{
   const svg=decodeURIComponent(url)
   expect(svg).toContain('width="240" height="288" viewBox="0 0 320 384"')
   expect(svg).toContain('>'+captions[i].toUpperCase()+'</text>')
   expect(svg).not.toContain('Nº')
 })
})
