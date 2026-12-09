// i3s26.js — small streaming loader for Esri I3S 1.7 layers (meshpyramids, nodepages, uncompressed geometry): IntegratedMesh with jpg textures,
// or (o.notex) an untextured 3DObject building layer (position + normal, lit material from o.makeMaterial).
// into a three.js scene. Data is streamed from the source service at runtime; nothing is copied or stored by us.
import * as THREE from 'three';
const A=6378137, E2=0.0066943799901413165, D2R=Math.PI/180;
export class I3SMesh{
  constructor(url,o){
    this.url=url.replace(/\/$/,''); this.o=Object.assign({q:1,maxMB:300,tex:1024,jobs:6,pageJobs:4,geoidN:20.09,dy:0,k:1.5,skip:4,maxDepthPx:0},o||{});
    this.M=o.matrix; // ECEF -> scene (THREE.Matrix4)
    this.group=new THREE.Group(); this.group.name='i3s25'; this.group.matrixAutoUpdate=false;
    this.pages=new Map(); this.pageReq=new Set(); this.nodes=new Map(); // index -> node info
    this.loaded=new Map(); this.pending=new Map(); this.queue=[]; this.frame=0; this.bytes=0;
    this.stats={req:0,bytesNet:0,loaded:0,evicted:0,fail:0,drawn:0,pagesNet:0,maxDepth:0,t0:performance.now(),tLast:0};
    this.fr=new THREE.Frustum(); this.pm=new THREE.Matrix4(); this.v=new THREE.Vector3(); this.onMaterial=o.onMaterial||null;
    this.fail=false; this.errs=0;
  }
  ecef(lon,lat,h,out){const sl=Math.sin(lat*D2R), cl=Math.cos(lat*D2R), so=Math.sin(lon*D2R), co=Math.cos(lon*D2R); const N=A/Math.sqrt(1-E2*sl*sl);
    out[0]=(N+h)*cl*co; out[1]=(N+h)*cl*so; out[2]=(N*(1-E2)+h)*sl; return out;}
  toScene(lon,lat,H,out){const e=this.ecef(lon,lat,H+this.o.geoidN,[0,0,0]); const m=this.M.elements;
    out[0]=m[0]*e[0]+m[4]*e[1]+m[8]*e[2]+m[12]; out[1]=m[1]*e[0]+m[5]*e[1]+m[9]*e[2]+m[13]+this.o.dy; out[2]=m[2]*e[0]+m[6]*e[1]+m[10]*e[2]+m[14]; return out;}
  async page(p){ if(this.pages.has(p)||this.pageReq.has(p)) return; if(this.fail&&this.o.notex) return; // the building layer gives up quietly if its service is down if(this.pageReq.size>=this.o.pageJobs) return; this.pageReq.add(p);
    try{const r=await fetch(this.url+'/nodepages/'+p); if(!r.ok) throw new Error('HTTP '+r.status); const j=await r.json(); this.stats.pagesNet++;
      const base=p*64; j.nodes.forEach((n,i)=>{const c=n.obb.center, hs=n.obb.halfSize; const sc=this.toScene(c[0],c[1],c[2],[0,0,0]);
        this.nodes.set(n.index??(base+i),{i:n.index??(base+i),ch:n.children||null,thr:n.lodThreshold||0,mesh:n.mesh||null,c:new THREE.Vector3(sc[0],sc[1],sc[2]),b:new THREE.Box3(new THREE.Vector3(sc[0]-hs[0],sc[1]-hs[2],sc[2]-hs[1]),new THREE.Vector3(sc[0]+hs[0],sc[1]+hs[2],sc[2]+hs[1])),r:Math.hypot(hs[0],hs[1],hs[2]),hs:hs[0],hs1:hs[1],lon:c[0],lat:c[1],H:c[2],d:0});});
      this.pages.set(p,1);}
    catch(e){this.errs++; this.lastErr=String(e); if(p===0) this.fail=true;}
    finally{this.pageReq.delete(p);}
  }
  get(i){const n=this.nodes.get(i); if(!n){this.page(Math.floor(i/64)); return null;} return n;}
  setView(camera,w,h){this.cam=camera; this.vw=w; this.vh=h;}
  update(){ const cam=this.cam; if(!cam) return; this.frame++; cam.updateMatrixWorld();
    this.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.pm);
    this.K=this.vh/(2*Math.tan(cam.fov*D2R/2)); this.cp=cam.position; const want=[]; const draw=[];
    const root=this.get(0); if(!root) return; this.req=want; this.sel(root,draw,0);
    // show exactly the selection
    const keep=new Set(draw.map(n=>n.i)); this.stats.drawn=keep.size;
    for(const [i,L] of this.loaded){ const v=keep.has(i); if(L.mesh.visible!==v) L.mesh.visible=v; if(v) L.used=this.frame; }
    // requests: coarse first, then nearer / bigger on screen
    want.sort((a,b)=>a.d-b.d||b.a-a.a); const free=this.o.jobs-this.pending.size;
    for(let k=0;k<want.length&&k<free+0;k++){ if(this.pending.size>=this.o.jobs) break; this.load(want[k].n); }
    this.evict();
  }
  // node-switching LOD: a node is replaced by its children only when all visible children are ready; until then it stays
  sel(n,out,depth){ n.d=depth;
    if(!this.fr.intersectsBox(n.b)) return true;
    if(this.o.keep&&!this.o.keep(n)) return true;
    const dist=Math.max(1,n.c.distanceTo(this.cp)-n.r*0.5); const dpx=2*n.hs*this.K/dist; const area=dpx*dpx*0.7854*this.o.q;
    const refine=n.ch&&(!n.mesh||area>n.thr);
    if(!refine){ if(!n.mesh) return true; if(this.loaded.has(n.i)){out.push(n); return true;} this.ask(n,area,depth); return false; }
    const ld=n.mesh&&this.loaded.has(n.i);
    if(n.mesh&&!ld&&area<n.thr*this.o.skip){ this.ask(n,area,depth); return false; }
    const sub=[]; let ok=true;
    for(const ci of n.ch){ const c=this.get(ci); if(!c){ok=false; continue;} if(!this.sel(c,sub,depth+1)) ok=false; }
    if(ok){ for(const x of sub) out.push(x); if(depth+1>this.stats.maxDepth) this.stats.maxDepth=depth+1; return true; }
    if(ld){ out.push(n); return true; }
    for(const x of sub) out.push(x); return false;
  }
  ask(n,area,depth){ if(this.pending.has(n.i)) return; const f=this.bad&&this.bad.get(n.i); if(f&&(f.k>=3||performance.now()<f.t)) return; this.req.push({n,a:area,d:depth}); }
  async load(n){ const res=n.mesh.geometry.resource, ctl=new AbortController(); this.pending.set(n.i,ctl); this.stats.req++;
    try{ if(this.o.notex) return await this.loadB(n,res,ctl);
      const [gb,tb]=await Promise.all([fetch(this.url+'/nodes/'+res+'/geometries/0',{signal:ctl.signal}).then(r=>{if(!r.ok) throw new Error('geo '+r.status); return r.arrayBuffer();}),
        fetch(this.url+'/nodes/'+n.mesh.material.resource+'/textures/0',{signal:ctl.signal}).then(r=>{if(!r.ok) throw new Error('tex '+r.status); return r.blob();})]);
      this.stats.bytesNet+=gb.byteLength+tb.size;
      const img=await this.decode(tb);
      const dv=new DataView(gb); const vc=dv.getUint32(0,true); const P=new Float32Array(gb,8,vc*3), UV=new Float32Array(gb,8+vc*24,vc*2);
      const out=new Float32Array(vc*3); const m=this.M.elements, e=[0,0,0]; const cx=n.c.x, cy=n.c.y, cz=n.c.z, N0=this.o.geoidN, dy=this.o.dy;
      for(let i=0;i<vc;i++){ this.ecef(n.lon+P[i*3],n.lat+P[i*3+1],n.H+P[i*3+2]+N0,e);
        out[i*3]=m[0]*e[0]+m[4]*e[1]+m[8]*e[2]+m[12]-cx; out[i*3+1]=m[1]*e[0]+m[5]*e[1]+m[9]*e[2]+m[13]+dy-cy; out[i*3+2]=m[2]*e[0]+m[6]*e[1]+m[10]*e[2]+m[14]-cz; }
      if(this.o.onFirst){ try{ this.o.onFirst(n,out,cx,cz); }catch(_){} }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(out,3)); g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(UV),2));
      g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),n.r);
      const t=new THREE.Texture(img); t.flipY=false; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=this.o.aniso||1; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.needsUpdate=true;
      const mat=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}); if(this.onMaterial) this.onMaterial(mat);
      if(this.o.freeCPU){ const fa=function(){this.array=null;}; g.attributes.position.onUpload(fa); g.attributes.uv.onUpload(fa); t.onUpdate=()=>{ if(img.close) img.close(); t.image={width:img.width,height:img.height}; }; }
      const mesh=new THREE.Mesh(g,mat); mesh.position.copy(n.c); mesh.updateMatrix(); mesh.matrixAutoUpdate=false; mesh.raycast=()=>{}; mesh.visible=false; mesh.frustumCulled=false; mesh.userData.i3s=n.i;
      if(this.pending.get(n.i)!==ctl){g.dispose(); t.dispose(); return;}
      const w=img.width||1024, h=img.height||1024; const by=vc*20+w*h*4*1.33;
      this.group.add(mesh); this.loaded.set(n.i,{mesh,by,used:this.frame}); this.bytes+=by; this.stats.loaded++; this.stats.tLast=performance.now()-this.stats.t0;
    }catch(e){ if(e.name!=='AbortError'){this.errs++; this.stats.fail++; this.lastErr=String(e).slice(0,160); this.bad=this.bad||new Map(); const f=this.bad.get(n.i)||{k:0}; f.k++; f.t=performance.now()+4000*f.k; this.bad.set(n.i,f);} }
    finally{ if(this.pending.get(n.i)===ctl) this.pending.delete(n.i); this.dirty=true; }
  }

  // untextured 3DObject node: header (vertexCount, featureCount), then position f32x3, normal f32x3, uv0 f32x2, color u8x4 per vertex
  async loadB(n,res,ctl){
    const ga=this.o.snap&&n.mesh.attribute?fetch(this.url+'/nodes/'+n.mesh.attribute.resource+'/attributes/'+this.o.snapAttr+'/0',{signal:ctl.signal}).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):null;
    const gb=await fetch(this.url+'/nodes/'+res+'/geometries/0',{signal:ctl.signal}).then(r=>{if(!r.ok) throw new Error('geo '+r.status); return r.arrayBuffer();});
    const ab=ga?await ga:null; this.stats.bytesNet+=gb.byteLength+(ab?ab.byteLength:0);
    const dv=new DataView(gb); const vc=dv.getUint32(0,true); const P=new Float32Array(gb,8,vc*3), NR=new Float32Array(gb,8+vc*12,vc*3);
    const out=new Float32Array(vc*3), nor=new Float32Array(vc*3); const m=this.M.elements, e=[0,0,0]; const cx=n.c.x, cy=n.c.y, cz=n.c.z, N0=this.o.geoidN, dy=this.o.dy;
    for(let i=0;i<vc;i++){ this.ecef(n.lon+P[i*3],n.lat+P[i*3+1],n.H+P[i*3+2]+N0,e);
      out[i*3]=m[0]*e[0]+m[4]*e[1]+m[8]*e[2]+m[12]-cx; out[i*3+1]=m[1]*e[0]+m[5]*e[1]+m[9]*e[2]+m[13]+dy-cy; out[i*3+2]=m[2]*e[0]+m[6]*e[1]+m[10]*e[2]+m[14]-cz;
      // normals are earth-centred (normalReferenceFrame); rotate them with the transform's 3x3 part
      const a=NR[i*3],b=NR[i*3+1],c=NR[i*3+2]; nor[i*3]=m[0]*a+m[4]*b+m[8]*c; nor[i*3+1]=m[1]*a+m[5]*b+m[9]*c; nor[i*3+2]=m[2]*a+m[6]*b+m[10]*c; }
    // snap each building onto our ground: its recorded ground level (attribute, orthometric) is moved to our DEM height at its centre (±8 m)
    if(ab&&ab.byteLength>=8){ try{ const fc=dv.getUint32(4,true), cnt=new DataView(ab).getUint32(0,true);
      if(cnt===fc){ const GL=new Float64Array(ab,8,fc), FR=new Uint32Array(gb,8+vc*36+fc*8,fc*2), t=[0,0,0]; let sn=0;
        for(let k=0;k<fc;k++){ const a=FR[k*2]*3, b=Math.min(vc,(FR[k*2+1]+1)*3); if(b<=a) continue; let sx=0,sz=0,lo=0,la=0; const st=Math.max(1,((b-a)/24)|0); let c=0;
          for(let v=a;v<b;v+=st){ sx+=out[v*3]; sz+=out[v*3+2]; lo+=P[v*3]; la+=P[v*3+1]; c++; }
          sx=sx/c+cx; sz=sz/c+cz; const gy=this.o.snap(sx,sz); if(gy==null) continue;
          this.toScene(n.lon+lo/c,n.lat+la/c,GL[k],t); const dz=Math.max(-8,Math.min(8,gy-t[1])); if(!isFinite(dz)) continue;
          for(let v=a;v<b;v++) out[v*3+1]+=dz; sn++; this.stats.snapSum=(this.stats.snapSum||0)+dz; }
        this.stats.snapN=(this.stats.snapN||0)+sn; } }catch(e){ this.lastErr='snap '+String(e).slice(0,80); } }
    if(this.o.onFirst){ try{ this.o.onFirst(n,out,cx,cz); }catch(_){} }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(out,3)); g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),n.r);
    if(this.o.freeCPU){ const fa=function(){this.array=null;}; g.attributes.position.onUpload(fa); g.attributes.normal.onUpload(fa); }
    const mat=this.o.makeMaterial?this.o.makeMaterial():new THREE.MeshLambertMaterial({color:0xdddddd,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(g,mat); mesh.position.copy(n.c); mesh.updateMatrix(); mesh.matrixAutoUpdate=false; mesh.raycast=()=>{}; mesh.visible=false; mesh.frustumCulled=false; mesh.userData.i3s=n.i;
    if(this.pending.get(n.i)!==ctl){g.dispose(); return;}
    const by=vc*24; this.group.add(mesh); this.loaded.set(n.i,{mesh,by,used:this.frame}); this.bytes+=by; this.stats.loaded++; this.stats.tLast=performance.now()-this.stats.t0;
  }
  async decode(blob){ const T=this.o.tex;
    if(typeof createImageBitmap==='function'){ try{ const b0=await createImageBitmap(blob,{imageOrientation:'none'}); if(b0.width<=T) return b0;
        try{ const b1=await createImageBitmap(b0,{resizeWidth:T,resizeHeight:Math.round(b0.height*T/b0.width),resizeQuality:'medium'}); b0.close&&b0.close(); return b1;}catch(_){ return this.shrink(b0,T); } }catch(_){} }
    const u=URL.createObjectURL(blob); try{ const im=new Image(); im.src=u; await im.decode(); return im.width<=T?im:this.shrink(im,T);} finally{ setTimeout(()=>URL.revokeObjectURL(u),2000); } }
  shrink(src,T){ const c=document.createElement('canvas'); c.width=T; c.height=Math.round(src.height*T/src.width); c.getContext('2d').drawImage(src,0,0,c.width,c.height); if(src.close) src.close(); return c; }
  evict(){ const cap=this.o.maxMB*1e6; if(this.bytes<=cap) return; const c=[...this.loaded].filter(([i,L])=>L.used<this.frame).sort((a,b)=>a[1].used-b[1].used);
    for(const [i,L] of c){ if(this.bytes<=cap*0.85) break; this.group.remove(L.mesh); L.mesh.geometry.dispose(); const mp=L.mesh.material.map; if(mp){ mp.dispose(); if(mp.image&&mp.image.close) mp.image.close(); } if(!L.mesh.material.userData.shared) L.mesh.material.dispose(); this.loaded.delete(i); this.bytes-=L.by; this.stats.evicted++; } }
  // surface height (scene y) under a scene point x,z — for checking the registration
  probe(x,z){ const rc=new THREE.Raycaster(new THREE.Vector3(x,3000,z),new THREE.Vector3(0,-1,0)); let best=null;
    for(const [i,L] of this.loaded){ if(!L.mesh.visible) continue; const hits=[]; if(!L.mesh.geometry.attributes.position.array) continue; THREE.Mesh.prototype.raycast.call(L.mesh,rc,hits); for(const h of hits){ if(best===null||h.point.y>best) best=h.point.y; } } return best; }
  info(){ return {...this.stats, pending:this.pending.size, loadedN:this.loaded.size, MB:Math.round(this.bytes/1e6), netMB:Math.round(this.stats.bytesNet/1e5)/10, errs:this.errs, lastErr:this.lastErr||null, pages:this.pages.size}; }
}
