const verse=$('#verse')
const related=themesFor(poem.id)
if(related.length) $('#related').innerHTML='意象对读　'+related.map(t=>themeLink(t,poem.id)).join(' ')

function applyPrefs(){
  verse.style.fontSize=$('#size').value+'px'
  verse.style.lineHeight=$('#space').value
  verse.style.fontFamily={'宋体':'','楷体':'STKaiti,KaiTi,serif','黑体':'system-ui'}[$('#font').value]
}
for(const field of document.querySelectorAll('#prefs select')){
  try{
    const value=localStorage.getItem('reader-'+field.id)
    if([...field.options].some(o=>o.value===value)) field.value=value
  }catch{}
  field.onchange=()=>{
    applyPrefs()
    try{localStorage.setItem('reader-'+field.id,field.value)}catch{}
  }
}
applyPrefs()
$('#settings').onclick=()=>{
  $('#prefs').hidden=!$('#prefs').hidden
  $('#settings').setAttribute('aria-expanded',!$('#prefs').hidden)
}
function focusMode(enabled){
  document.body.classList.toggle('pure',enabled)
  $('#focus').textContent=enabled?'退出纯净':'纯净阅读'
  if(enabled)window.scrollTo(0,0)
}
$('#focus').onclick=()=>focusMode(!document.body.classList.contains('pure'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#studio').open)focusMode(false)})

const studio=$('#studio'), preview=$('#preview')
const lake=new Image()
lake.src='../lake.webp'
let selection='', selected=new Set(), imageFile, imageUrl
const lines=poem.body.split('\n')
function wrapText(ctx,text,width){
  const result=[]
  for(const source of text.split('\n')){
    let row=''
    for(const char of source){
      if(ctx.measureText(row+char).width>width && !'，。！？、；”》'.includes(char)){
        result.push(row)
        row=''
      }
      row+=char
    }
    result.push(row)
  }
  return result
}
let renderId=0
async function paint(){
  const id=++renderId
  const text=selection || lines.filter((_,i)=>selected.has(i)).join('\n')
  imageFile=null
  preview.hidden=true
  $('#send').disabled=$('#save').disabled=true
  $('#clear').textContent=selection?'改选诗行':'清空'
  if(!text)return
  try{await lake.decode()}catch{}
  if(id!==renderId)return
  const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')
  canvas.width=1080
  ctx.font='48px STKaiti,KaiTi,serif'
  const rows=wrapText(ctx,text,840)
  ctx.font='32px serif'
  const credit=wrapText(ctx,'—— '+poem.author+'《'+poem.title+'》',850)
  if(rows.length>24){$('#studio .hint').textContent='这段文字太长，请减少选中的诗行。';return}
  $('#studio .hint').textContent='点选诗行，或先在正文中划选想分享的片段。'
  canvas.height=Math.max(1080,rows.length*88+credit.length*52+520)
  const h=canvas.height
  ctx.fillStyle='#faf9f4'
  ctx.fillRect(0,0,1080,h)
  if(lake.naturalWidth){
    ctx.drawImage(lake,1040,0,1960,800,0,h-441,1080,441)
    const wash=ctx.createLinearGradient(0,h-441,0,h-345)
    wash.addColorStop(0,'#faf9f4')
    wash.addColorStop(1,'#faf9f400')
    ctx.fillStyle=wash
    ctx.fillRect(0,h-441,1080,100)
  }
  ctx.fillStyle='#183644'
  ctx.font='48px STKaiti,KaiTi,serif'
  let y=(h-380-rows.length*88-credit.length*52)/2+52
  for(const line of rows){ctx.fillText(line,96,y,896);y+=88}
  ctx.font='32px serif'
  ctx.fillStyle='#526b76'
  for(const line of credit){ctx.fillText(line,96,y+15,896);y+=52}
  canvas.toBlob(blob=>{
    if(id!==renderId||!blob)return
    if(imageUrl) URL.revokeObjectURL(imageUrl)
    imageFile=new File([blob],poem.id+'.png',{type:'image/png'})
    imageUrl=URL.createObjectURL(imageFile)
    preview.src=imageUrl
    preview.hidden=false
    $('#send').hidden=!navigator.canShare?.({files:[imageFile]})
    $('#send').disabled=$('#save').disabled=false
  })
}
function selectLines(){
  $('#lines').replaceChildren()
  lines.forEach((line,i)=>{
    if(!line.trim())return
    const b=document.createElement('button')
    b.textContent=line
    b.setAttribute('aria-pressed',selected.has(i))
    b.onclick=()=>{
      selection=''
      if(selected.has(i))selected.delete(i)
      else selected.add(i)
      b.setAttribute('aria-pressed',selected.has(i))
      paint()
    }
    $('#lines').append(b)
  })
  paint()
}
let lastSelection=''
$('#poster').onpointerdown=()=>{
  const s=getSelection()
  lastSelection=verse.contains(s.anchorNode)&&verse.contains(s.focusNode)?s.toString().trim():''
}
$('#poster').onclick=()=>{
  const s=getSelection()
  selection=lastSelection || (verse.contains(s.anchorNode)&&verse.contains(s.focusNode)?s.toString().trim():'')
  lastSelection=''
  selected=new Set(selection?[]:[0])
  selectLines()
  studio.showModal()
  studio.scrollTop=0
}
$('#clear').onclick=()=>{selection='';selected.clear();selectLines()}
$('#dismiss').onclick=()=>studio.close()
$('#save').onclick=()=>{
  const link=document.createElement('a')
  link.href=imageUrl
  link.download=imageFile.name
  link.click()
}
$('#send').onclick=async()=>{
  try{await navigator.share({files:[imageFile]})}
  catch(e){if(e.name!=='AbortError')$('#studio .hint').textContent='此设备无法直接分享，请先下载 PNG。'}
}

