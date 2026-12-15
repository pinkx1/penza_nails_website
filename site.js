const person='assets/vika.png',q=s=>document.querySelector(s)
q('#self').setAttribute('href',person);q('#pendant').setAttribute('href',person)
// The full portfolio is already in the HTML. Filters only rearrange existing cards.
const gallery = q('#works')
async function setupGallery() {
  let grid = gallery.querySelector('.spread')
  // A cached page from before the static gallery has an empty .tiles container.
  if (!grid) {
    const response = await fetch('index.html', {cache:'reload'})
    if (!response.ok) return
    const page = new DOMParser().parseFromString(await response.text(), 'text/html')
    grid = page.querySelector('#works .spread')
    if (!grid) return
    gallery.querySelector('.tiles').append(grid)
  }
  const filters = gallery.querySelector('.filters')
  const collection = [...grid.children]
  const cards = new Map([...grid.querySelectorAll('[data-art]')].map(el => [Number(el.dataset.art), el]))
  const groups = [
    ['Все', 'nails-collection', []],
    ['Стилеты', 'nails-three', [10, 4, 7, 2, 13, 5]],
    ['Квадрат', 'nails-three', [1, 8, 9, 11, 3, 12]],
    ['Короткие', 'nails-pair', [6, 14]]
  ]
  function wrap(className, items) {
    const box = document.createElement('div')
    box.className = className
    box.append(...items)
    return box
  }
  const lastPair = grid.querySelector('.last-pair')
  const tail = [...lastPair.children]
  function filterWorks(i) {
    const [, layout, ids] = groups[i]
    const visible = ids.map(id => cards.get(id))
    if (i === 0) {
      lastPair.replaceChildren(...tail)
      grid.replaceChildren(...collection)
    } else if (i === 2) {
      // The final landscape shot shares the last row with two portrait shots.
      const pair = wrap('last-pair', visible.splice(-2))
      grid.replaceChildren(...visible.slice(0,3), wrap('last-row', [visible[3], pair]))
    } else {
      grid.replaceChildren(...visible)
    }
    grid.className = 'spread ' + layout
    Array.from(filters.children).forEach((button, index) => button.setAttribute('aria-pressed', index === i))
  }
  groups.forEach(([label], index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.setAttribute('aria-pressed', index === 0)
    button.addEventListener('click', () => filterWorks(index))
    filters.append(button)
  })
}
setupGallery().catch(error => console.warn('Не удалось обновить каталог', error))

let touched
gallery.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse')return
 const el=e.target.closest('.sample')
 if(!el)return
 clearTimeout(touched)
 el.classList.add('lit')
 touched=setTimeout(()=>gallery.querySelectorAll('.lit').forEach(k=>k.classList.remove('lit')),750)
})

const studio = document.getElementById('studio')
const pieces = studio.querySelectorAll('.studio-pics button')
const fixedStudio = matchMedia('(max-width: 740px), (hover: none) and (pointer: coarse)')
let enlarged = null

function shrinkPhoto() {
  if (!enlarged) return
  enlarged.setAttribute('aria-pressed', 'false')
  enlarged = null
}

function toggleZoom(photo) {
  if (photo === enlarged) return shrinkPhoto()
  shrinkPhoto()
  // Measure the tilted print at its resting size, including any drag offset.
  photo.getAnimations().forEach(animation => animation.finish())
  const rect = photo.getBoundingClientRect()
  const width = document.documentElement.clientWidth
  const height = window.innerHeight
  const scale = Math.min(3.2, width * .92 / rect.width, height * .9 / rect.height)
  function shift(center, size, limit) {
    const margin = size * scale / 2 + 10
    return Math.min(limit - margin, Math.max(margin, center)) - center
  }
  photo.style.setProperty('--zoom', scale)
  photo.style.setProperty('--zoom-x', shift(rect.left + rect.width / 2, rect.width, width) + 'px')
  photo.style.setProperty('--zoom-y', shift(rect.top + rect.height / 2, rect.height, height) + 'px')
  enlarged = photo
  photo.setAttribute('aria-pressed', 'true')
}

function dismissOutside(event) {
  if (enlarged && !enlarged.contains(event.target)) shrinkPhoto()
}
document.addEventListener('pointerdown', dismissOutside)
document.addEventListener('focusin', dismissOutside)
document.addEventListener('keydown', e => { if (e.key === 'Escape') shrinkPhoto() })
window.addEventListener('resize', shrinkPhoto)
window.addEventListener('scroll', shrinkPhoto, {passive:true})

function updateStudioMode() {
  const fixed = fixedStudio.matches
  studio.classList.toggle('fixed-prints', fixed)
  studio.querySelector('.silver-star').disabled = fixed
  pieces.forEach(button => {
    if (fixed) button.removeAttribute('aria-describedby')
    else button.setAttribute('aria-describedby', 'photo-tip')
  })
}
function onStudioChange(handler) {
  if (fixedStudio.addEventListener) fixedStudio.addEventListener('change', handler)
  else fixedStudio.addListener(handler)
}
updateStudioMode()
onStudioChange(updateStudioMode)

pieces.forEach(button => {
  const isPhoto = button.hasAttribute('data-pic')
  let x = 0, y = 0, drag = null, moved = false
  function place(left, top) {
    x = left
    y = top
    button.style.translate = x + 'px ' + y + 'px'
  }
  function bounds() {
    const rect = button.getBoundingClientRect()
    const area = studio.getBoundingClientRect()
    return {
      left: x + area.left - rect.left,
      right: x + area.right - rect.right,
      top: y + q('#bio').getBoundingClientRect().top - rect.top,
      bottom: y + area.bottom - rect.bottom
    }
  }
  function move(left, top, limits) {
    place(Math.max(limits.left, Math.min(limits.right, left)),
          Math.max(limits.top, Math.min(limits.bottom, top)))
  }
  function finish(cancel) {
    if (!drag) return
    button.classList.remove('moving')
    // Keep the address, booking link and both photos reachable.
    const rect = button.getBoundingClientRect()
    const blocked = [...studio.querySelectorAll('a, [data-pic]')].some(el => {
      if (el === button) return false
      const target = el.getBoundingClientRect()
      const cx = target.left + target.width / 2, cy = target.top + target.height / 2
      return cx > rect.left && cx < rect.right && cy > rect.top && cy < rect.bottom
    })
    if (cancel || blocked) place(drag.x, drag.y)
    drag = null
  }
  button.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || drag) return
    moved = false
    // Touch scrolling stays native. Observe taps without capturing the pointer.
    if (fixedStudio.matches) {
      if (isPhoto && e.pointerType === 'touch') {
        drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x, y, tapOnly: true }
      }
      return
    }
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x, y, limits: bounds() }
    button.setPointerCapture(e.pointerId)
  })
  button.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.startX, dy = e.clientY - drag.startY
    if (!moved && Math.hypot(dx, dy) < 6) return
    moved = true
    if (drag.tapOnly || button === enlarged) return
    button.classList.add('moving')
    move(drag.x + dx, drag.y + dy, drag.limits)
  })
  button.addEventListener('pointerup', e => {
    if (e.pointerId !== drag?.id) return
    finish(false)
    if (isPhoto && !moved && e.pointerType === 'touch') {
      toggleZoom(button)
      moved = true // Ignore the browser's follow-up click.
    }
  })
  function cancelDrag(e) {
    if (e.pointerId === drag?.id) finish(true)
  }
  button.addEventListener('pointercancel', cancelDrag)
  button.addEventListener('lostpointercapture', cancelDrag)
  button.addEventListener('click', e => {
    if (isPhoto && (!moved || e.detail === 0)) toggleZoom(button)
    moved = false
  })
  button.addEventListener('keydown', e => {
    if (fixedStudio.matches) return
    if (e.key === 'Escape') finish(true)
    if (button === enlarged) return
    if (e.key === 'Home') { e.preventDefault(); place(0, 0); return }
    const delta = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if (!delta || drag) return
    e.preventDefault()
    drag = {x, y}
    move(x + delta[0]*16, y + delta[1]*16, bounds())
    finish(false)
  })
  function resetPosition() {
    finish(true)
    moved = false
    place(0, 0)
  }
  onStudioChange(resetPosition)
  if (window.ResizeObserver) new ResizeObserver(resetPosition).observe(studio)
  else window.addEventListener('resize', resetPosition)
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
