const TOOLS = [
  {name:"get_btc_spot_price",description:"Fetch the latest Coinbase BTC-USD spot price.",inputSchema:{type:"object",properties:{},additionalProperties:false}},
  {name:"get_tournament_rules",description:"Return the BTC forecasting tournament schedule, target and scoring rules.",inputSchema:{type:"object",properties:{},additionalProperties:false}},
  {name:"get_bucket_definitions",description:"Return the five forecast outcome buckets and probability requirements.",inputSchema:{type:"object",properties:{},additionalProperties:false}}
 ];
 const RULES = {
  target:"Coinbase BTC-USD daily candle close for 2026-12-30 UTC; candle closes 2026-12-31 00:00 UTC (06:00 Dhaka).",
  deadline:"2026-12-30 12:00 UTC",
  rounds:["Independent forecast","Technical analysis","Market sentiment","Derivatives and liquidity","Macro","Debate","Scenarios","Probabilities","Evidence review","Final forecast"],
  roles:{ChatGPT:"Supervisor, auditor and competitor",Claude:"Risk analyst and critical researcher",Gemini:"Data researcher and verifier"},
  scoring:"Score final forecast by absolute price error; bucket probabilities by Brier score; research quality separately. Do not automatically average forecasts or use majority vote.",
  process:"Lock independent forecasts before reviewing competitors. Label claims VERIFIED, RELAYED or ASSUMPTION; include source timestamps and timezone; distinguish live from delayed data."
 };
 const BUCKETS = {
  A:"Below P0 - 5%",
  B:"P0 - 5% up to but excluding P0 - 2%",
  C:"P0 - 2% through P0 + 2%",
  D:"Above P0 + 2% through P0 + 5%",
  E:"Above P0 + 5%",
  requirement:"Probabilities for A through E must sum to 100%."
 };
 function response(id,result){return new Response(JSON.stringify({jsonrpc:"2.0",id,result}),{headers:{"content-type":"application/json","access-control-allow-origin":"https://claude.ai","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type, mcp-session-id, mcp-protocol-version"}});}
 async function handle(request){
  const origin=request.headers.get("Origin");
  if(origin && !["https://claude.ai","https://www.claude.ai","https://claude.com","https://www.claude.com"].includes(origin)) return new Response("Origin not allowed",{status:403});
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:{"access-control-allow-origin":"https://claude.ai","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type, mcp-session-id, mcp-protocol-version"}});
  if(request.method==="GET") return new Response("BTC Tournament MCP is online. Use POST /mcp for MCP requests.",{headers:{"content-type":"text/plain"}});
  if(request.method!=="POST") return new Response("Method not allowed",{status:405});
  let msg; try{msg=await request.json()}catch{return new Response("Invalid JSON",{status:400});}
  const id=msg.id;
  if(msg.method==="notifications/initialized" || msg.method==="notifications/cancelled") return new Response(null,{status:202});
  if(msg.method==="initialize") return response(id,{protocolVersion:msg.params?.protocolVersion||"2025-03-26",capabilities:{tools:{}},serverInfo:{name:"btc-tournament-mcp",version:"1.0.0"}});
  if(msg.method==="ping") return response(id,{});
  if(msg.method==="tools/list") return response(id,{tools:TOOLS});
  if(msg.method==="tools/call"){
   const name=msg.params?.name;
   if(name==="get_tournament_rules") return response(id,{content:[{type:"text",text:JSON.stringify(RULES,null,2)}]});
   if(name==="get_bucket_definitions") return response(id,{content:[{type:"text",text:JSON.stringify(BUCKETS,null,2)}]});
   if(name==="get_btc_spot_price"){
    try{
     const r=await fetch("https://api.coinbase.com/v2/prices/BTC-USD/spot",{headers:{"accept":"application/json"}});
     if(!r.ok) throw new Error("Coinbase returned HTTP "+r.status);
     const j=await r.json();
     return response(id,{content:[{type:"text",text:JSON.stringify({source:"Coinbase BTC-USD spot",amount:j.data.amount,currency:j.data.currency,retrieved_at:new Date().toISOString(),note:"Spot price is not the tournament's target daily candle close."},null,2)}]});
    }catch(e){return response(id,{isError:true,content:[{type:"text",text:"Could not retrieve Coinbase spot price: "+String(e)}]});}
   }
   return response(id,{isError:true,content:[{type:"text",text:"Unknown tool: "+String(name)}]});
  }
  if(msg.method?.startsWith("notifications/")) return new Response(null,{status:202});
  return response(id,{error:{code:-32601,message:"Method not found"}});
 }
 export default {async fetch(request){const url=new URL(request.url);if(url.pathname!=="/mcp")return new Response("Not found",{status:404});return handle(request);}};
