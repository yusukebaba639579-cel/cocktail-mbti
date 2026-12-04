const fs = require('fs'), vm = require('vm'), assert = require('assert');
const origin = 'https://cocktail-type-baba-1203.littledate64.chatgpt.site';
const c = {}; vm.createContext(c); vm.runInContext(fs.readFileSync('dist/data.js','utf8')+';this.recipes=RECIPES;this.types=TYPES;',c);
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const json = x => JSON.stringify(x).replace(/</g,'\\u003c');
const pages = [{path:'/', title:'MBTIで会話がはじまる｜ふたりのカクテル選び | Cocktail Type', description:'マッチングアプリや初デートの会話に。ふたりのMBTI・16タイプと味の好みから、一杯と会話のお題を提案。送れるメッセージ例やノンアルコールも、登録不要で楽しめます。'}];
for(const r of c.recipes) pages.push({path:'/recipes/'+r.id+'/',title:r.name+'の作り方・材料と分量 | Cocktail Type',description:r.name+'の家庭向けレシピ。'+r.description+' 材料と1杯分の分量、'+r.method+'での作り方を紹介します。',name:r.name});
for(const t of c.types) pages.push({path:'/types/'+t.toLowerCase()+'/',title:t+'におすすめのカクテル・レシピ | Cocktail Type',description:t+'のイメージから選ぶカクテルを紹介。味の特徴と材料・作り方をチェックできます。性格タイプによる推薦はエンターテインメントとして、実際の味の好みを優先して楽しめます。',name:t+'におすすめのカクテル'});
for(const p of pages) {
 const file='dist'+(p.path==='/'?'/index.html':p.path+'index.html');
 let html=fs.readFileSync(file,'utf8').replace(/<title>[\s\S]*?<\/title>/,'<title>'+esc(p.title)+'</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(p.description)+'">').replace(/<!-- seo-head -->[\s\S]*?<!-- \/seo-head -->/,'');
 const url=origin+p.path;
 const ld=p.path==='/'?{'@context':'https://schema.org','@type':'WebSite',name:'Cocktail Type',url,description:p.description,inLanguage:'ja'}:{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Cocktail Type',item:origin+'/'},{'@type':'ListItem',position:2,name:p.name,item:url}]};
 html=html.replace('</head>','<!-- seo-head --><link rel="canonical" href="'+url+'"><meta property="og:type" content="website"><meta property="og:locale" content="ja_JP"><meta property="og:site_name" content="Cocktail Type"><meta property="og:title" content="'+esc(p.title)+'"><meta property="og:description" content="'+esc(p.description)+'"><meta property="og:url" content="'+url+'"><meta name="twitter:card" content="summary"><script type="application/ld+json">'+json(ld)+'</script><!-- /seo-head --></head>');
 if(p.path==='/'){
  html=html.replace('今のあなたを、教えて。','好みから見つけるカクテル診断').replace('次のお気に入りを探そう。','カクテルレシピ図鑑・64種類');
  const nav='<section id="recipe-index"><h2>カクテルの材料・作り方を読む</h2><p>定番からノンアルコールまで、1杯分の材料と作り方を紹介します。</p><ul class="seo-links">'+c.recipes.map(r=>'<li><a href="/recipes/'+r.id+'/">'+esc(r.name)+'の作り方</a></li>').join('')+'</ul><h2>16タイプ別のおすすめカクテル</h2><p>性格タイプは一杯を選ぶきっかけに。味の好みを優先した診断も楽しめます。</p><ul class="seo-links">'+c.types.map(t=>'<li><a href="/types/'+t.toLowerCase()+'/">'+t+'のおすすめ</a></li>').join('')+'</ul></section>';
  html=html.replace(/<!-- seo-index -->[\s\S]*?<!-- \/seo-index -->/,'').replace('</main>','<!-- seo-index -->'+nav+'<!-- /seo-index --></main>');
 }
 fs.writeFileSync(file,html);
}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(p=>'<url><loc>'+origin+p.path+'</loc></url>').join('')+'</urlset>\n');
fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n');
let css=fs.readFileSync('dist/style.css','utf8');
if(!css.includes('/* seo-links */')) fs.appendFileSync('dist/style.css','\n/* seo-links */\n.seo-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px 24px;padding-left:1.25rem}.seo-links a{text-decoration:underline;text-underline-offset:3px}#recipe-index h2{margin-top:2rem}\n');
assert.equal(pages.length,1+c.recipes.length+c.types.length);
for(const p of pages){const h=fs.readFileSync('dist'+(p.path==='/'?'/index.html':p.path+'index.html'),'utf8');assert.equal((h.match(/rel="canonical"/g)||[]).length,1);assert(h.includes('href="'+origin+p.path+'"'));assert.equal((h.match(/<h1[ >]/g)||[]).length,1);for(const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(m[1]);}
console.log('PASS: '+pages.length+' canonical pages, metadata, JSON-LD, sitemap, static navigation');
