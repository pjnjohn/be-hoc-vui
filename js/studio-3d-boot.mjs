/* 🎬 Studio – nạp gói three.js (chỉ khi bé chọn bạn nhảy 3D).
   Buddy3D.lib() chèn file này bằng <script type="module">; xong thì gán window.__studio3d
   rồi phát sự kiện 'studio3d-lib'. Lỗi tải gói thì thẻ script báo onerror.
   Nâng cấp three: đổi tên file gói (ví dụ three-studio-171.mjs, xem tools/build-three.mjs) và sửa đường dẫn import dưới đây,
   vì iPad giữ mãi file cũ cùng tên trong bộ nhớ Studio (lấy bộ nhớ trước, không có số bản). */
import { THREE, GLTFLoader, MeshoptDecoder } from '../vendor/three/three-studio.mjs';
window.__studio3d = { THREE, GLTFLoader, MeshoptDecoder };
window.dispatchEvent(new Event('studio3d-lib'));
