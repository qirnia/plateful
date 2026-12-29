// Optional AI for the website version. It uses the person's own Claude API key, which stays on their device.
// Built into ../../ai.js with: npm install && npm run build
import Anthropic from '@anthropic-ai/sdk';
import {betaTool} from '@anthropic-ai/sdk/helpers/beta/json-schema';

const MODEL='claude-opus-5-6';
// If a safety filter declines a harmless request, the API retries it on the default fallback model.
const BASE={model:MODEL,max_tokens:16000,betas:['server-side-fallback-2026-07-01'],fallbacks:'default'};
// The key belongs to the person using this device, so calling the API from the browser exposes it to nobody else.
const open=apiKey=>new Anthropic({apiKey,dangerouslyAllowBrowser:true,timeout:120000,maxRetries:2});
const fail=(code,text)=>Object.assign(new Error(code),{code,text});

function explain(e,text){
  if(e?.code&&e.text!==undefined||e?.plateful)return e;
  if(e instanceof Anthropic.APIUserAbortError||e?.name==='AbortError')return fail('cancelled',text);
  if(e instanceof Anthropic.AuthenticationError||e instanceof Anthropic.PermissionDeniedError)return fail('bad_key',text);
  if(e?.status===402||/credit balance|usage limit/i.test(e?.message||''))return fail('no_credit',text);
  if(e instanceof Anthropic.RateLimitError)return fail('rate_limited',text);
  if(e instanceof Anthropic.APIConnectionError)return fail('offline',text);
  if(e instanceof Anthropic.InternalServerError)return fail('busy',text);
  return fail(e instanceof Anthropic.APIError?'api_error':'unknown',text);
}

// Free: looks up the model without generating anything.
export async function check(key){try{await open(key).models.retrieve(MODEL)}catch(e){throw explain(e)}}

// Shrinks the photo. Redrawing it also drops hidden details such as where it was taken.
async function shrink(file){
  const url=URL.createObjectURL(file),img=new Image;
  try{img.src=url;await img.decode();const k=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.85).split(',')[1]}
  catch(e){throw fail('image_rejected','')}finally{URL.revokeObjectURL(url)}
}

const s={type:'string'},n={type:'number'},obj=p=>({type:'object',properties:p,required:Object.keys(p),additionalProperties:false});
const MEAL=obj({name:s,items:{type:'array',items:obj({name:s,portion:s,kcal:n,kcal_low:n,kcal_high:n,protein:n,carbs:n,fat:n})},question:s,warning:s});

export async function json(key,prompt,{signal,images=[]}={}){
  try{
    const content=[];for(const f of images)content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:await shrink(f)}});
    content.push({type:'text',text:prompt});
    for(let go=0;go<2;go++){
      const r=await open(key).beta.messages.create({...BASE,output_config:{effort:'medium',format:{type:'json_schema',schema:MEAL}},messages:[{role:'user',content}]},{signal});
      if(r.stop_reason==='refusal')throw fail('refused','');
      if(r.stop_reason==='end_turn'){const t=r.content.filter(b=>b.type==='text').at(-1);if(t)return JSON.parse(t.text)}
    }
    throw fail('unknown','');
  }catch(e){throw explain(e,'')}
}

// turns[0] holds the coach's instructions and the person's numbers; the rest is the conversation.
export async function chat(key,turns,{signal,onText,tools=[]}={}){
  let done='',now='';const all=()=>[done,now].filter(Boolean).join('\n\n');
  try{
    const messages=turns.slice(1);while(messages[0]?.role==='assistant')messages.shift();
    const runner=open(key).beta.messages.toolRunner({...BASE,thread:false,stream:true,max_iterations:4,output_config:{effort:'low'},system:turns[0].content,messages,
      tools:tools.map(t=>betaTool({name:t.name,description:t.description,inputSchema:t.inputSchema,run:async i=>t.execute(i)}))},{signal});
    let last;
    for await(const stream of runner){
      for await(const e of stream)if(e.type==='content_block_delta'&&e.delta.type==='text_delta'){now+=e.delta.text;onText?.({text:all()})}
      last=await stream.finalMessage();done=all();now='';
    }
    if(last?.stop_reason==='refusal'&&!done)throw fail('refused','');
    return{text:done};
  }catch(e){throw explain(e,all())}
}
