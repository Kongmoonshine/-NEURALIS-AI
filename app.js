import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const stage = document.querySelector('#brain-stage');
const loading = document.querySelector('#loadingCore');
const activityBars = document.querySelector('#activityBars');
for(let i=0;i<34;i++){const bar=document.createElement('i');bar.style.height=(4+Math.random()*14)+'px';bar.style.animationDelay=(Math.random()*.8)+'s';activityBars.appendChild(bar);}

let scene, camera, renderer, controls, particles, links, pulseDots=[], clock3D;
function initNeuralCore(){
  try{
    scene=new THREE.Scene();
    camera=new THREE.PerspectiveCamera(42,stage.clientWidth/stage.clientHeight,.1,100);
    camera.position.set(0,0,8.8);
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(stage.clientWidth,stage.clientHeight);
    renderer.setClearColor(0x000000,0);
    stage.appendChild(renderer.domElement);
    controls=new OrbitControls(camera,renderer.domElement);
    controls.enableDamping=true;controls.enableZoom=false;controls.enablePan=false;controls.autoRotate=true;controls.autoRotateSpeed=.42;
    const group=new THREE.Group();scene.add(group);
    const pts=[], positions=[];
    // Two softly lobed hemispheres create an abstract neural-core silhouette.
    for(let side of [-1,1]){
      for(let i=0;i<680;i++){
        const u=Math.random()*Math.PI*2, v=Math.acos(2*Math.random()-1);
        const x=side*(.18+1.08*Math.sin(v)*Math.cos(u));
        const y=1.42*Math.cos(v)+.10*Math.sin(u*3)*Math.sin(v);
        const z=.82*Math.sin(v)*Math.sin(u);
        const wobble=1+Math.sin(u*5+v*4)*.035;
        pts.push(x*wobble,y*wobble,z*wobble);
      }
    }
    const pos=new Float32Array(pts);
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const mat=new THREE.PointsMaterial({color:0x53e8ff,size:.025,transparent:true,opacity:.88,blending:THREE.AdditiveBlending,depthWrite:false});
    particles=new THREE.Points(geo,mat);group.add(particles);
    // Build a sparse nearest-neighbour web from the live particle positions.
    const vertices=[];
    for(let i=0;i<pts.length/3;i++){
      const a=new THREE.Vector3(pts[i*3],pts[i*3+1],pts[i*3+2]);
      let nearest=[];
      for(let j=i+1;j<pts.length/3;j++){
        const b=new THREE.Vector3(pts[j*3],pts[j*3+1],pts[j*3+2]);
        const d=a.distanceTo(b);
        if(d<.32)nearest.push({j,d});
      }
      nearest.sort((m,n)=>m.d-n.d).slice(0,2).forEach(n=>vertices.push(...a.toArray(),pts[n.j*3],pts[n.j*3+1],pts[n.j*3+2]));
    }
    const lineGeo=new THREE.BufferGeometry();lineGeo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    links=new THREE.LineSegments(lineGeo,new THREE.LineBasicMaterial({color:0x159fc8,transparent:true,opacity:.20,blending:THREE.AdditiveBlending}));
    group.add(links);
    const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,2),new THREE.MeshBasicMaterial({color:0x9af6ff,wireframe:true,transparent:true,opacity:.5}));
    group.add(core);
    for(let i=0;i<18;i++){
      const dot=new THREE.Mesh(new THREE.SphereGeometry(.025,8,8),new THREE.MeshBasicMaterial({color:i%3===0?0x9af6ff:0x168bff}));
      dot.userData={angle:Math.random()*Math.PI*2,radius:.8+Math.random()*1.5,speed:.2+Math.random()*.45,y:(Math.random()-.5)*2.4};
      group.add(dot);pulseDots.push(dot);
    }
    clock3D=new THREE.Clock();
    loading.style.display='none';
    document.querySelector('#nodeCount').textContent=pts.length.toLocaleString()+' NODES';
    document.querySelector('#metricNodes').textContent=pts.length.toLocaleString();
    function animate(){
      requestAnimationFrame(animate);
      const t=clock3D.getElapsedTime();
      particles.material.size=.023+Math.sin(t*2)*.003;
      links.material.opacity=.16+Math.sin(t*1.7)*.06;
      core.rotation.x=t*.16;core.rotation.y=t*.24;core.scale.setScalar(1+Math.sin(t*2)*.08);
      pulseDots.forEach(d=>{d.userData.angle+=d.userData.speed*.008;d.position.set(Math.cos(d.userData.angle)*d.userData.radius,d.userData.y+Math.sin(t*1.2+d.userData.angle)*.08,Math.sin(d.userData.angle)*d.userData.radius*.62)});
      controls.update();renderer.render(scene,camera);
    }
    animate();
    new ResizeObserver(()=>{if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}).observe(stage);
  }catch(err){loading.textContent='3D ENGINE UNAVAILABLE — CHECK WEBGL SUPPORT';console.error(err);}
}
initNeuralCore();

const steps=[...document.querySelectorAll('.process-step')];
const input=document.querySelector('#commandInput'),runButton=document.querySelector('#runButton');
const output=document.querySelector('#outputContent');
let start=Date.now(),busy=false;
function setStep(n){steps.forEach((s,i)=>{s.classList.toggle('active',i===n);s.classList.toggle('done',i<n);s.querySelector('em').textContent=i<n?'COMPLETE':i===n?'RUNNING':'WAITING'});}
function finishSteps(){steps.forEach(s=>{s.classList.remove('active');s.classList.add('done');s.querySelector('em').textContent='COMPLETE'});}
function makeDemoResponse(q){
 const lower=q.toLowerCase();
 if(lower.includes('neural')||lower.includes('network'))return 'NEURAL NETWORK OVERVIEW\n\nA neural network is a computing model inspired by connected neurons. It processes information through layers of connected units. During training, the network adjusts connection weights to reduce errors and improve its output.\n\nKEY CONCEPTS\n• Input layer — receives information.\n• Hidden layers — detect patterns and relationships.\n• Output layer — produces a prediction or result.\n\nThis is a local demonstration response. Connect an AI API to enable real, context-aware reasoning.';
 if(lower.includes('plan')||lower.includes('project'))return 'PROJECT PLAN FRAMEWORK\n\n01 — DEFINE THE GOAL: Describe the intended outcome and how success will be measured.\n02 — BREAK DOWN THE WORK: Divide the project into manageable tasks.\n03 — SET PRIORITIES: Identify dependencies and the most important next action.\n04 — EXECUTE & REVIEW: Track progress and adjust based on evidence.\n\nDEMO MODE: Connect an AI API for a plan tailored to your specific project.';
 return 'COMMAND ANALYZED\n\nThe interface has received your request and completed its visual processing sequence. To produce a reliable, specific answer, NEURALIS needs a connected language-model API.\n\nNEXT STEP\nConnect your preferred AI provider through a secure server-side endpoint. Never place a private API key in browser code.\n\nREQUEST\n'+q;
}
async function runCommand(){
 const q=input.value.trim();if(!q||busy){if(!q)input.focus();return;}
 busy=true;runButton.disabled=true;runButton.querySelector('span').textContent='PROCESSING...';
 document.querySelector('#metricState').textContent='PROCESSING';document.querySelector('#sequenceStatus').textContent='IN PROGRESS';document.querySelector('#outputTag').textContent='PROCESSING REQUEST';
 output.classList.remove('result');output.innerHTML='<div class="output-symbol">N<span>✳</span></div><div><b>NEURAL SEQUENCE INITIATED</b><p>Processing your input through the visual neural simulation...</p></div>';
 const labels=['INPUT ACQUIRED','ANALYSIS ACTIVE','NETWORK LINKED','SYNTHESIS ACTIVE','OUTPUT READY'];
 for(let i=0;i<5;i++){setStep(i);document.querySelector('#activityValue').textContent=(82+Math.random()*16).toFixed(1)+'%';await new Promise(r=>setTimeout(r,650+Math.random()*350));}
 finishSteps();
 const response=makeDemoResponse(q);
 output.classList.add('result');
 output.innerHTML='<div class="output-symbol">N<span>✳</span></div><div><b>NEURALIS / DEMO RESPONSE</b><p></p></div>';
 output.querySelector('p').textContent=response;
 document.querySelector('#metricState').textContent='COMPLETE';document.querySelector('#sequenceStatus').textContent='COMPLETED';document.querySelector('#outputTag').textContent='DEMO OUTPUT GENERATED';
 runButton.disabled=false;runButton.querySelector('span').textContent='INITIATE THINKING';busy=false;
}
runButton.addEventListener('click',runCommand);
input.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')runCommand()});
document.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.prompt;input.focus()}));
document.querySelector('#micButton').addEventListener('click',()=>{
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SpeechRecognition){document.querySelector('#outputTag').textContent='VOICE INPUT NOT SUPPORTED';return;}
 const rec=new SpeechRecognition();rec.lang='th-TH';rec.interimResults=false;
 rec.onstart=()=>document.querySelector('#micButton').textContent='●';
 rec.onend=()=>document.querySelector('#micButton').textContent='⌁';
 rec.onresult=e=>{input.value=e.results[0][0].transcript;input.focus()};
 rec.onerror=()=>{document.querySelector('#outputTag').textContent='VOICE INPUT ERROR'};
 rec.start();
});
document.querySelector('#soundToggle').addEventListener('click',e=>{e.currentTarget.textContent=e.currentTarget.textContent.includes('◖')?'MUTE':'◖))';});
function tick(){const d=new Date();document.querySelector('#clock').textContent=d.toLocaleTimeString('en-GB');const elapsed=Math.floor((Date.now()-start)/1000);document.querySelector('#uptime').textContent=[Math.floor(elapsed/3600),Math.floor(elapsed/60)%60,elapsed%60].map(v=>String(v).padStart(2,'0')).join(':');}
tick();setInterval(tick,1000);