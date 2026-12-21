import {createCipheriv,createDecipheriv,createHmac,randomBytes,randomInt} from 'node:crypto';

const id=()=>randomBytes(24).toString('hex');
const valid=x=>typeof x==='string' && /^[a-f0-9]{48}$/.test(x);
const queue='letters:due', day=86400000, ist=19800000;

export default async function future(req,res){
  const {LETTER_KEY,LETTER_ORIGIN,LETTER_FROM,CRON_SECRET,UPSTASH_REDIS_REST_URL:store,
    UPSTASH_REDIS_REST_TOKEN:token,RESEND_API_KEY}=process.env;
  res.setHeader('Cache-Control','no-store');
  const fail=status=>res.status(status).json({ok:false});
  if(!/^[a-f0-9]{64}$/i.test(LETTER_KEY||'') || ![LETTER_FROM,CRON_SECRET,store,token,RESEND_API_KEY].every(Boolean)
    || !/^https:\/\/[a-z0-9.-]+$/i.test(LETTER_ORIGIN||''))return fail(503);
  const key=Buffer.from(LETTER_KEY,'hex');
  const digest=x=>createHmac('sha256',key).update(x).digest('hex');
  function lock(value){
    const nonce=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key,nonce);
    return Buffer.concat([nonce,cipher.update(JSON.stringify(value)),cipher.final(),cipher.getAuthTag()]).toString('base64');
  }
  function unlock(value){
    const raw=Buffer.from(value,'base64'), d=createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));
    d.setAuthTag(raw.subarray(-16));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(12,-16)),d.final()]).toString());
  }
  async function redis(...command){
    const result=await fetch(store,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(command),signal:AbortSignal.timeout(4000)});
    if(!result.ok)throw Error();
    const data=await result.json();
    if(data.error)throw Error();
    return data.result;
  }
  async function limited(k,n){
    const count=await redis('EVAL',"local v=redis.call('INCR',KEYS[1]); if v==1 then redis.call('EXPIRE',KEYS[1],3600) end; return v",1,'letters:limit:'+digest(k));
    return count>n;
  }
  async function send(to,subject,text,uuid){
    const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{
      Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'letters/'+uuid},
      body:JSON.stringify({from:LETTER_FROM,to:[to],subject,text}),signal:AbortSignal.timeout(6000)});
    if(!r.ok || !(await r.json()).id)throw Error();
  }
  try {
    if(req.method==='GET'){
      if(req.headers.authorization!=='Bearer '+CRON_SECRET)return fail(401);
      const jobs=await redis('ZRANGEBYSCORE',queue,0,Date.now(),'LIMIT',0,80);
      let failures=0;
      for(let i=0;i<jobs.length;i+=2){
        if(i)await new Promise(resolve=>setTimeout(resolve,1100));
        await Promise.all(jobs.slice(i,i+2).map(async job=>{
          try{
            const raw=await redis('GET','letters:job:'+job);
            if(raw){
              const {email,letter,link}=unlock(raw);
              await redis('SET','letters:read:'+digest(link),lock(letter),'EX',2592000);
              await send(email,'A letter from your past self',
                'You wrote this letter to yourself. Open it within 30 days. Anyone with the link can read it.\n\n'+LETTER_ORIGIN+'/#letter=future.'+link,job);
              await redis('DEL','letters:job:'+job);
            }
            await redis('ZREM',queue,job);
          }catch{failures++;}
        }));
      }
      return res.status(failures?503:200).json({processed:jobs.length,failures});
    }
    if(req.method!=='POST'||req.headers.origin!==LETTER_ORIGIN||!req.headers['content-type']?.startsWith('application/json'))return fail(403);
    const {email,challenge,code,date,letter,token:link}=req.body||{};
    if(valid(link)){
      const raw=await redis('GET','letters:read:'+digest(link));
      return raw?res.json({letter:unlock(raw)}):fail(404);
    }
    if(valid(challenge)){
      if(typeof code!=='string'||!/^\d{6}$/.test(code)||typeof letter!=='string'||letter.length>12000||
        !/^[A-Za-z0-9+/]+=*$/.test(letter)||typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date))return fail(400);
      const due=Date.parse(date+'T00:00:00+05:30');
      const today=Math.floor((Date.now()+ist)/day)*day-ist;
      if(!Number.isFinite(due)||due<=today||due>today+1826*day||
        new Date(due+ist).toISOString().slice(0,10)!==date)return fail(400);
      const pin='letters:pin:'+challenge;
      if(await limited(pin,5))return fail(429);
      const raw=await redis('GET',pin);
      if(!raw)return fail(400);
      const verified=unlock(raw);
      if(verified.code!==code)return fail(400);
      // Consume the verification code and enqueue exactly one encrypted job atomically.
      const job=id();
      const saved=await redis('EVAL',`if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end
        redis.call('SET',KEYS[2],ARGV[2],'PXAT',ARGV[3])
        redis.call('ZADD',KEYS[3],ARGV[4],ARGV[5])
        redis.call('DEL',KEYS[1])
        return 1`,3,pin,'letters:job:'+job,queue,raw,lock({email:verified.email,letter,link:id()}),due+7*day,due,job);
      return saved?res.json({scheduled:true}):fail(400);
    }
    if(typeof email!=='string'||email.length>254||!/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(email))return fail(400);
    const ip=req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress||'unknown';
    if(await limited('ip:'+ip,10)||await limited('mail:'+email.toLowerCase(),3)||await limited('global',40))return fail(429);
    const pin=String(randomInt(100000,1000000)), uuid=id();
    await redis('SET','letters:pin:'+uuid,lock({email,code:pin}),'EX',600);
    await send(email,'Verify your Kalanaksh letter','Your code is '+pin+'. It expires in 10 minutes. If you didn’t request this, ignore this email. Never share the code.',uuid);
    return res.json({challenge:uuid});
  }catch{return fail(503);}
}
