// รอยฟันสีน้ำเงินของ Kiran (assets/fx/blue-slash.webp · 4×4 ช่อง 16 เฟรม 25 fps · ภาพจากผู้เล่น)
// SlashFX.hit(a, x, y, k) วางรอยฟันที่กลางตัวเป้า · k = จังหวะที่เท่าไร สลับด้านให้ฟันไปกลับ
const SlashFX=(()=>{
  const img=new Image();img.decoding='async';img.src='assets/fx/blue-slash.webp?v=1';img.decode?.().catch(()=>{})
  const N=16,COLS=4,FPS=25,C=256
  function hit(a,x,y,k=0,big=false){(a.slashes||=[]).push({x,y,at:performance.now(),flip:k%2===1,rot:(k%3-1)*.35,s:big?1.35:1})}
  function draw(g,a,now,sp=1){if(!a.slashes?.length)return
    a.slashes=a.slashes.filter(o=>{const f=Math.floor((now-o.at)/1000*FPS*sp);if(f>=N)return false;if(f<0||!img.complete||!img.naturalWidth)return true
      const sz=img.naturalWidth/COLS,col=f%COLS,row=Math.floor(f/COLS),D=150*o.s
      g.save();g.translate(o.x,o.y);g.rotate(o.rot);if(o.flip)g.scale(-1,1);g.imageSmoothingEnabled=true
      g.drawImage(img,col*sz,row*sz,sz,sz,-D/2,-D/2,D,D);g.globalCompositeOperation='lighter';g.globalAlpha=.35;g.drawImage(img,col*sz,row*sz,sz,sz,-D/2,-D/2,D,D);g.restore();return true})}
  return {hit,draw}
})()
