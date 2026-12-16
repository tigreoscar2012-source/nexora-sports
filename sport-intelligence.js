"use strict";
const leagues={premier:"eng.1",seriea:"ita.1",laliga:"esp.1",bundesliga:"ger.1",eredivisie:"ned.1",ligue1:"fra.1",belgium:"bel.1"};
function summarize(events,teamId,now=Date.now()){
 const rows=[];
 for(const e of events||[]){
  if(e.status?.type?.completed!==true||!Number.isFinite(Date.parse(e.date))||Date.parse(e.date)>now)continue;
  const c=e.competitions?.[0]?.competitors||[];
  if(c.length!==2)continue;
  const a=c.find(x=>String(x.team?.id)===String(teamId)),b=c.find(x=>x!==a);
  if(!a||!b||!["home","away"].includes(a.homeAway)||a.score==null||b.score==null||String(a.score).trim()===""||String(b.score).trim()==="")continue;
  const gf=Number(a.score),ga=Number(b.score);
  if(![gf,ga].every(x=>Number.isSafeInteger(x)&&x>=0))continue;
  rows.push({id:String(e.id),date:e.date,venue:a.homeAway,gf,ga,result:gf>ga?"W":gf<ga?"L":"D"});
 }
 const unique=[...new Map(rows.map(x=>[x.id,x])).values()].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
 const stats=r=>({matches:r.length,wins:r.filter(x=>x.result==="W").length,draws:r.filter(x=>x.result==="D").length,losses:r.filter(x=>x.result==="L").length,goalsFor:r.reduce((s,x)=>s+x.gf,0),goalsAgainst:r.reduce((s,x)=>s+x.ga,0)});
 return {overall:stats(unique),home:stats(unique.filter(x=>x.venue==="home")),away:stats(unique.filter(x=>x.venue==="away")),recent:unique.slice(0,5),coverage:unique.length?"observed":"no_data"};
}
function compare(events,homeId,awayId,now=Date.now()){
 if(String(homeId)===String(awayId))throw Error("Equipos idénticos");
 const home=summarize(events,homeId,now),away=summarize(events,awayId,now);
 const h2h=events.filter(e=>{const c=e.competitions?.[0]?.competitors||[];return c.some(x=>String(x.team?.id)===String(homeId))&&c.some(x=>String(x.team?.id)===String(awayId))});
 return {home,away,headToHead:summarize(h2h,homeId,now),coverage:home.overall.matches>=5&&away.overall.matches>=5?"minimum_sample_met":"insufficient",note:"Estadísticas descriptivas; no probabilidades de victoria."};
}
module.exports={leagues,summarize,compare};
