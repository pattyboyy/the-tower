import {chromium} from 'playwright'
import {sin,cos} from '../src/navigation.js'
import {resolve} from 'node:path'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try {
const page=await browser.newPage({viewport:{width:1536,height:1024}})
await page.route('http://hall.test/**', r=>r.request().url().endsWith('.js') ? r.fulfill({path:resolve('node_modules/three/build/'+r.request().url().split('/').pop()),contentType:'application/javascript'}):r.fulfill({body:'<body style="margin:0"></body>',contentType:'text/html'}))
await page.goto('http://hall.test/')
await page.evaluate(async ({sin,cos})=>{
const T=await import('/three.module.js')
const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,16/3,-16/3,.01,100)
cam.position.set(0,1.32+sin*40,cos*40)
cam.rotation.x=-Math.asin(sin)
scene.background=new T.Color(0x1b1b1b)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1536,1024)
document.body.appendChild(renderer.domElement)
const g=new T.Group()
g.rotation.y=Math.PI/4
scene.add(g,new T.HemisphereLight(0xe5efff,0x9b7c67,1.1))
const key=new T.DirectionalLight(0xfffff0,1.1)
key.position.set(-3,6,1)
scene.add(key)
function box(x,y,z,w,h,d,c,glow=false) {
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),glow?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c}))
  m.position.set(x,y,z);g.add(m)
}
function light(x,y,z,c,i,d) {
 const l=new T.PointLight(c,i,d,1.7);l.position.set(x,y,z);g.add(l)
}
const concrete=0x625d58,trim=0x44322b
box(0,-.12,0,17.8,.24,3,concrete)
box(0,0,0,17.8,.023,3,0x825940)
box(0,1.55,-1.4,17.8,3.1,.2,0xab8c6e)
box(0,.52,-1.28,17.6,1.04,.05,0x465453)
box(0,1.05,-1.24,17.6,.067,.065,trim)
box(0,.085,-1.24,17.6,.17,.08,trim)
box(0,3.09,-1.4,17.8,.04,.205,concrete)
box(0,.018,.12,17.66,.02,1.36,0x7e3928)
for(const z of [-.47,.71])box(0,.031,z,17.65,.01,.035,0xd1a36d)
for(const [i,x] of [-7.45,-4.22,-.99,2.24].entries()){
 box(x,1.2,-1.19,1.38,2.4,.19,trim)
 box(x,1.14,-1.08,1.13,2.28,.042,i===1?0x316b69:0x74402a)
 box(x,1.8,-1.05,.35,.13,.03,0xc59b56)
 box(x+.43,1.02,-1.02,.092,.095,.105,0xe1b26b)
 box(x,.036,-.83,1.18,.025,.54,0x433631)
 if(i===1){box(x,.05,-1.05,1.13,.035,.03,0xffcb79,true);light(x,.13,-.96,0xff772c,1.1,1.35)}
 const a=x+1.61
 box(a,2.22,-1.15,.22,.36,.15,0xffe3a4,true)
 box(a,2.41,-1.15,.27,.04,.18,trim)
 box(a,2.03,-1.15,.27,.04,.18,trim)
 light(a,2.2,-.8,0xff9d4c,4.7,4.8)
}
box(5.76,1.25,-1.2,2.17,2.5,.22,0x343031)
for(const a of [5.3,6.22])box(a,1.15,-1.07,.89,2.3,.08,0x6c6a61)
box(5.76,2.66,-1.25,.46,.18,.1,0xf4ad4f,true)
box(7.08,1.16,-1.16,.18,.33,.13,0x9f8b61)
box(8.8,1.55,0,.2,3,3,0x625e58)
box(8.68,1.84,.07,.12,2.1,2.05,0x31363a)
for(const z of [-.38,.52]) for(const y of [1.38,2.33])box(8.595,y,z,.06,.87,.8,0x98b0be,true)
box(8.51,.8,.07,.36,.09,2.19,0x80766b)
light(8.1,1.7,.2,0x91caff,6.5,5.6)
for(const s of [1,-1]){g.scale.x=s; renderer.render(scene,cam);window['frame'+s]=renderer.domElement.toDataURL()}
},{sin,cos})
for(const [name,s] of [['hallway',1],['hallway-reverse',-1]]) {
 await page.evaluate(s=>{const img=new Image();img.src=window['frame'+s];document.body.replaceChildren(img);return img.decode()},s)
 await page.screenshot({path:'references/'+name+'.png'})
}
} finally {await browser.close()}

