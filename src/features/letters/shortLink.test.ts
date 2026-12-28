import {afterEach, expect, it, vi} from 'vitest'
import {saveLetter, openLetterLink, revoker} from './shortLink'

afterEach(() => vi.unstubAllGlobals())

it('keeps revocation separate from the reader link and forgets it after deletion',async()=>{
  const data=new Map<string,string>()
  vi.stubGlobal('location',{origin:'https://example.org'})
  vi.stubGlobal('localStorage',{setItem:data.set.bind(data),getItem:data.get.bind(data),removeItem:data.delete.bind(data)})
  let owner=''
  vi.stubGlobal('fetch',async (_:string,options:RequestInit)=>{
    const body=JSON.parse(String(options.body))
    if(body.box) owner=body.owner
    else expect(body).toMatchObject({owner,revoke:true})
    return new Response('OK')
  })
  const url=await saveLetter(btoa('private'))
  const token=url.split('#letter=')[1]
  expect(owner).toMatch(/^[a-f0-9]{64}$/)
  expect(url).not.toContain(owner)
  const remove=await revoker(token)
  await remove!()
  expect(await revoker(token)).toBeUndefined()
})

it('round trips a long Unicode letter without sending the key or original payload',async () => {
  vi.stubGlobal('location',{origin:'https://example.org'})
  const payload = btoa(String.fromCharCode(...new TextEncoder().encode('પ્રેમ'.repeat(300))))
  let stored = {id:'',box:''}
  vi.stubGlobal('fetch',async (_:string, options:RequestInit) => {
    const body = JSON.parse(String(options.body))
    if (body.box) {
      stored = body
      return new Response('OK')
    }
    return new Response(body.id === stored.id ? stored.box : '',{status:body.id === stored.id ? 200 : 404})
  })
  const link = await saveLetter(payload)
  const token = link.split('#letter=')[1]
  expect(token).toMatch(/^[\w-]{22}$/)
  expect(JSON.stringify(stored)).not.toContain(token)
  expect(stored.box).not.toContain(payload)
  expect(await openLetterLink(token)).toBe(payload)
  stored.box = stored.box.slice(4)
  await expect(openLetterLink(token)).rejects.toThrow()
  await expect(openLetterLink('A'.repeat(22))).rejects.toThrow()
})

it('does not issue a link when storage is unavailable', async () => {
  vi.stubGlobal('fetch',async () => new Response('',{status:503}))
  await expect(saveLetter(btoa('test'))).rejects.toThrow()
})
