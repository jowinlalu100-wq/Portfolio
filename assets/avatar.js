(()=>{
 const face=document.querySelector('.face'), about=document.querySelector('#about')
 const links=[...face.querySelectorAll('.decal')]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const load=src=>new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.onload=resolve;script.onerror=reject;script.src='assets/'+src+'.js'
  document.head.append(script)
 })
 const observer=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return
  observer.disconnect()
  Promise.all([load('three-avatar'),load('avatar-data')]).then(start).catch(console.warn)
 },{rootMargin:'1200px'})
 observer.observe(about)
 async function start(){
  const T=window.AvatarLib
  const bytes=Uint8Array.fromBase64 ? Uint8Array.fromBase64(window.avatarBytes) : decodeBytes(window.avatarBytes)
  function decodeBytes(raw){
   const str=atob(raw),out=new Uint8Array(str.length)
   for(let i=0;i<out.length;i++)out[i]=str.charCodeAt(i)
   return out
  }
  delete window.avatarBytes
  const {scene:model}=await new T.GLTFLoader().parseAsync(bytes.buffer,'')
  const renderer=new T.WebGLRenderer({alpha:true,antialias:false})
  const canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.02,10)
  const key=new T.DirectionalLight(0xfff3de,1.65),rim=new T.DirectionalLight(0xeaffbf,2)
  key.position.set(2,3,4);rim.position.set(-2,2,-3)
  scene.add(model,key,rim,new T.HemisphereLight(0xffffff,0xffe2d4,2))
  // Recover the cheek positions by casting through the calibrated front view.
  camera.position.set(0,.45,1.72);camera.updateMatrixWorld()
  model.updateMatrixWorld(true)
  const ray=new T.Raycaster(), normals=[]
  function anchor(){
   const hit=ray.intersectObject(model,true)[0]
   normals.push(hit.normal.clone().transformDirection(hit.object.matrixWorld))
   return hit.point
  }
  const anchors=[[134,180],[138,206],[230,178],[222,196],[220,218]].map(([x,y])=>{
   ray.setFromCamera({x:x/180-1,y:1-y/180},camera)
   return anchor()
  })
  // Project the four icon centers from the side cameras used to fit the decals.
  const sideCamera=new T.PerspectiveCamera(32,720/560,.01,20)
  const profiles=[
   ['GitHub','https://github.com/jowinlalu100-wq',-1,350,176],
   ['Instagram','https://www.instagram.com/_its_me_jowin_/',-1,357,253],
   ['LinkedIn','https://linkedin.com/in/jowin-lalu',1,357,143],
   ['AWS Builder','https://builder.aws.com/community/@jowin',1,370,218]
  ]
  for(const [label,url,side,x,y] of profiles){
   sideCamera.position.set(.54*side,.417,.79)
   sideCamera.lookAt(.155*side,.4,.15)
   sideCamera.updateMatrixWorld()
   ray.setFromCamera({x:x/360-1,y:1-y/280},sideCamera)
   const point=anchor()
   const a=document.createElement('a')
   a.className='decal social'
   a.href=url
   a.target='_blank'
   a.rel='noopener noreferrer'
   a.setAttribute('aria-label',label+' profile (opens in new tab)')
   face.append(a)
   links.push(a)
   anchors.push(point)
  }
  canvas.setAttribute('aria-label','Drag to rotate Jowin. Tap a sticker for a resume entry or profile.')
  face.prepend(canvas)
  const poses=[[-.22,.45,1.8,0],[.20,.46,1.68,0],[.74,.46,1.37,.06],[-.57,.50,1.46,-.04],[-.84,.45,1.36,-.08],[-.33,.40,1.47,-.04],[.12,.45,1.82,0]]
  let step=0,drag=null,offset=0,tilt=0,raf=0,last=0
  const points=anchors.map(()=>[0,0]), projected=new T.Vector3(), view=new T.Vector3()
  let fullSize=0, movingSize=0, settleTimer=0
  function paint(now,still=false){
   raf=0
   const pixels=still||reduced?fullSize:movingSize
   if(canvas.width!==pixels)renderer.setSize(pixels,pixels,false)
   const t=reduced?1:Math.max(0,Math.min(5.999,step+1))
   const i=Math.floor(t),u=t-i,k=u*u*(3-2*u)
   const [yaw,y,d,pitch]=poses[i].map((v,j)=>v+(poses[i+1][j]-v)*k)
   if(!drag && !reduced){
    const decay=Math.exp(-Math.min(50,now-last)/230)
    offset*=decay;tilt*=decay
    if(Math.abs(offset)+Math.abs(tilt)>.002)request()
   }
   last=now
   camera.position.set(Math.sin(offset-yaw)*d,y+pitch+tilt,Math.cos(offset-yaw)*d)
   camera.lookAt(0,y,0)
   renderer.render(scene,camera)
   // Project the centers and cull the far cheek without scanning every triangle.
   anchors.forEach((a,j)=>{
    const p=projected.copy(a).project(camera)
    const visible=view.subVectors(camera.position,a).dot(normals[j])>0 && Math.abs(p.x)<1 && Math.abs(p.y)<1
    const link=links[j]
    if(link.hidden===visible)link.hidden=!visible
    if(!visible)return
    const pt=points[j]
    pt[0]=(1+p.x)/2;pt[1]=(1-p.y)/2
    link.style.left=pt[0]*100+'%'
    link.style.top=pt[1]*100+'%'
   })
   clearTimeout(settleTimer)
   if(!still&&!reduced&&!raf)settleTimer=setTimeout(()=>paint(performance.now(),true),150)
  }
  function request(){if(!raf)raf=requestAnimationFrame(paint)}
  function sync(){
   const width=face.offsetWidth,mobile=innerWidth<=760
   fullSize=Math.min(mobile?850:1600,Math.round(width*Math.min(devicePixelRatio,2)))
   movingSize=Math.min(fullSize,mobile?460:680)
   step=(72-about.getBoundingClientRect().top)/document.querySelector('.chapter').offsetHeight
   paint(performance.now(),true)
  }
  // The story already runs inside requestAnimationFrame. Render in the same frame.
  window.showAvatar3D=value=>{
   if(step===value || reduced)return
   step=value
   if(raf)cancelAnimationFrame(raf)
   paint(performance.now())
  }
  function nearest(e){
   const box=canvas.getBoundingClientRect()
   let best=Math.max(.046,19/box.width),index=-1
   points.forEach((pt,j)=>{
    if(links[j].hidden)return
    const delta=Math.hypot((e.clientX-box.left)/box.width-pt[0],(e.clientY-box.top)/box.height-pt[1])
    if(delta<best){best=delta;index=j}
   })
   return index
  }
  canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,offset,tilt,moved:false}
  }
  canvas.onpointermove=e=>{
   if(!drag){const index=nearest(e);canvas.style.cursor=index>=0?'var(--wink),pointer':'';canvas.title=links[index]?.getAttribute('aria-label')||'';return}
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(Math.hypot(dx,dy)>5)drag.moved=true
   offset=drag.offset-dx*5/canvas.clientWidth
   tilt=Math.max(-.42,Math.min(.42,drag.tilt+dy/canvas.clientHeight))
   request()
  }
  canvas.onpointerup=e=>{
   const j=nearest(e)
   if(drag&&!drag.moved&&j>=0){
    ray.setFromCamera(projected.copy(anchors[j]).project(camera),camera)
    const hit=ray.intersectObject(model,true)[0]
    if(hit && hit.point.distanceTo(anchors[j])<.025)links[j].click()
   }
  }
  canvas.onlostpointercapture=()=>{
   drag=null;offset=Math.atan2(Math.sin(offset),Math.cos(offset))
   if(reduced)offset=tilt=0
   request()
  }
  canvas.addEventListener('webglcontextlost',()=>{face.classList.remove('is3d');canvas.hidden=true;face.querySelectorAll(".social").forEach(a=>a.remove());links.slice(0,5).forEach(a=>a.hidden=false);delete window.showAvatar3D})
  face.classList.add('is3d')
  face.style.transform='translate(-50%,-50%)'
  sync()
  new ResizeObserver(sync).observe(face)
 }
})()
