const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
const bytes = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0))

const lookup = async (secret: Uint8Array<ArrayBuffer>) => base64(new Uint8Array(await crypto.subtle.digest('SHA-256', secret)))
async function exchange(id:string, fields:object, signal?: AbortSignal) {
  // Only the lookup digest and sealed bytes leave the browser.
  const response = await fetch('/api/letter', {
    method: 'POST', headers: {'Content-Type':'application/json'}, credentials:'omit',
    body: JSON.stringify({id, ...fields}), signal: signal ?? AbortSignal.timeout(10000)
  })
  if (!response.ok) throw Error('Letter unavailable')
  return response.text()
}

export async function saveLetter(payload: string) {
  const secret = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt'])
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, bytes(payload))
  const box = base64(iv) + base64(new Uint8Array(encrypted))
  const id = await lookup(secret)
  const owner = Array.from(crypto.getRandomValues(new Uint8Array(32)), v=>v.toString(16).padStart(2,'0')).join('')
  if (await exchange(id,{box,owner}) !== 'OK') throw Error('Letter not saved')
  try { localStorage.setItem('letter-owner:'+id,JSON.stringify({owner,expires:Date.now()+31536000000})) }
  catch { /* A blocked browser store must not discard a working link. */ }
  return location.origin + import.meta.env.BASE_URL + '#letter=' + base64(secret).slice(0,22).replaceAll('+','-').replaceAll('/','_')
}

const decode = (token:string) => bytes(token.replaceAll('-','+').replaceAll('_','/') + '==')
export async function revoker(token:string) {
  const id = await lookup(decode(token))
  const name = 'letter-owner:'+id
  try {
    const entry = JSON.parse(localStorage.getItem(name) || 'null')
    if (!entry) return
    if (entry.expires <= Date.now()) { localStorage.removeItem(name); return }
    return async () => {
      if (await exchange(id,{owner:entry.owner,revoke:true}) !== 'OK') throw Error()
      localStorage.removeItem(name)
    }
  } catch { return }
}

export async function openLetterLink(token: string, signal?: AbortSignal) {
  const secret = decode(token)
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['decrypt'])
  const box = bytes(await exchange(await lookup(secret), {}, signal))
  return base64(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:box.slice(0,12)}, key, box.slice(12))))
}
