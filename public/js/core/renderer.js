HD.createRenderer=host=>{const r=new THREE.WebGLRenderer({alpha:true,antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));
 r.outputEncoding=THREE.sRGBEncoding;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.85;
 r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;host.prepend(r.domElement);return r};
