// Optional AI through Google Gemini, using the person's own API key. The key stays on their device.
// If the first model has hit its free limit or is unavailable, the second one is tried.
import {fail,shrink,MEAL} from './photo.js';
const API='https://generativelanguage.googleapis.com/v1beta/models/',MODELS=['gemini-flash-latest','gemini-flash-lite-latest'];

async function why(r){
  const e=(await r.json().catch(()=>null))?.error||{},t=JSON.stringify(e);
  if(/API_KEY_|SERVICE_DISABLED|SERVICE_BLOCKED|API key/i.test(t)||r.status===401)return'bad_key';
  if(/location is not supported|not available in your country/i.test(t))return'region';
  if(r.status===429)return/PerDay/i.test(t)?'free_day':'free_limit';
  if(r.status===403)return'bad_key';
  return r.status>=500?'busy':r.status===404?'no_model':'api_error';
}
async function send(key,path,body,signal){
  const ctl=new AbortController,stop=()=>ctl.abort(),t=setTimeout(stop,120000);signal?.addEventListener('abort',stop);if(signal?.aborted)stop();
  const end=()=>{clearTimeout(t);signal?.removeEventListener('abort',stop)};
  try{const r=await fetch(API+path,{method:body?'POST':'GET',headers:{'x-goog-api-key':key,...(body?{'content-type':'application/json'}:{})},body:body&&JSON.stringify(body),signal:ctl.signal,referrerPolicy:'strict-origin-when-cross-origin'});
    if(!r.ok)throw fail(await why(r));return{r,end}}
  catch(e){end();if(e.code&&typeof e.code==='string')throw e;throw fail(signal?.aborted?'cancelled':'offline')}
}
async function generate(key,verb,body,signal){
  let first;for(const m of MODELS)try{return await send(key,m+':'+verb,body,signal)}catch(e){first??=e;if(!['free_day','free_limit','busy','no_model'].includes(e.code))throw e}
  throw first;
}
const blocked=o=>o?.promptFeedback?.blockReason||/^(SAFETY|BLOCKLIST|PROHIBITED_CONTENT|SPII|RECITATION|IMAGE_)/.test(o?.candidates?.[0]?.finishReason||'');
const words=ps=>ps.filter(p=>p.text&&!p.thought).map(p=>p.text).join('');

// Free: looks up a model without generating anything.
export async function check(key){let last;for(const m of MODELS)try{(await send(key,m)).end();return}catch(e){last=e;if(e.code!=='no_model')throw e}throw last}

export async function json(key,prompt,{signal,images=[]}={}){
  const parts=[];for(const f of images)parts.push({inlineData:{mimeType:'image/jpeg',data:await shrink(f)}});parts.push({text:prompt});
  const{r,end}=await generate(key,'generateContent',{contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',responseJsonSchema:MEAL,maxOutputTokens:16000},store:false},signal);
  let o;try{o=await r.json()}catch(e){throw fail(signal?.aborted?'cancelled':'offline')}finally{end()}
  if(blocked(o))throw fail('refused');
  try{return JSON.parse(words(o.candidates[0].content.parts))}catch(e){throw fail('unknown')}
}

// turns[0] holds the coach's instructions; the rest is the conversation.
export async function chat(key,turns,{signal,onText,tools=[]}={}){
  let done='',now='';const all=()=>[done,now].filter(Boolean).join('\n\n');
  const list=turns.slice(1);while(list[0]?.role==='assistant')list.shift();
  const contents=list.map(t=>({role:t.role==='assistant'?'model':'user',parts:[{text:t.content}]}));
  try{
    for(let step=0;step<4;step++){
      const{r,end}=await generate(key,'streamGenerateContent?alt=sse',{systemInstruction:{parts:[{text:turns[0].content}]},contents,store:false,generationConfig:{maxOutputTokens:16000},
        ...(tools.length?{tools:[{functionDeclarations:tools.map(t=>({name:t.name,description:t.description,parametersJsonSchema:t.inputSchema}))}]}:{})},signal);
      const parts=[];let stop=false,finish='';
      const line=l=>{if(!l.startsWith('data:'))return;const o=JSON.parse(l.slice(5));if(blocked(o))stop=true;const c=o.candidates?.[0];finish=c?.finishReason||finish;for(const p of c?.content?.parts||[]){parts.push(p);if(p.text&&!p.thought){now+=p.text;onText?.({text:all()})}}};
      try{const rd=r.body.getReader(),td=new TextDecoder;let buf='';for(;;){const{done:d,value}=await rd.read();buf+=d?td.decode():td.decode(value,{stream:true});const ls=buf.split(/\r?\n/);buf=ls.pop();ls.forEach(line);if(d){line(buf);break}}}
      catch(e){throw fail(signal?.aborted?'cancelled':'offline')}finally{end()}
      done=all();now='';
      if(stop){if(done)break;throw fail('refused')}
      const calls=parts.filter(p=>p.functionCall);
      if(!calls.length||finish!=='STOP')break;
      // Parts go back unchanged: they can carry signatures that Gemini needs for the next step.
      contents.push({role:'model',parts},{role:'user',parts:calls.map(({functionCall:c})=>{let response;try{const t=tools.find(t=>t.name===c.name);if(!t)throw new Error('Unknown tool');response={result:t.execute(c.args||{})}}catch(e){response={error:e.message}}return{functionResponse:{...(c.id?{id:c.id}:{}),name:c.name,response}}})});
    }
    if(!done&&!tools.length)throw fail('unknown');
    return{text:done};
  }catch(e){throw fail(e.code||'unknown',all())}
}
