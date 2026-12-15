const images=["assets/nails-01.jpg","assets/nails-02.jpg","assets/nails-03.jpg","assets/nails-04.jpg","assets/nails-05.jpg","assets/nails-06.jpg","assets/nails-07.jpg","assets/nails-08.jpg","assets/nails-09.jpg","assets/nails-10.jpg","assets/nails-11.jpg","assets/nails-12.jpg","assets/nails-13.jpg","assets/nails-14.jpg"],person='assets/vika.png',q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
q('#self').setAttribute('href',person);q('#pendant').setAttribute('href',person)
const studio = document.getElementById('studio')
const photos = [...studio.querySelectorAll('[data-pic]')].sort((a,b)=>a.dataset.pic-b.dataset.pic)
const viewer = document.querySelector('.visit-gallery')
const [closePhoto, previousPhoto, nextPhoto] = viewer.querySelectorAll('button')
const picture = viewer.querySelector('img')
let currentPhoto = 0

function showPhoto(n) {
  currentPhoto = (n + photos.length) % photos.length
  const button = photos[currentPhoto]
  const source = button.querySelector('img')
  picture.src = source.src
  picture.alt = source.alt
  viewer.querySelector('span').textContent = button.dataset.label + ' · ' + (currentPhoto + 1) + ' / ' + photos.length
  if (!viewer.open) viewer.showModal()
}
photos.forEach((button, i) => button.addEventListener('click', () => showPhoto(i)))
previousPhoto.onclick = () => showPhoto(currentPhoto - 1)
nextPhoto.onclick = () => showPhoto(currentPhoto + 1)
closePhoto.onclick = () => viewer.close()
viewer.onclick = e => { if(e.target === viewer) viewer.close() }
viewer.onkeydown = e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    showPhoto(currentPhoto + (e.key === 'ArrowRight' ? 1 : -1))
  }
}
let swipeStart = null
picture.addEventListener('touchstart', e => { swipeStart = e.touches[0] }, {passive:true})
picture.addEventListener('touchend', e => {
  if (!swipeStart) return
  const dx = e.changedTouches[0].clientX - swipeStart.clientX
  const dy = e.changedTouches[0].clientY - swipeStart.clientY
  if (Math.abs(dx)>42 && Math.abs(dy)<Math.abs(dx)*.7) showPhoto(currentPhoto + (dx<0?1:-1))
  swipeStart = null
}, {passive:true})


const works=[
 ['Чёрное кружево','Тонкая сетка и цветы на серебристом квадрате'],
 ['Лаймовая дымка','Полупрозрачные стилеты с белой паутинкой'],
 ['Золотой рельеф','Объёмные узоры на прозрачной основе'],
 ['Вишнёвое пламя','Бордовый градиент и серебряный огонь'],
 ['Жемчужный блик','Розовые стилеты с золотистым переливом'],
 ['Полевые цветы','Пастельные цветы на коротких ногтях'],
 ['Золото и гранат','Красные камни, золотые цепочки и белый френч'],
 ['Портрет Кали','Роспись на двух ногтях и золотые бусины'],
 ['Красное стекло','Прозрачный квадрат с алыми кончиками'],
 ['Ледяные стилеты','Сиреневые переливы на прозрачной длине'],
 ['Чёрный хром','Серебристые блики и объёмные звёзды'],
 ['Мята с шипами','Длинный квадрат с шипами по краям'],
 ['Лунный свет','Молочные стилеты с серебристой дымкой'],
 ['Розовый нюд','Короткие ногти с полупрозрачным покрытием']
]
const tags=['Все','Стилеты','Квадрат','Короткие']
const seq=[1,10,8,4,11,7,9,5,13,3,6,14,2,12]
const sets=[seq,[10,4,7,2,13,5],[1,8,9,11,3,12],[6,14]]
const tag=n=>sets[3].includes(n)?'Короткие':sets[2].includes(n)?'Квадрат':'Стилеты'
const entry=n=>{
 const [name,desc]=works[n-1],num=String(seq.indexOf(n)+1).padStart(3,'0')
 return '<figure class="sample" data-art="'+n+'"><div class="shot"><img loading="lazy" src="'+images[n-1]+'" draggable="false" alt="'+desc+'"></div><figcaption><span class="serial">'+num+'</span><span class="workname">'+name+'</span><span class="tip">'+tag(n)+'</span></figcaption></figure>'
}
q('.filters').innerHTML=tags.map((s,i)=>'<button type="button" data-set="'+i+'">'+s+'</button>').join('')
function draw(i){
 const ids=sets[i],box=q('.tiles')
 const layout=['nails-collection','nails-three','nails-three','nails-pair'][i]
 const cards=ids.map(entry)
 if(i===0||i===2){
  const pair='<div class="last-pair">'+cards.splice(-2).join('')+'</div>'
  cards.push(i===2?'<div class="last-row">'+cards.pop()+pair+'</div>':pair)
 }
 box.innerHTML='<div class="spread '+layout+'">'+cards.join('')+'</div>'
 all('.filters button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
draw(0)
q('.filters').onclick=e=>{const t=e.target.closest('[data-set]');if(t)draw(+t.dataset.set)}
const gallery=q('#works')
let touched
gallery.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse')return
 const el=e.target.closest('.sample')
 if(!el)return
 clearTimeout(touched)
 el.classList.add('lit')
 touched=setTimeout(()=>gallery.querySelectorAll('.lit').forEach(k=>k.classList.remove('lit')),750)
})



document.addEventListener('click',event=>{
 const a=event.target.closest('a[href^="#"]')
 if(a){event.preventDefault();document.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView({behavior:'smooth'})}
})

;
(()=>{
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 for(const pane of document.querySelectorAll('.pane')){
  const link=pane.parentElement
  link.addEventListener('pointermove',event=>{
   if(calm.matches||event.pointerType==='touch')return
   const {left,top,width,height}=link.getBoundingClientRect()
   pane.style.setProperty('--light-x',100*(event.clientX-left)/width+'%')
   pane.style.setProperty('--light-y',100*(event.clientY-top)/height+'%')
  })
  const reset=()=>{
   pane.style.removeProperty('--light-x')
   pane.style.removeProperty('--light-y')
  }
  link.addEventListener('pointerleave',reset)
  link.addEventListener('pointercancel',reset)
 }
})()

/* A lens for the continuous blue marble background. Only recompute on layout changes. */
;(async()=>{
 const main=document.querySelector('main')
 if(document.body.dataset.scene!=='8'||!window.ResizeObserver)return
 if(location.protocol==='file:')return
 const marble=new Image()
 marble.src=getComputedStyle(main).backgroundImage.slice(5,-2)
 try{await Promise.all([marble.decode(),document.fonts.ready])}catch{return}
 const buffer=document.createElement('canvas'),sample=buffer.getContext('2d',{willReadFrequently:true})
 if(!sample)return
 const panels=[...main.querySelectorAll('.pane')].map(pane=>{
  const glass=document.createElement('canvas')
  const link=pane.parentElement
  const kind=link.matches('.floating')?'bar':link.matches('.book')?'price':link.closest('header')?'header':link.closest('#studio')?'studio':'light'
  const paper=link.closest('#works,#prices,#studio')?getComputedStyle(main).getPropertyValue('--paper').trim():''
  return {pane,glass,link,kind,paper}
 })
 function cast(panel,root,tile){
  const {pane,glass,link,kind,paper}=panel
  const box=link.getBoundingClientRect()
  const w=link.offsetWidth,h=link.offsetHeight
  const x=box.left-root.left+(box.width-w)/2,y=box.top-root.top+(box.height-h)/2
  const key=[w,h,Math.round(x),Math.round(y),Math.round(tile)].join('/')
  if(w===0||h===0||key===panel.key)return
  panel.key=key
  const res=Math.min(2,Math.max(1.5,devicePixelRatio))
  const W=glass.width=Math.round(w*res),H=glass.height=Math.round(h*res),pad=Math.ceil(2.1*H)
  const bw=buffer.width=W+pad*2,bh=buffer.height=H+pad*2
  const sx=tile/marble.naturalWidth,period=marble.naturalHeight*sx
  const dx=((root.width-tile)*.5-x)*res+pad
  const dy=(Math.floor((y-pad/res)/period)*period-y)*res+pad
  if(paper){
   sample.fillStyle=paper
   sample.fillRect(0,0,bw,bh)
  }else{
   for(let top=dy;top<bh;top+=period*res){
    sample.drawImage(marble,dx,top,tile*res,period*res)
   }
  }
  const pixels=sample.getImageData(0,0,bw,bh).data
  const g=glass.getContext('2d'),frame=g.createImageData(W,H),out=frame.data
  const r=H/2,raised=kind!=='bar'
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const xx=i+.5,yy=j+.5
   const a=xx-Math.min(W-r,Math.max(r,xx)),b=yy-r
   const len=Math.hypot(a,b)||.0001,d=Math.min(1,len/r)
   const nx=a/len,ny=b/len
   // The central surface magnifies slightly. The curved wall compresses distant veins.
   const bend=raised ? -H*(1.06*d**8+.08*d**2) : H*(1.91*d**7+.16*d**2)
   let u=i+pad-(xx-W*.5)*(kind==='bar'?.055:.135)+nx*bend
   let v=j+pad-b*.22+ny*bend
   const left=pad-x*res,right=left+root.width*res-1
   if(u<left)u=left+(left-u)
   if(u>right)u=right-(u-right)
   const from=((v|0)*bw+(u|0))*4,to=(j*W+i)*4
   const mean=(pixels[from]+pixels[from+1]*2+pixels[from+2])*.25
   const angle=nx*.65+ny*.76
   const edge=Math.exp(-(((d-.87)/.105)**2))
   const contrast=(kind==='header'?1.04:1.18)+.26*edge
   // The header is recessed. The controls curve out towards the light above left.
   const light=raised
    ? 1-.024*edge-.105*angle*d**2-.049*edge*angle+.09*d**26
    : 1-.09*edge+.115*edge*angle+.36*d**26
   const coverage=kind==='price'?.095:kind==='studio'?.66:kind==='header'?.72:.94
   for(let k=0;k<3;k++){
    const col=(mean-191)*contrast+191+(pixels[from+k]-mean)*1.14
    out[to+k]=col*light
   }
   out[to+3]=255*coverage
  }
  g.putImageData(frame,0,0)
  if(!glass.isConnected)pane.append(glass)
  pane.classList.add('refracting')
 }
 let raf
 const refresh=()=>{
  cancelAnimationFrame(raf)
  raf=requestAnimationFrame(()=>{
   const root=main.getBoundingClientRect(),tile=root.width*parseFloat(getComputedStyle(main).backgroundSize)/100
   if(tile>0)panels.forEach(p=>cast(p,root,tile))
  })
 }
 const observer=new ResizeObserver(refresh)
 observer.observe(main)
 panels.forEach(p=>observer.observe(p.link))
 window.addEventListener('resize',refresh)
 refresh()
})()
