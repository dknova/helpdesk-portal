HD.lin=c=>new THREE.Color(c).convertSRGBToLinear();
HD.mat=(c,glow=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:HD.lin(c),emissive:HD.lin(c),emissiveIntensity:glow,roughness:.3,metalness:.2},o));
HD.metal=()=>HD.mat(0xaeb4be,0,{metalness:1,roughness:.36,envMapIntensity:.9});
HD.glass=()=>new THREE.MeshPhysicalMaterial({color:HD.lin(0x4f8dff),metalness:0,roughness:.05,clearcoat:1,transparent:true,opacity:.22,depthWrite:false,envMapIntensity:2.5});
HD.mesh=(g,m,x=0,y=0,z=0,shadow=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=shadow;return o};
HD.canvasTexture=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t};
/* printed ticket face, one for each of the six stages */
HD.faces=[['NEW TICKET','#2563eb','Cannot sign in','Submitted by you'],['RECEIVED','#0891b2','Cannot sign in','Logged, priority High'],['ASSIGNED','#7c3aed','Asha Rao','Now owns the ticket'],
 ['IN PROGRESS','#d97706','Investigating','Agent is working on it'],['RESOLUTION','#0d9488','Fix shared','Please check it works'],['COMPLETED','#16a34a','Closed','Request resolved']];
HD.ticketCanvas=i=>{const[title,col,main,note]=HD.faces[i],c=document.createElement('canvas');c.width=520;c.height=320;const g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,520,320);g.fillStyle=col;g.fillRect(0,0,520,86);g.fillStyle='#fff';g.font='bold 42px sans-serif';g.fillText(title,70,58,400);
 g.fillStyle='#101b32';g.font='bold 34px sans-serif';g.fillText('HD-1248',70,132);g.fillStyle='#101b32';g.font='900 58px sans-serif';g.fillText(main,70,192,375);
 g.fillStyle='#1f2a44';g.font='bold 32px sans-serif';g.fillText(note,70,234,390);
 for(let j=0;j<6;j++){g.fillStyle=j<=i?col:'#dde3f0';g.fillRect(70+j*65,266,56,20)}
 if(i===5){g.strokeStyle=col;g.lineWidth=14;g.beginPath();g.moveTo(366,160);g.lineTo(396,192);g.lineTo(452,125);g.stroke()}
 return c};
HD.ticketTexture=i=>{const t=new THREE.CanvasTexture(HD.ticketCanvas(i));t.encoding=THREE.sRGBEncoding;t.repeat.set(1/1.3,1/.8);t.offset.set(.5,.5);return t};
HD.ticketGeometry=()=>{const s=new THREE.Shape(),w=.63,h=.38,r=.1;
 s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,-.12);s.absarc(w,0,.12,-Math.PI/2,Math.PI/2,true);
 s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,.12);s.absarc(-w,0,.12,Math.PI/2,-Math.PI/2,true);
 s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3,curveSegments:20})};
HD.tube=(pts,r,m)=>HD.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),64,r,20),m,0,0,0,false);
