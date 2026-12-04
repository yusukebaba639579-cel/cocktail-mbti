const fs=require('fs'),vm=require('vm'),assert=require('assert');
const c={};vm.createContext(c);vm.runInContext(fs.readFileSync('dist/data.js','utf8')+fs.readFileSync('dist/recommendation.js','utf8')+';this.rs=RECIPES;this.types=TYPES;this.picks=TYPE_PICKS;',c);
assert.equal(c.rs.length,64);assert.equal(c.rs.filter(r=>r.abv>0).length,59);assert.equal(new Set(c.rs.map(r=>r.id)).size,64);
const unusual=c.rs.filter(r=>r.character);assert.equal(unusual.length,24);
for(const r of unusual)assert(Object.values(c.picks).some(ids=>ids.includes(r.id)),'Each new drink is included in an MBTI shortlist');
const first=c.types.map(type=>c.recommend({type,limit:1})[0].r.id);assert.equal(new Set(first).size,16,'First drink must differ across all 16 types');
for(const type of c.types){
 assert(c.picks[type].every(id=>c.rs.some(r=>r.id===id)));
 assert(c.picks[type].some(id=>unusual.some(r=>r.id===id)),'Every type has an unusual choice');
 const history=[];
 for(let i=0;i<59;i++){const [x]=c.recommend({type,history,limit:1});assert(x.r.abv>0);assert(!history.includes(x.r.id),'No repeats until all eligible choices seen');history.push(x.r.id)}
 assert.equal(c.recommend({type,history,limit:1})[0].r.id,history[0]);
 for(const strength of ['any','zero','low','mid','high'])for(const easy of [false,true]){
  const rows=c.recommend({type,strength,easy,tastes:['甘め']});
  assert(rows.length>0);assert.equal(new Set(rows.map(x=>x.r.id)).size,rows.length);
  for(const {r} of rows){assert(c.drinkAllowed(r,strength));if(easy)assert.equal(r.method,'ビルド')}
  const ra=c.recommend({type,strength,limit:1})[0].r;
  const rb=c.recommend({type,strength,exclude:[ra.id],limit:1})[0].r;assert.notEqual(ra.id,rb.id);
 }
}
for(const a of c.types)for(const b of c.types){const ra=c.recommend({type:a,limit:1})[0].r;const rb=c.recommend({type:b,exclude:[ra.id],limit:1})[0].r;assert.notEqual(ra.id,rb.id)}
const p={type:'INTJ',strength:'zero'};const rows=c.recommend(p);c.rememberRecommendations(p,rows);assert.equal(c.recentRecommendations(p).length,3,'Works without sessionStorage');
for(const r of c.rs){assert(fs.existsSync('dist/recipes/'+r.id+'/index.html'));}
const html=fs.readFileSync('dist/index.html','utf8');for(const id of ['drink-a','drink-b','strength'])assert(new RegExp('<select id="'+id+'"><option value="any">').test(html));
console.log('PASS: 64 recipes; 16 distinct MBTI first picks; 59 picks without repeats per type; all strength/easy constraints; 256 pairs without duplicates; storage fallback; default alcohol');
