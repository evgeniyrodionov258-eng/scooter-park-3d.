import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const mount=document.querySelector('#game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9ac5d1); scene.fog=new THREE.Fog(0x9ac5d1,35,110);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,250);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdff5ff,0x59636b,2));
const sun=new THREE.DirectionalLight(0xffffff,2.1);sun.position.set(-12,24,12);sun.castShadow=true;scene.add(sun);
function mat(color,roughness=.85){return new THREE.MeshStandardMaterial({color,roughness})}
function box(name,x,y,z,sx,sy,sz,color){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
const ground=box('ground',0,-.35,0,100,.5,100,0x737d80);
const concrete=mat(0xb7c1c2);
function ramp(x,z,w,h,depth,rot=0){const g=new THREE.BoxGeometry(w,h,depth);const m=new THREE.Mesh(g,concrete);m.position.set(x,h/2-.05,z);m.rotation.z=rot;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
ramp(-8,0,8,.35,7);ramp(8,-2,8,.35,7);
const quarter=new THREE.Group();quarter.position.set(0,0,-12);scene.add(quarter);
const curve=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,1,16),mat(0xb9c4c6)); // decorative rail
const qshape=new THREE.Shape();qshape.moveTo(-7,0);qshape.lineTo(7,0);qshape.lineTo(7,1);qshape.quadraticCurveTo(0,8,-7,1);qshape.lineTo(-7,0);
const qmesh=new THREE.Mesh(new THREE.ExtrudeGeometry(qshape,{depth:5,bevelEnabled:false}),mat(0xadb9bd));qmesh.position.z=-2.5;qmesh.castShadow=true;qmesh.receiveShadow=true;quarter.add(qmesh);
const rail= new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,9,12),mat(0xdde5e7));rail.rotation.z=Math.PI/2;rail.position.set(0,.95,3);rail.castShadow=true;scene.add(rail);
for(let x of [-4,4]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1,10),mat(0x89979b));post.position.set(x,.5,3);scene.add(post)}
// Scooter and simplified rider model
const rider=new THREE.Group();scene.add(rider);
const dark=mat(0x202c32), purple=mat(0x8c65c7), skin=mat(0xd8a783), shirt=mat(0x263e58);
function part(parent,geo,material,x,y,z){const o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
const deck=part(rider,new THREE.BoxGeometry(1.05,.12,.22),purple,0,.42,0);
for(let x of [-.42,.42])part(rider,new THREE.TorusGeometry(.17,.045,10,20),dark,x,.22,0).rotation.y=Math.PI/2;
const stem=part(rider,new THREE.CylinderGeometry(.045,.045,.85,10),dark,.42,.78,0);stem.rotation.z=-.12;
const bar=part(rider,new THREE.BoxGeometry(.62,.07,.07),dark,.37,1.2,0);
const body=part(rider,new THREE.CapsuleGeometry(.19,.57,5,10),shirt,-.08,1.18,0);body.rotation.z=-.12;
const head=part(rider,new THREE.SphereGeometry(.16,16,12),skin,-.11,1.65,0);
const leg1=part(rider,new THREE.CylinderGeometry(.055,.07,.55,8),dark,-.28,.68,.12);leg1.rotation.z=-.35;
const leg2=part(rider,new THREE.CylinderGeometry(.055,.07,.55,8),dark,.12,.68,-.12);leg2.rotation.z=.25;
const arms=part(rider,new THREE.CylinderGeometry(.045,.055,.62,8),skin,.19,1.27,0);arms.rotation.z=-1.05;
rider.position.set(0,0,7);
let speed=0,vy=0,air=false,rotation=0,cash=0,combo=0,camFlip=0,groundY=0;
const held={};let trickText='Готов к катанию';const ui=id=>document.getElementById(id);
function trick(label,amount){if(!air)return;combo++;trickText=label;ui('trick').textContent=label+' · комбо '+combo;cash+=amount;ui('cash').textContent='Баланс: '+cash+' ₽';}
document.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a;b.addEventListener('pointerdown',e=>{e.preventDefault();held[a]=true;if(a==='jump'&&!air){air=true;vy=9+speed*.22;combo=0;rotation=0;trickText='В воздухе'}if(a==='whip')trick('TAILWHIP',100);if(a==='bar')trick('BARSPIN',120);if(a==='spin'){trick('360°',150);rotation+=Math.PI*2}if(a==='camera'&&air){camFlip+=Math.PI;trickText='CAMERA 180°'}if(a==='grind'&&!air&&speed>3){trickText='GRIND';cash+=20;ui('cash').textContent='Баланс: '+cash+' ₽'}});['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>held[a]=false));});
async function landscape(){try{if(screen.orientation?.lock)await screen.orientation.lock('landscape')}catch(e){}}
ui('play').addEventListener('click',()=>{landscape();ui('menu').style.display='none'});
ui('reset').addEventListener('click',()=>{rider.position.set(0,0,7);speed=0;vy=0;air=false;cash=0;combo=0;ui('cash').textContent='Баланс: 0 ₽'});
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.035);
if(held.push)speed+=7*dt;if(held.brake)speed-=13*dt;speed=Math.max(0,Math.min(18,speed));if(!held.push&&!held.brake)speed*=Math.pow(.985,dt*60);
rider.position.z-=speed*dt;
if(air){vy-=22*dt;rider.position.y+=vy*dt;rider.rotation.y=camFlip;if(rider.position.y<=0&&vy<0){rider.position.y=0;vy=0;air=false;trickText=combo?'Приземление · '+combo+' трюков':'Приземление';ui('trick').textContent=trickText;combo=0;camFlip=0;rider.rotation.y=0}}
if(!air){rider.rotation.z=0; if(held.grind&&speed>3)rider.position.x=Math.sin(performance.now()*.001)*.3}
camera.position.lerp(new THREE.Vector3(rider.position.x+5,4.1,rider.position.z+7),.08);camera.lookAt(rider.position.x,1,rider.position.z-3);
ui('speed').textContent='Скорость: '+Math.round(speed*3.6)+' км/ч';renderer.render(scene,camera)}
const clock=new THREE.Clock();animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
