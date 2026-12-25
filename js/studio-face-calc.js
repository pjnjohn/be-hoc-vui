'use strict';
/* =========================================================
   🎬 STUDIO – đọc khuôn mặt từ 478 điểm của MediaPipe (bản 166)
   Dùng ở js/studio-face-worker.js (Worker) và nạp thường trên trang (để test).
   Vào: L = mảng điểm {x,y} 0–1 của khung camera CHƯA lật; W, H = cỡ khung; bs = {tên: điểm 0–1} nét mặt của MediaPipe (có thể thiếu).
   Ra (toạ độ 0–1 đã lật gương):
     x, y = giữa hai mắt; w = bề rộng mặt / W; rot = góc nghiêng;
     yaw = quay trái/phải (radian, dương = mũi sang phải màn hình); pitch = ngẩng/cúi (dương = cúi);
     pts = {nose, lipTop, mouth, cheekL, cheekR, chin, top, eyeL, eyeR};
     ex = {mouth, blink, smile}: mức há miệng, nhắm mắt, cười (0–1). Có nét mặt của MediaPipe thì dùng, không thì tính từ điểm.
   Bản 176: ex có thêm 16 kênh theo tên ARKit (STUDIO_EX_CH) – giá trị thô 0–1, Left/Right theo bé (mắt trái CỦA BÉ). Vẽ nhân vật soi gương
     thì đổi chéo Left/Right (StudioExpr.mirror). M = ma trận biến đổi khuôn mặt 4×4 (cột trước) của MediaPipe: có thì yaw/pitch lấy từ đó
     (chính xác hơn), pose='mat'; không có (máy chậm) thì ước lượng từ điểm như cũ, pose='pts'.
   ========================================================= */
const STUDIO_EX_CH = ['jawOpen','eyeBlinkLeft','eyeBlinkRight','mouthSmileLeft','mouthSmileRight','browInnerUp','browOuterUpLeft','browOuterUpRight',
  'mouthPucker','cheekPuff','eyeLookUpLeft','eyeLookUpRight','eyeLookDownLeft','eyeLookDownRight','eyeLookOutLeft','eyeLookOutRight'];
function studioFaceCalc(L, W, H, bs, M){
  const P=i=>({x:1-L[i].x, y:L[i].y}), D=(a,b)=>Math.hypot((a.x-b.x)*W, (a.y-b.y)*H), cl=(v,a,b)=>Math.max(a, Math.min(b, v)), mid=(a,b)=>({x:(a.x+b.x)/2, y:(a.y+b.y)/2});
  let a=P(33), b=P(263); if(a.x>b.x){ const t=a; a=b; b=t; }   // a: mắt bên trái màn hình
  let c1=P(234), c2=P(454); if(c1.x>c2.x){ const t=c1; c1=c2; c2=t; }
  const fw=D(c1, c2), eye=mid(a, b), nose=P(1), chin=P(152);
  let cL=P(205), cR=P(425); if(cL.x>cR.x){ const t=cL; cL=cR; cR=t; }
  const t=(nose.x-c1.x)/Math.max(1e-6, c2.x-c1.x), r=(nose.y-eye.y)/Math.max(1e-6, chin.y-eye.y);
  let yaw=Math.asin(cl((t-0.5)*2, -0.95, 0.95)), pitch=cl((r-0.45)*2.2, -1, 1), pose='pts';
  if(M && M.length>=16 && isFinite(M[8]) && isFinite(M[9])){   // trục nhìn của mặt = cột 3 của ma trận (camera chưa lật: x sang phải ảnh, y lên trên)
    yaw=-Math.asin(cl(M[8], -0.95, 0.95)); pitch=cl(Math.asin(cl(-M[9], -1, 1))*1.6, -1, 1); pose='mat'; }
  // nét mặt
  const g=k=>bs && typeof bs[k]==='number' ? bs[k] : null;
  const open=D(P(13), P(14))/fw, ear=(D(P(159), P(145))/Math.max(1e-6, D(P(33), P(133))) + D(P(386), P(374))/Math.max(1e-6, D(P(263), P(362))))/2;
  const mouth = g('jawOpen')!=null ? cl((g('jawOpen')-0.05)/0.45, 0, 1) : cl((open-0.03)/0.13, 0, 1);
  const blink = g('eyeBlinkLeft')!=null ? cl(((g('eyeBlinkLeft')+g('eyeBlinkRight'))/2-0.25)/0.45, 0, 1) : cl((0.24-ear)/0.14, 0, 1);
  const smile = g('mouthSmileLeft')!=null ? cl(((g('mouthSmileLeft')+g('mouthSmileRight'))/2-0.2)/0.5, 0, 1) : cl((D(P(61), P(291))/fw-0.42)/0.1, 0, 1);
  // 16 kênh ARKit: có nét mặt của MediaPipe thì lấy thẳng, không thì ước lượng từ điểm (mắt phải của bé: 33/133/159/145, trái: 263/362/386/374)
  const ex={mouth, blink, smile};
  if(bs){ for(const k of STUDIO_EX_CH) ex[k]=cl(+bs[k]||0, 0, 1); }
  else {
    const R={o:33, i:133, t:159, b:145, br:105, ir:468}, Lf={o:263, i:362, t:386, b:374, br:334, ir:473}, mm=mid(P(13), P(14));
    const earOf=E=>D(P(E.t), P(E.b))/Math.max(1e-6, D(P(E.o), P(E.i)));
    [[R,'Right'],[Lf,'Left']].forEach(([E, s])=>{ const e=earOf(E); ex['eyeBlink'+s]=cl((0.24-e)/0.14, 0, 1);
      ex['browOuterUp'+s]=cl(((P(E.o).y-P(E.br).y)*H/fw-0.12)/0.06, 0, 1);
      let up=0, dn=0, out=0;
      if(L.length>E.ir && e>0.15){ const ir=L[E.ir], o=L[E.o], n=L[E.i], tp=L[E.t], bt=L[E.b];
        const tx=(ir.x-n.x)/((o.x-n.x)||1e-6), ty=(ir.y-tp.y)/((bt.y-tp.y)||1e-6); out=cl((tx-0.55)/0.25, 0, 1); up=cl((0.42-ty)/0.2, 0, 1); dn=cl((ty-0.58)/0.2, 0, 1); }
      ex['eyeLookUp'+s]=up; ex['eyeLookDown'+s]=dn; ex['eyeLookOut'+s]=out; });
    ex.jawOpen=cl((open-0.03)/0.13, 0, 1);
    ex.mouthSmileRight=cl(((mm.y-P(61).y)*H/fw+0.01)/0.07, 0, 1); ex.mouthSmileLeft=cl(((mm.y-P(291).y)*H/fw+0.01)/0.07, 0, 1);
    ex.browInnerUp=cl((((P(159).y-P(107).y)+(P(386).y-P(336).y))/2*H/fw-0.14)/0.06, 0, 1);
    ex.mouthPucker=cl((0.40-D(P(61), P(291))/fw)/0.1, 0, 1); ex.cheekPuff=0;
  }
  return {x:eye.x, y:eye.y, w:fw/W, rot:Math.atan2((b.y-a.y)*H, (b.x-a.x)*W), yaw, pitch, pose,
    pts:{nose, lipTop:P(0), mouth:mid(P(13), P(14)), cheekL:cL, cheekR:cR, chin, top:P(10), eyeL:a, eyeR:b}, ex};
}
if(typeof self!=='undefined'){ self.studioFaceCalc=studioFaceCalc; self.STUDIO_EX_CH=STUDIO_EX_CH; }
