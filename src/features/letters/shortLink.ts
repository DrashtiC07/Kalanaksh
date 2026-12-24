const base64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
const bytes = (value: string) => Uint8Array.from(atob(value), c => c.charCodeAt(0))

async function exchange(secret: Uint8Array<ArrayBuffer>, box?: string, signal?: AbortSignal) {
  // Only the lookup digest and sealed bytes leave the browser.
  const id = base64(new Uint8Array(await crypto.subtle.digest('SHA-256', secret)))
  const response = await fetch('/api/letter', {
    method: 'POST', headers: {'Content-Type':'application/json'}, credentials:'omit',
    body: JSON.stringify({id, box}), signal: signal ?? AbortSignal.timeout(10000)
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
  if (await exchange(secret, box) !== 'OK') throw Error('Letter not saved')
  return location.origin + import.meta.env.BASE_URL + '#letter=' + base64(secret).slice(0,22).replaceAll('+','-').replaceAll('/','_')
}

export async function openLetterLink(token: string, signal?: AbortSignal) {
  const secret = bytes(token.replaceAll('-','+').replaceAll('_','/') + '==')
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['decrypt'])
  const box = bytes(await exchange(secret, undefined, signal))
  return base64(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:box.slice(0,12)}, key, box.slice(12))))
}
