const topics=Object.keys(motifs)
let current, pair
function openTopic(){
  const url=new URL(location.href)
  current=topics.find(t=>t===url.searchParams.get('topic')) || topics[0]
  const keys=Object.keys(motifs[current].lines)
  const a=keys.find(k=>k===url.searchParams.get('first')) || keys[0]
  const b=keys.find(k=>k!==a && k===url.searchParams.get('second')) || keys.find(k=>k!==a)
  pair=[a,b]
  draw()
}
function choose(topic,first='',second=''){
  const url=new URL(location.href)
  url.search=new URLSearchParams({topic,first,second})
  history.pushState(null,'',url)
  openTopic()
}
function draw(){
  const {question,lines}=motifs[current]
  $('#topic').textContent=current
  $('#question').textContent=question
  $('#topics').innerHTML=topics.map(t=>`<button aria-pressed="${t===current}">${escapeText(t)}</button>`).join('')
  $('#pair').innerHTML=pair.map(id=>{
    const w=works.find(w=>w.id===id)
    const links=themesFor(id).filter(t=>t!==current).map(t=>themeLink(t,id))
    return `<div><a href="poems/${id}.html"><blockquote>${escapeText(lines[id])}</blockquote>
    <small>${w.author}《${escapeText(w.title)}》</small></a>
    <div class="threads">${links.length?'沿此诗读 '+links.join(' '):''}</div></div>`
  }).join('')
  $('#pool').innerHTML=Object.keys(lines).filter(id=>!pair.includes(id)).map(id=>{
    const w=works.find(w=>w.id===id)
    return `<button class="entry" data-key="${id}"><span>${escapeText(lines[id])}</span><b>与第一首对读 · ${w.author}</b></button>`
  }).join('')
}
$('#topics').onclick=e=>{if(e.target.matches('button'))choose(e.target.textContent)}
$('#pool').onclick=e=>{
  const b=e.target.closest('button')
  if(b){ choose(current,pair[0],b.dataset.key); $('#topic').scrollIntoView({block:'center'}) }
}
$('#shuffle').onclick=()=>{
  const rest=Object.keys(motifs[current].lines).filter(k=>!pair.includes(k))
  const take=()=>rest.splice(Math.floor(Math.random()*rest.length),1)[0]
  choose(current,take(),take())
}
window.onpopstate=openTopic
openTopic()
