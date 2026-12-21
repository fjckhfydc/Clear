(()=>{
const root=document.getElementById('game'),scene=new THREE.Scene();scene.background=new THREE.Color(0x101b25);scene.fog=new THREE.Fog(0x101b25,18,58);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.1,100);camera.position.set(0,1.7,10);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb8d8ed,0x18212a,1.25));
const light=new THREE.DirectionalLight(0xd7eaff,1.5);light.position.set(-8,14,8);light.castShadow=true;scene.add(light);
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const concrete=mat(0x52616a),dark=mat(0x26343d),metal=mat(0x71838b,.45,.55),glow=mat(0x52d7ff,.25,.2),yellow=mat(0xf3c75b,.4,.1),red=mat(0xff665e,.4);
function block(x,y,z,w,h,d,material=concrete){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
block(0,-.25,0,28,.5,28,dark);block(0,4.25,0,28,.5,28,dark);
for(let x=-14;x<=14;x+=7){block(x,2, -14,.18,4,28,metal);block(x,6, -14,.18,4,28,metal)}
block(0,2,-14,28,4,.2,concrete);block(-14,2,0,.2,4,28,concrete);block(14,2,0,.2,4,28,concrete);
block(0,6,14,28,4,.2,concrete);block(-14,6,0,.2,4,28,concrete);block(14,6,0,.2,4,28,concrete);
// partitions and upper-floor rooms
block(-5,2,-4,.25,4,12,concrete);block(5,2,4,.25,4,12,concrete);block(0,2,6,10,4,.22,concrete);
block(-5,6,3,.25,4,10,concrete);block(5,6,-4,.25,4,12,concrete);block(0,6,-9,10,4,.22,concrete);
// stair ramp connecting floors
const ramp=new THREE.Mesh(new THREE.BoxGeometry(4,.28,10),metal);ramp.position.set(9,2,2);ramp.rotation.x=-.38;scene.add(ramp);ramp.receiveShadow=true;
// lamps
for(const [x,y,z] of [[-8,3,-8],[8,3,-8],[-8,7,8],[8,7,-8],[0,7,0]]){const l=new THREE.PointLight(0x9bdcff,18,12,2);l.position.set(x,y,z);scene.add(l);block(x,y+.15,z,1.1,.12,.5,glow)}
// decorative crates
for(const p of [[-9,0,-2],[8,0,-5],[2,0,10],[-9,4,7],[9,4,3]])block(p[0],.65+p[1],p[2],1.5,1.3,1.5,dark);
// access cards
const cards=[];for(const p of [[-9,0,8],[8,0,-9],[-8,4,-8]]){const c=new THREE.Mesh(new THREE.BoxGeometry(.55,.08,.38),yellow);c.position.set(p[0],p[1]+.9,p[2]);c.rotation.y=.4;scene.add(c);cards.push(c)}
// exit marker
const exit=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.8,.25),glow);exit.position.set(0,1.4,-13.5);scene.add(exit);
const drones=[];for(let i=0;i<5;i++){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.42,18,14),metal);body.scale.set(1, .65,1);g.add(body);const eye=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),red);eye.position.set(0,0,.36);g.add(eye);const ring=new THREE.Mesh(new THREE.TorusGeometry(.55,.045,8,24),glow);ring.rotation.x=Math.PI/2;g.add(ring);g.position.set(-9+i*4,1.35+(i>2?4:0),-7+(i%2)*12);scene.add(g);drones.push({g,origin:g.position.clone(),phase:i*1.7,level:i>2?4:0})}
let yaw=0,pitch=0,keys={},collected=0,active=false,caught=0,joy={x:0,y:0};const ray=new THREE.Raycaster();
function setHint(t){document.getElementById('hint').textContent=t}
function start(){document.getElementById('start').style.display='none';active=true;if(matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.()}
document.getElementById('begin').onclick=start;
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape')document.exitPointerLock?.()});document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;pitch=Math.max(-1.25,Math.min(1.25,pitch))}});
function bindPad(id,cb){const el=document.getElementById(id);let last=null;el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);last={x:e.clientX,y:e.clientY}});el.addEventListener('pointermove',e=>{if(!last)return;const dx=e.clientX-last.x,dy=e.clientY-last.y;last={x:e.clientX,y:e.clientY};cb(dx,dy)});el.addEventListener('pointerup',()=>{last=null;if(id==='move')joy={x:0,y:0}})}
bindPad('move',(dx,dy)=>{joy.x=Math.max(-1,Math.min(1,joy.x+dx/35));joy.y=Math.max(-1,Math.min(1,joy.y+dy/35))});
let swipe=null;renderer.domElement.style.touchAction='none';renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch' && !e.target.closest('#touch'))swipe={x:e.clientX,y:e.clientY,id:e.pointerId}});renderer.domElement.addEventListener('pointermove',e=>{if(!swipe||swipe.id!==e.pointerId)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe={x:e.clientX,y:e.clientY,id:e.pointerId};yaw-=dx*.006;pitch=Math.max(-1.25,Math.min(1.25,pitch-dy*.006))});renderer.domElement.addEventListener('pointerup',()=>swipe=null);
function restart(){camera.position.set(0,1.7,10);yaw=0;pitch=0;setHint('Дрон заметил тебя. Попробуй другой маршрут.')}

// Двухствольное оружие от первого лица
const weapon=new THREE.Group();const gunMat=mat(0x202a31,.35,.7),wood=mat(0x68412c,.65),steel=mat(0x87949a,.3,.8);
const stock=new THREE.Mesh(new THREE.BoxGeometry(.22,.24,.62),wood);stock.position.set(.42,-.38,-.72);weapon.add(stock);
for(const x of [-.055,.055]){const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.72,12),steel);barrel.rotation.x=Math.PI/2;barrel.position.set(.42+x,-.30,-1.12);weapon.add(barrel)}
const receiver=new THREE.Mesh(new THREE.BoxGeometry(.22,.16,.28),gunMat);receiver.position.set(.42,-.30,-.76);weapon.add(receiver);camera.add(weapon);scene.add(camera);
let ammo=2,reloadAt=0;const blood=[];
function splatter(pos){for(let i=0;i<10;i++){const drop=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.045,6,5),new THREE.MeshBasicMaterial({color:0x9d1018}));drop.position.copy(pos);drop.userData.v=new THREE.Vector3((Math.random()-.5)*2,Math.random()*1.8,(Math.random()-.5)*2);scene.add(drop);blood.push({m:drop,life:1})}}
function shoot(){if(!active||performance.now()<reloadAt)return;if(ammo<=0){setHint('Перезарядка...');ammo=2;reloadAt=performance.now()+850;return}ammo--;weapon.position.z=.12;setTimeout(()=>weapon.position.z=0,90);ray.setFromCamera(new THREE.Vector2(0,0),camera);let hit=false;for(const d of drones){const to=d.g.position.clone().sub(camera.position),dist=to.length(),angle=ray.ray.direction.angleTo(to.normalize());if(dist<22&&angle<.13){splatter(d.g.position);d.g.visible=false;hit=true;setTimeout(()=>{d.g.visible=true;d.g.position.copy(d.origin)},1800);break}}setHint(hit?'Попадание! Дрон выведен из строя.':'Выстрел. Патронов: '+ammo);if(ammo===0)reloadAt=performance.now()+850}
document.getElementById('fire').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});document.addEventListener('keydown',e=>{if(e.code==='Space')shoot()});
const clock=new THREE.Clock();
function update(dt,t){if(!active)return;
const forward=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joy.y,side=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;const speed=(keys.ShiftLeft?6:3.7)*dt;
const dir=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
camera.position.addScaledVector(dir,forward*speed);camera.position.addScaledVector(right,side*speed);
camera.position.x=THREE.MathUtils.clamp(camera.position.x,-12.8,12.8);camera.position.z=THREE.MathUtils.clamp(camera.position.z,-12.8,12.8);
camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
const upper=camera.position.y>3.7;document.getElementById('floor').textContent=upper?'2':'1';
drones.forEach((d,i)=>{if(!d.g.visible)return;d.g.position.x=d.origin.x+Math.sin(t*.48+d.phase)*3.2;d.g.position.z=d.origin.z+Math.cos(t*.35+d.phase)*3.2;d.g.rotation.y=t*.5+d.phase;const dist=d.g.position.distanceTo(camera.position);if(dist<1.35){caught++;restart()}});
blood.forEach((b,i)=>{b.life-=dt;b.m.position.addScaledVector(b.m.userData.v,dt);b.m.userData.v.y-=4*dt;if(b.life<=0){scene.remove(b.m);blood.splice(i,1)}});\ncards.forEach((c,i)=>{if(!c.visible)return;c.rotation.y+=dt*1.2;if(c.position.distanceTo(camera.position)<1.5){c.visible=false;collected++;document.getElementById('cards').textContent=collected;setHint('Карта доступа найдена. Осталось: '+(3-collected))}});
if(collected===3){document.getElementById('objective').textContent='Выход разблокирован';exit.material=glow;if(camera.position.distanceTo(exit.position)<2){setHint('МИССИЯ ВЫПОЛНЕНА — ты выбрался!');active=false;document.getElementById('start').style.display='grid';document.querySelector('#start h1').textContent='CLEAR';document.querySelector('#start p').textContent='Отличная работа. Все карты собраны, выход открыт.';document.getElementById('begin').textContent='ИГРАТЬ СНОВА';document.getElementById('begin').onclick=()=>location.reload()}}
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;update(dt,t);weapon.position.x=.0;renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
})();