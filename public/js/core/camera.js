HD.createCamera=()=>new THREE.PerspectiveCamera(38,1,.1,100);
HD.resize=(host,r,c)=>{const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h,false);c.aspect=w/h;c.updateProjectionMatrix()};
/* wide screens show the whole pipeline; narrow screens follow the ticket */
HD.moveCamera=(c,x,t)=>{const narrow=c.aspect<1.4,half=narrow?4:10.4,d=Math.max(half/(Math.tan(.332)*c.aspect),narrow?0:6.6),look=narrow?x:0;
 c.position.set(look+Math.sin(t*.25)*.5,d*.34,d*.94);c.lookAt(look,-.25,0)};
