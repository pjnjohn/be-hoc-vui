# Thêm bạn nhảy 3D cho Studio

Thư mục này chứa các nhân vật 3D (file `.glb`) cho bạn nhảy đứng cạnh bé trong Studio. Mỗi máy giữ tối đa 8 nhân vật 3D; máy yếu sẽ tự lui về bạn nhảy 2D.

## Các bước

1. **Tạo ảnh nhân vật** bằng Gemini. Nhân vật đứng thẳng, hai tay dang ra, nhìn rõ toàn thân, nền trơn.
2. **Dựng 3D** bằng Meshy hoặc Tripo: đưa ảnh vào để dựng mô hình 3D, bấm **Rig** (gắn khung xương), chọn một điệu **Dance**, rồi xuất file **GLB**. Số mặt (polycount) chọn **khoảng 20–30 nghìn mặt**: mô hình nhiều mặt hơn làm iPad cũ giật, test `studio-3d-files` báo lỗi khi file quá 60 nghìn đỉnh. Hình dán (texture) chọn cỡ 1024. Hình dán phải nằm trong file ở dạng PNG hoặc JPEG, không dùng WebP hay KTX2.
3. **Nếu file quá 5 MB**, thu nhỏ bằng lệnh:
   `npx @gltf-transform/cli optimize in.glb out.glb --texture-size 1024 --texture-compress auto --compress meshopt`
   (`--texture-compress auto` giữ hình dán ở dạng PNG hoặc JPEG như file gốc. Đừng đổi thành `webp`, `avif` hay `ktx2`. Kiểm lại: `npx @gltf-transform/cli inspect out.glb`, cột hình dán phải ghi `image/png` hoặc `image/jpeg`.)
4. **Chép file vào thư mục này** (`img/studio/3d/`), rồi mở `js/studio-3d-list.js` thêm một dòng, ví dụ:
   `'buddy-meo': {file:'meo.glb', clip:'Dance', v:1}`
   - `file`: tên file GLB. `clip`: tên điệu nhảy trong file. Nếu gõ sai tên điệu, test `studio-3d-files` sẽ báo lỗi và liệt kê các tên điệu có trong file; chép đúng tên đó vào.
   - `v`: số bản (mặc định 1).
   - `beats` (không bắt buộc): số nhịp của một vòng điệu. Bỏ trống thì điệu nhảy theo nhịp bài hát.
   - `scale` (không bắt buộc): phóng to hay thu nhỏ nhân vật trong khung. Điệu dang tay rộng sẽ trông nhỏ hơn, hãy tăng `scale` lên (ví dụ 1.2).
   - `lift` (không bắt buộc): nâng nhân vật lên khi chân bị chìm xuống đất, tính bằng phần của chiều cao nhân vật. Ví dụ `lift:0.05` là nâng 5% chiều cao.
   - `pic:true`: khi bạn đã làm sẵn ảnh `img/studio/3d/<id>.webp` cho ô trong khay. Không có thì app tự chụp khi mô hình tải xong. **Nên làm ảnh và ghi `pic:true` cho mọi nhân vật chỉ có bản 3D** (không có bạn nhảy 2D cùng id): iPad cũ không chạy được 3D, có ảnh thì bé vẫn thấy nhân vật nhảy bằng ảnh; không có ảnh thì nhân vật bị ẩn khỏi khay trên máy đó.

   Nhân vật **mới** thì thêm một dòng nhóm `'buddy'` vào `STUDIO_ITEMS` trong `js/studio-items.js` (có tên tiếng Việt, tiếng Anh, phiên âm, biểu tượng và màu), id phải trùng với id trong bảng 3D.
5. **Thay một file cũ** bằng file mới cùng tên thì tăng số `v` (ví dụ từ 1 lên 2) để máy cũ tải lại.
6. **Chạy kiểm tra**: `node tests/parallel.mjs 1 studio-3d`. Kết quả phải là PASS.
7. **Giấy phép**: dùng gói của Meshy hoặc Tripo cho phép dùng trong sản phẩm. Không làm nhân vật có bản quyền (Elsa, Hello Kitty...). Giữ lại file giấy phép của mỗi nhân vật (như `LICENSE-robot.txt`).
