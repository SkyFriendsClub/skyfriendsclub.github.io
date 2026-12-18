const $ = selector => document.querySelector(selector)
const authors = [...new Set(works.map(w=>w.author))]
const search = $('input'), favorites = !!$('#saved.on')
const poem = works.find(w=>w.id===$('#page')?.dataset.poem)
const params = new URLSearchParams(location.search)
let author = authors.includes(params.get('author')) ? params.get('author') : '全部'
let marks = new Set(), timer
if(search) search.value = params.get('q') || ''

function notice(message){
  clearTimeout(timer)
  $('#notice').textContent = message
  timer = setTimeout(()=>$('#notice').textContent='',3500)
}

function legacyLink(){
  if(!location.hash) return
  const old = works.find(w=>'#'+encodeURIComponent(w.id)===location.hash)
  if(old) location.replace(new URL('poems/'+old.id+'.html',$('.brand').href))
  if(location.hash==='#about') location.replace(new URL('about.html',$('.brand').href))
}
legacyLink()
window.onhashchange=legacyLink

const escapeText = text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;')
function bookmark(w){
  return `<button class="book" data-id="${w.id}" aria-label="收藏《${escapeText(w.title).replaceAll('"','&quot;')}》" aria-pressed="${marks.has(w.id)}"><svg viewBox="0 0 24 24"><path d="M5 3h14v18l-7-5-7 5Z"/></svg></button>`
}
function render(){
  const q=(search?.value || '').trim().toLowerCase()
  const shown=works.filter(w=>(!favorites || marks.has(w.id)) && (author==='全部'||author===w.author)
    && [w.author,w.group,w.title,w.body].some(t=>t.toLowerCase().includes(q)))
  $('#count').textContent='共 '+shown.length+' 篇'
  $('#filters').innerHTML=['全部',...authors].map(a=>`<button aria-pressed="${author===a}" class="${author===a?'active':''}">${a}</button>`).join('')
  $('#grid').innerHTML=shown.map(w=>{
    const lines=w.body.split('\n')
    const i=Math.max(0,lines.findIndex(l=>l.toLowerCase().includes(q)))
    return `<article><a href="poems/${w.id}.html"><h3>${escapeText(w.title)}</h3><span class="author">${w.author}</span><p>${escapeText(lines.slice(i,i+2).join('\n'))}</p></a>${bookmark(w)}</article>`
  }).join('') || `<p>${favorites&&!marks.size?'还没有收藏。点击诗题旁的书签即可收藏。':'没有找到作品，请试试其他作者或关键词。'}</p>`
}

function updateCatalog(){
  const url = new URL(location.href)
  if(search?.value) url.searchParams.set('q',search.value)
  else url.searchParams.delete('q')
  if(author==='全部') url.searchParams.delete('author')
  else url.searchParams.set('author',author)
  history.replaceState(null,'',url)
  render()
}
if(search) search.oninput=updateCatalog
if($('#filters')) $('#filters').onclick=e=>{
  if(e.target.matches('button')){
    author=e.target.textContent
    updateCatalog()
    $('#filters .active').focus({preventScroll:true})
  }
}

function refreshMarks(){
  try { marks=new Set(JSON.parse(localStorage.getItem('poems') || '[]')) }
  catch { notice('无法读取本地收藏，请检查浏览器的网站存储设置。') }
  if(poem) $('#mark').innerHTML=bookmark(poem)
  if($('#grid')) render()
}
window.addEventListener('pageshow', e=>{if(e.persisted) refreshMarks()})
window.addEventListener('storage', refreshMarks)
document.addEventListener('click',e=>{
  const button=e.target.closest('.book')
  if(!button) return
  const id=button.dataset.id
  const next=new Set(marks)
  if(next.has(id)) next.delete(id)
  else next.add(id)
  try { localStorage.setItem('poems', JSON.stringify([...next])) }
  catch { notice('收藏未保存，请检查浏览器的网站存储设置。'); return }
  marks=next
  button.setAttribute('aria-pressed',marks.has(id))
  if(favorites) render()
})

$('#random').onclick=()=>{
  const choices=works.filter(w=>w!==poem)
  const pick=choices[Math.floor(Math.random()*choices.length)]
  location.assign(new URL('poems/'+pick.id+'.html',$('.brand').href))
}
$('#share').onclick=async()=>{
  const url=location.href
  if(navigator.share){
    try { await navigator.share({title:document.title,url}); return }
    catch(error){ if(error.name==='AbortError') return }
  }
  try {
    await navigator.clipboard.writeText(url)
    notice('已复制当前页链接')
  } catch { window.prompt('请复制当前页链接',url) }
}
refreshMarks()

const root = document.documentElement
function updateTheme(){
  const night=root.classList.contains('night')
  $('#theme').title=night?'切换至日间模式':'切换至夜间模式'
  $('#theme').setAttribute('aria-pressed',night)
  $('#theme svg').innerHTML=night?'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>':'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>'
}
$('#theme').onclick=()=>{
  root.classList.add('switching')
  root.classList.toggle('night')
  setTimeout(()=>root.classList.remove('switching'),350)
  try{localStorage.theme=root.classList.contains('night')?'night':'day'}catch{}
  updateTheme()
}
updateTheme()
const themesFor = id=>Object.keys(motifs).filter(t=>Object.hasOwn(motifs[t].lines,id))
const themeLink=(t,id)=>`<a href="${poem?"../":""}imagery.html?topic=${encodeURIComponent(t)}&first=${id}">${escapeText(t)} ›</a>`

