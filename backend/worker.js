export default {
 async fetch(request, env) {
  const origin = 'https://wyn2lab-rgb.github.io';
  const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Content-Type':'application/json'};
  const send = (data,status=200) => new Response(JSON.stringify(data),{status,headers});
  if(request.method==='OPTIONS') return new Response(null,{status:204,headers});
  if(request.method!=='POST') return send({error:'Method not allowed'},405);
  if(!env.ACCESS_TOKEN || request.headers.get('Authorization') !== 'Bearer '+env.ACCESS_TOKEN) return send({error:'Unauthorized'},401);
  if(!env.OPENAI_API_KEY || !env.AI_MODEL) return send({error:'Backend not configured'},503);
  try {
   const raw=await request.text();
   if(raw.length>50000) return send({error:'Too large'},413);
   const {messages}=JSON.parse(raw);
   if(!Array.isArray(messages)||messages.length>20||!messages.every(m=>m && ['user','assistant'].includes(m.role)&&typeof m.content==='string'&&m.content.length<=8000)) return send({error:'Invalid messages'},400);
   const response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:env.AI_MODEL,messages:[{role:'system',content:'You are AEVORA, an AI workspace for research and thoughtful dialogue. Be intellectually independent, nonsectarian, respectful, accurate and willing to disagree. Acknowledge uncertainty and do not claim capabilities you lack.'},...messages.map(({role,content})=>({role,content}))],max_completion_tokens:1000}),signal:AbortSignal.timeout(35000)});
   if(!response.ok) return send({error:'Provider unavailable'},502);
   const data=await response.json();
   const reply=data.choices?.[0]?.message?.content;
   return typeof reply==='string' ? send({reply}) : send({error:'No reply'},502);
  } catch { return send({error:'Request failed'},400); }
 }
};