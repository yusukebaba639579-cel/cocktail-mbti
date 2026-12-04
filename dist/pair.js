function pairPick(type,taste,drink){
 const pool=RECIPES.filter(r=>drink==='zero'?r.abv===0:drink==='low'?r.abv>0&&r.abv<10:r.abv>0);
 return pool.map(r=>({r,score:(r.tastes.includes(taste)?100:0)+(r.types.includes(type)?10:0)})).sort((a,b)=>b.score-a.score)[0].r;
}
function pairTopics(a,b,scene){
 const topics=[];
 if(a&&b){
  const prompts=[
   ['休日は外に出たい？家でゆっくりしたい？','ふたりとも、休日に元気を取り戻す過ごし方は？'],
   ['お店は雰囲気で選ぶ？メニューをじっくり見る？','最近「行ってみたい」と思った場所は？'],
   ['相談されたら、一緒に考える？まず気持ちを聞く？','うれしかった気遣いって、どんなこと？'],
   ['デートは計画派？その場で決めたい派？','次のお出かけで、一つだけ決めておくなら？']
  ];
  for(let i=0;i<4;i++)topics.push(prompts[i][a[i]===b[i]?1:0]);
 }else topics.push('自分をひと言で表すなら、どんな人？','休日は予定を決めたい？気分で動きたい？','好きな味や、苦手な食べ物はある？');
 topics.unshift(scene==='message'?'プロフィールで気になった趣味、いつから好きなの？':scene==='event'?'今日ここに来ようと思ったきっかけは？':'今日の一杯、どこが気になって選んだ？');
 return topics;
}
let pairMessage='';
function renderPair(){
 const a=$('#type-a').value,b=$('#type-b').value,scene=$('#pair-scene').value;
 const ra=pairPick(a,$('#taste-a').value,$('#drink-a').value),rb=pairPick(b,$('#taste-b').value,$('#drink-b').value);
 const topics=pairTopics(a,b,scene);
 const typeLine=a&&b?a+' × '+b:a?a+' × まだ知らないあなた':b?'あなた × '+b:'タイプを知る前から、話してみよう。';
 const intro=a&&b?'同じ文字は'+[0,1,2,3].filter(i=>a[i]===b[i]).length+'つ。どこが自分らしいか、本人の言葉で聞いてみよう。':'タイプがわからなくても大丈夫。まずは好きな味と休日の話から。';
 pairMessage=scene==='message'?(a?'私は'+a+'なんだけど、':'')+'MBTIって知ってる？ タイプと好きな味から一杯を選べるのを見つけたよ。私は「'+ra.name+'」だった！ 好きな味は甘め？さっぱり？':scene==='date'?'今日の乾杯、私は「'+ra.name+'」、あなたには「'+rb.name+'」が出たよ。飲みたいものを選びながら、'+topics[1]:'自己紹介に、MBTIと好きな味の話をしてみない？ 私の一杯は「'+ra.name+'」。'+topics[1];
 const box=$('#pair-result');box.hidden=false;
 box.innerHTML='<div class="pair-heading"><p class="eyebrow">YOUR CONVERSATION STARTER</p><h2>'+safe(typeLine)+'</h2><p>'+safe(intro)+'</p></div><div class="pair-picks"><div><h3>あなたに、この一杯</h3>'+card(ra,ra.tastes.includes($('#taste-a').value)?'選んだ味の好みに合わせた一杯':'飲みたいものの条件から選んだ一杯')+'</div><div><h3>お相手に、この一杯</h3>'+card(rb,rb.tastes.includes($('#taste-b').value)?'選んだ味の好みに合わせた一杯':'飲みたいものの条件から選んだ一杯')+'</div></div><div class="conversation"><h3>ひとつ選んで、聞いてみよう</h3><ul class="topic-list">'+topics.map(t=>'<li>'+safe(t)+'</li>').join('')+'</ul><h3>そのまま使えるひと言</h3><p class="muted small">あなたらしい言葉に直して送ってもOK。</p><label for="pair-message">メッセージ例</label><textarea id="pair-message" rows="5">'+safe(pairMessage)+'</textarea><button class="outline" id="copy-pair" type="button">メッセージをコピー</button><p class="small muted" id="copy-status" role="status"></p></div>';
 $('#copy-pair').onclick=async()=>{try{await navigator.clipboard.writeText($('#pair-message').value);$('#copy-status').textContent='コピーしました。好きなアプリに貼り付けて送れます。'}catch{$('#pair-message').focus();$('#pair-message').select();$('#copy-status').textContent='コピーできないため文章を選択しました。長押し、またはCtrl+Cでコピーしてください。'}};
 box.scrollIntoView({behavior:'smooth',block:'start'});
}
for(const id of ['a','b'])$('#type-'+id).insertAdjacentHTML('beforeend',TYPES.map(t=>'<option>'+t+'</option>').join(''));
$('#pair-form').onsubmit=e=>{e.preventDefault();renderPair()};
