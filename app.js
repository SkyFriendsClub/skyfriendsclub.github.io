const $ = selector => document.querySelector(selector)
const authors = [...new Set(works.map(w=>w.author))]
const search = $('input'), reader = $('dialog')
let author='全部', favorites=false, shown=[], marks=new Set()
try { marks=new Set(JSON.parse(localStorage.poems || '[]')) } catch {}
const escapeText = text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;')
function bookmark(w){
  return `<button class="book" data-id="${w.id}" aria-label="收藏《${escapeText(w.title).replaceAll('"','&quot;')}》" aria-pressed="${marks.has(w.id)}"><svg viewBox="0 0 24 24"><path d="M5 3h14v18l-7-5-7 5Z"/></svg></button>`
}
function render(){
  const q=search.value.trim().toLowerCase()
  shown=works.filter(w=>(!favorites || marks.has(w.id)) && (author==='全部'||author===w.author)
    && [w.author,w.group,w.title,w.body].some(t=>t.toLowerCase().includes(q)))
  $('#heading').textContent=favorites?'我的收藏':'诗作目录'
  $('#count').textContent='共 '+shown.length+' 篇'
  $('#saved').classList.toggle('on',favorites)
  $('#all').classList.toggle('on',!favorites)
  $('#filters').innerHTML=['全部',...authors].map(a=>`<button aria-pressed="${author===a}" class="${author===a?'active':''}">${a}</button>`).join('')
  $('#grid').innerHTML=shown.map(w=>{
    const lines=w.body.split('\n')
    const i=Math.max(0,lines.findIndex(l=>l.toLowerCase().includes(q)))
    return `<article><a href="#${w.id}"><h3>${escapeText(w.title)}</h3><span class="author">${w.author}</span><p>${escapeText(lines.slice(i,i+2).join('\n'))}</p></a>${bookmark(w)}</article>`
  }).join('') || `<p>${favorites&&!marks.size?'还没有收藏。点击诗题旁的书签即可收藏。':'没有找到作品，请试试其他作者或关键词。'}</p>`
}
function switchTab(saved){
  favorites=saved
  author='全部'
  search.value=''
  render()
  $('main').scrollIntoView({block:'start'})
}
$('#saved').onclick=()=>switchTab(true)
$('#all').onclick=()=>switchTab(false)
$('#filters').onclick=e=>{
  if(e.target.matches('button')){
    author=e.target.textContent
    render()
    $('#filters .active').focus({preventScroll:true})
  }
}
search.oninput=render
$('#random').onclick=()=>{location.hash=works[Math.floor(Math.random()*works.length)].id}
document.addEventListener('click',e=>{
  const button=e.target.closest('.book')
  if(!button)return
  const id=button.dataset.id
  if(marks.has(id))marks.delete(id)
  else marks.add(id)
  try{localStorage.poems=JSON.stringify([...marks])}catch{}
  button.setAttribute('aria-pressed',marks.has(id))
  render()
})
function route(){
  const w=works.find(w=>'#'+encodeURIComponent(w.id)===location.hash)
  document.title='天友社诗集'
  if(location.hash==='#about'){
    $('#page').innerHTML=`<h2 id="title">关于天友社</h2>
    <p>这里保存着我们高中时在天友社写下的诗。卷首的句子出自文未的《睡》。</p>
    <p>诗集按七份署名文稿整理，保留原稿中的用字、标点与分行。部分组诗合为一篇，未单列标题的作品以首句索引。</p>
    <h3>下载原稿</h3>
    <p>${authors.map(a=>`<a download href="originals/${a}.txt">${a}.txt</a>`).join(' ')}</p>
    <small>收藏仅保存在当前浏览器中。</small>
    <div class="steps"><a href="https://github.com/SkyFriendsClub/skyfriendsclub.github.io">天友社 · GitHub</a></div>`
  }else if(w){
    document.title=w.title+' · '+w.author+' | 天友社诗集'
    const list=shown.includes(w)?shown:works
    const i=list.indexOf(w)
    $('#page').innerHTML=`<h2 id="title">${escapeText(w.title)}</h2>
    <div class="row"><span class="author">${w.author}</span>${bookmark(w)}</div>
    <small>${escapeText(w.group)}${w.first?'原稿未单列标题，以首句索引':''}</small>
    <p></p><div class="row steps">
    ${i>0?`<a href="#${list[i-1].id}">← 上一篇</a>`:'<span></span>'}
    <button id="return">返回目录</button>
    ${i+1<list.length?`<a href="#${list[i+1].id}">下一篇 →</a>`:'<span></span>'}</div>`
    $('#page p').textContent=w.body
    $('#return').onclick=closeReader
  }else{
    reader.close()
    return
  }
  reader.showModal()
  reader.scrollTop=0
}
function closeReader(){
  history.replaceState(null,'',location.pathname+location.search)
  route()
}
$('#close').onclick=closeReader
reader.oncancel=closeReader
reader.onclick=e=>{if(e.target===reader)closeReader()}
window.onhashchange=route
render()
route()
