export async function onRequestPost({request,env}) {
  const reply=(body,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});
  try {
    const origin=request.headers.get("Origin");
    if(origin && origin!==new URL(request.url).origin) return reply({error:"Invalid request"},403);
    if(Number(request.headers.get("Content-Length")||0)>4096) return reply({error:"Request too large"},413);
    const raw=await request.text(); if(raw.length>4096) return reply({error:"Request too large"},413);
    const data=JSON.parse(raw);
    const name=String(data.name||"").trim(), email=String(data.email||"").trim();
    if(data.website) return reply({ok:true});
    if(!name||name.length>100||email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||data.consent!==true) return reply({error:"Please enter your name and email and consent to updates."},400);
    const apiKey=String(env.RESEND_API_KEY||"").trim();
    const sender=String(env.SIGNUP_FROM||"").trim();
    if(!apiKey||!sender){console.error("signup_config_missing",{keyPresent:!!apiKey,senderPresent:!!sender});return reply({error:"Signup is temporarily unavailable.",code:"PCM_CONFIG"},503);}
    const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},body:JSON.stringify({from:sender,to:["aquilaconsulting@gmail.com"],subject:"Pussycat Mart Sign Up",text:`Name: ${name}\nEmail: ${email}\nConsent: Launch updates\nSubmitted: ${new Date().toISOString()}`})});
    if(!response.ok){console.error("signup_provider_rejected",{status:response.status});return reply({error:"Signup is temporarily unavailable. Please try again.",code:"PCM_MAIL_"+response.status},502);}
    return reply({ok:true});
  } catch (error) { console.error("signup_exception",{type:error?.name||"Error"}); return reply({error:"Unable to process signup.",code:"PCM_EXCEPTION"},500); }
}
