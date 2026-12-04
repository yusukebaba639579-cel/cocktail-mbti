// Editorial pairings for conversation, not a scientific prediction of taste.
const TYPE_PICKS={
 INTJ:["martini","vieux-carre","hanky-panky","manhattan","negroni","boulevardier"],
 INTP:["aviation","trinidad-sour","corpse-reviver-2","china-blue","last-word","daiquiri"],
 ENTJ:["boulevardier","penicillin","sazerac","negroni","manhattan","old-fashioned"],
 ENTP:["last-word","gin-basil-smash","spicy-fifty","mojito","moscow-mule","aviation"],
 INFJ:["french-75","south-side","kir","spritzer","kir-royale"],
 INFP:["bellini","clover-club","fuzzy-navel","amaretto-ginger","grasshopper"],
 ENFJ:["mimosa","paloma","tequila-sunrise","kir-royale","french-75"],
 ENFP:["sex-on-the-beach","jungle-bird","pina-colada","tequila-sunrise","bellini"],
 ISTJ:["old-fashioned","black-russian","gin-tonic","manhattan","rusty-nail"],
 ISFJ:["alexander","bees-knees","irish-coffee","kahlua-milk","amaretto-ginger","bellini"],
 ESTJ:["americano","dark-n-stormy","mint-julep","negroni","old-fashioned","gin-tonic"],
 ESFJ:['kir-royale','paloma','bramble','cassis-orange','shandy','mimosa'],
 ISTP:["rusty-nail","stinger","daiquiri","martini","whiskey-sour"],
 ISFP:["grasshopper","bramble","french-connection","amaretto-ginger","alexander","pina-colada"],
 ESTP:["whiskey-sour","paper-plane","naked-and-famous","margarita","cuba-libre","moscow-mule"],
 ESFP:["cosmopolitan","espresso-martini","new-york-sour","screwdriver","sex-on-the-beach","mimosa"]
};
const TYPE_MOODS={INTJ:'端正な香りと奥行き',INTP:'意外な素材の組み合わせ',ENTJ:'力強い香りと余韻',ENTP:'ひとひねりある爽快感',INFJ:'繊細な香りと静かな華やかさ',INFP:'やわらかな果実の香り',ENFJ:'乾杯を彩る明るい色',ENFP:'遊び心のあるトロピカル感',ISTJ:'長く愛される定番の味',ISFJ:'やさしい甘さとくつろぎ',ESTJ:'輪郭のあるクラシックな味',ESFJ:'親しみやすい華やかさ',ISTP:'シンプルな材料のバランス',ISFP:'色と香りを楽しむ一杯',ESTP:'鮮やかな酸味と爽快感',ESFP:'気分が上がる色と果実感'};
function drinkAllowed(r,strength='any'){
 if(strength==='zero')return r.abv===0;
 if(strength==='low')return r.abv>0&&r.abv<10;
 if(strength==='mid')return r.abv>=10&&r.abv<20;
 if(strength==='high')return r.abv>=20;
 return r.abv>0;
}
function recipeBase(r){return r.ingredients[0][0]}
function recommend({type='',tastes=[],strength='any',scene='',easy=false,history=[],exclude=[],limit=3}={}){
 const picks=TYPE_PICKS[type]||[];
 const pool=RECIPES.filter(r=>drinkAllowed(r,strength)&&(!easy||r.method==='ビルド')&&!exclude.includes(r.id));
 const ranked=pool.map(r=>{
  const i=picks.indexOf(r.id);
  const exact=i<0?0:160-i*12;
  const similarity=type?Math.max(...r.types.map(t=>[...t].filter((x,j)=>x===type[j]).length))*5:0;
  const taste=r.tastes.filter(t=>tastes.includes(t)).length;
  return {r,score:exact+similarity+(taste?220+Math.min(taste-1,2)*15:0)+(r.scene===scene?12:0)};
 }).sort((a,b)=>b.score-a.score||a.r.id.localeCompare(b.r.id));
 const result=[];
 while(ranked.length&&result.length<limit){
  // Exhaust unseen eligible drinks before repeating; never relax alcohol restrictions.
  const fresh=ranked.filter(x=>!history.includes(x.r.id));
  const candidates=fresh.length?fresh:ranked;
  candidates.sort((a,b)=>{
   if(!fresh.length){const order=history.indexOf(a.r.id)-history.indexOf(b.r.id);if(order)return order;}
   const adjusted=x=>x.score-(result.some(y=>recipeBase(y.r)===recipeBase(x.r))?35:0);
   return adjusted(b)-adjusted(a)||a.r.id.localeCompare(b.r.id);
  });
  const next=candidates[0];result.push(next);ranked.splice(ranked.indexOf(next),1);
 }
 return result;
}
const recommendationMemory=new Map();
function recommendationKey(p){return JSON.stringify([p.type||'',p.tastes||[],p.strength||'any',p.scene||'',!!p.easy])}
function recentRecommendations(p){const key=recommendationKey(p);if(recommendationMemory.has(key))return recommendationMemory.get(key);try{const v=JSON.parse(sessionStorage.getItem('ct-picks:'+key)||'[]');if(Array.isArray(v)&&v.every(x=>typeof x==='string'))return v}catch{}return []}
function rememberRecommendations(p,rows){const key=recommendationKey(p),ids=rows.map(x=>x.r.id);const next=[...recentRecommendations(p).filter(id=>!ids.includes(id)),...ids].slice(-RECIPES.length);recommendationMemory.set(key,next);try{sessionStorage.setItem('ct-picks:'+key,JSON.stringify(next))}catch{}}
function recommendationReason(r,p){const parts=[];if(p.tastes?.some(t=>r.tastes.includes(t)))parts.push('選んだ味にマッチ');if(TYPE_PICKS[p.type]?.includes(r.id))parts.push(p.type+'のイメージ：'+TYPE_MOODS[p.type]);else if(p.type)parts.push('飲み方の条件に合わせた別の候補');else parts.push('新しい一杯との出会いに');return parts.join(' / ')}
