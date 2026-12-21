import {test,expect,vi,afterEach} from 'vitest';
import future from './future.mjs';

const origin='https://example.invalid';
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();vi.useRealTimers();});

function setup(){
  for(const [k,v] of Object.entries({LETTER_ORIGIN:origin,LETTER_KEY:'ab'.repeat(32),CRON_SECRET:'testing',
    LETTER_FROM:'test',UPSTASH_REDIS_REST_URL:'mock',UPSTASH_REDIS_REST_TOKEN:'test',RESEND_API_KEY:'test'}))vi.stubEnv(k,v);
  const mail=[],db=new Map(),queue=new Map();
  vi.stubGlobal('fetch',async(url,opts)=>{
    const command=JSON.parse(opts.body);
    if(url!=='mock'){mail.push(command);return Response.json({id:'test'});}
    const [op,k,v,...args]=command;
    let result;
    if(op==='SET')db.set(k,v);
    else if(op==='GET')result=db.get(k);
    else if(op==='DEL')db.delete(k);
    else if(op==='ZREM')queue.delete(v);
    else if(op==='ZRANGEBYSCORE')result=[...queue.keys()].filter(job=>queue.get(job)<=args[0]);
    else if(op==='EVAL' && v===1){result=(db.get(args[0])||0)+1;db.set(args[0],result);}
    else if(op==='EVAL' && v===3){
      const [pin,job,,raw,encrypted,,date,id]=args;
      if(db.get(pin)===raw){db.delete(pin);db.set(job,encrypted);queue.set(id,date);result=1;}
    }else throw Error('Unexpected command');
    return Response.json({result});
  });
  return {mail,db};
}
async function call(body,authorization){
  const res={code:200,setHeader(){},status(n){this.code=n;return this;},json(value){return {status:this.code,...value};}};
  return future({method:body?'POST':'GET',headers:{origin,authorization,'content-type':'application/json'},body},res);
}
test('requires configuration and a private cron secret',async()=>{
  setup();
  expect((await call()).status).toBe(401);
  vi.stubEnv('LETTER_KEY','');
  expect((await call({})).status).toBe(503);
});
test('code is single use, queue is encrypted and a reader link only arrives after the date',async()=>{
  const {mail,db}=setup();
  vi.useFakeTimers();vi.setSystemTime(new Date('2030-01-01T02:00Z'));
  const email='test'+'@example.invalid';
  const {challenge}=await call({email});
  const code=mail[0].text.match(/\d{6}/)[0];
  const request={challenge,code,date:'2030-01-02',letter:'bGV0dGVy'};
  expect((await call({...request,code:'000000'})).status).toBe(400);
  expect((await call({...request,date:'2030-01-01'})).status).toBe(400);
  expect((await call(request)).scheduled).toBe(true);
  expect((await call(request)).status).toBe(400);
  for(const raw of db.values()){expect(String(raw)).not.toContain(email);expect(String(raw)).not.toContain(request.letter);}
  const cron=()=>call(null,'Bearer testing');
  expect((await cron()).processed).toBe(0);
  vi.setSystemTime(new Date('2030-01-02T03:30Z'));
  expect((await cron()).processed).toBe(1);
  expect((await cron()).processed).toBe(0);
  expect(mail).toHaveLength(2);
  const token=mail[1].text.split('#letter=future.')[1];
  expect((await call({token})).letter).toBe(request.letter);
  expect((await call({token:'a'.repeat(48)})).status).toBe(404);
});