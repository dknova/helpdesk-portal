/* studio reflections built from plain panels, then key, rim and accent lights */
HD.addLights=(s,r)=>{const env=new THREE.Scene();env.background=new THREE.Color(0x3a404c);
 [[0,9,0,14,8,0xffffff,3],[-9,2,3,6,7,0xdfe6f5,1.6],[9,3,2,5,7,0xfff2e2,1.8],[0,3,11,12,3,0xbcd0ff,1.2]].forEach(([x,y,z,w,h,c,k])=>{
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)});
 const pm=new THREE.PMREMGenerator(r);s.userData.env=pm.fromScene(env,.03);s.environment=s.userData.env.texture;pm.dispose();
 env.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});
 s.add(new THREE.HemisphereLight(0xf2f5ff,0x6b7280,.35));
 const key=new THREE.DirectionalLight(0xfff4e6,1.5);key.position.set(-4,9,6);key.castShadow=true;key.shadow.mapSize.set(2048,1024);key.shadow.radius=4;key.shadow.bias=-.0004;
 Object.assign(key.shadow.camera,{left:-11,right:11,top:6,bottom:-6});s.add(key);
 const rim=new THREE.DirectionalLight(0xbcd0ff,.35);rim.position.set(5,3,-6);s.add(rim)};
