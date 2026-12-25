/* Bảng khai báo bạn nhảy 3D của Studio.
   Khoá là id món trong STUDIO_ITEMS (nhóm 'buddy'). Mỗi nhân vật cần:
     file  – tên file GLB nằm trong img/studio/3d/
     clip  – tên điệu nhảy (animation) có trong file GLB
     v     – số bản, tăng lên khi thay file để máy cũ tải lại (mặc định 1)
     beats – số nhịp của một vòng điệu nhảy (không bắt buộc)
     scale – nhân thêm vào chiều cao tự đo (mặc định 1)
     lift  – độ nâng chân, tính theo phần của chiều cao (mặc định 0)
     pic   – true nếu có ảnh chụp sẵn img/studio/3d/<id>.webp cho ô trong khay (không có thì app tự chụp khi mô hình tải xong)
   Thêm nhân vật mới: (1) thêm món nhóm 'buddy' vào js/studio-items.js,
   (2) bỏ file .glb vào img/studio/3d/, (3) thêm một dòng ở đây,
   (4) chạy test studio-3d-files để kiểm file, điệu nhảy và cỡ hình dán. */
const STUDIO_3D = {
  'buddy-robot': {file:'robot.glb', clip:'Dance', v:1}
};
