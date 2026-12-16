"use strict";
function analyze(comparison){
 const a=comparison?.home?.recent,b=comparison?.away?.recent;
 if(comparison?.coverage!=="minimum_sample_met"||!Array.isArray(a)||!Array.isArray(b)||a.length!==5||b.length!==5)return {status:"INSUFFICIENT_DATA",observations:[],note:"No hay cinco encuentros válidos por equipo."};
 const form=r=>({points:r.reduce((s,x)=>s+(x.result==="W"?3:x.result==="D"?1:0),0),goalsFor:r.reduce((s,x)=>s+x.gf,0),goalsAgainst:r.reduce((s,x)=>s+x.ga,0)});
 const home=form(a),away=form(b);
 const observations=[{metric:"recent_form_points",home:home.points,away:away.points,edge:home.points===away.points?"equal":home.points>away.points?"home":"away"},{metric:"recent_goals_scored",home:home.goalsFor,away:away.goalsFor},{metric:"recent_goals_conceded",home:home.goalsAgainst,away:away.goalsAgainst}];
 const profile=r=>({scoredIn:r.filter(x=>x.gf>0).length,cleanSheets:r.filter(x=>x.ga===0).length,winless:r.filter(x=>x.result!=="W").length,averageGoalsFor:r.reduce((s,x)=>s+x.gf,0)/r.length,averageGoalsAgainst:r.reduce((s,x)=>s+x.ga,0)/r.length});
 const venue={home:comparison.home.home||null,away:comparison.away.away||null};
 const h2h=comparison.headToHead?.overall||null;
 return {status:"DESCRIPTIVE",samplePerTeam:5,home,away,observations,profiles:{home:profile(a),away:profile(b)},venue,headToHead:h2h,limitations:["No incorpora lesiones, alineaciones ni fuerza de rivales.","La cobertura del proveedor puede ser incompleta.","No estima probabilidades ni garantiza resultados."]};
}
module.exports={analyze};
