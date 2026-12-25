# MediaPipe cho 🎬 Studio của bé

- `vision_bundle.mjs`, `wasm/vision_wasm_module_internal.*`, `LICENSE`: gói npm `@mediapipe/tasks-vision@1.4.0` (Apache 2.0). Chỉ giữ bản wasm dạng ES module vì nhận diện chạy trong module Worker (`FilesetResolver.forVisionTasks(base, true)`).
- `face_landmarker.task`: https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
- `selfie_segmenter.tflite` (bản 166+, thay phông nền – tách người khỏi nền, 250 KB, Apache 2.0): https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite
- `gesture_recognizer.task` (bản 168, phép tay – nhận cử chỉ 👍 ✌️ ☝️ 🤟 ✊ ✋, 8,4 MB, Apache 2.0, chỉ nạp khi bé chọn ✋): https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/latest/gesture_recognizer.task
- Chỉ tải khi bé mở Studio; service worker lưu vào bộ đệm riêng `be-hoc-vui-studio-1`. Không gửi hình camera đi đâu.
- `pose_landmarker_lite.task` (5,8 MB, Apache 2.0 – nhận tư thế 33 điểm, dùng ở 🏃 Bé vận động phần Đếm động tác và trang đo `kiem-may/`): https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task
- Bản 280 (SD7): `js/studio-mesh-data.js` là lưới mặt chuẩn (canonical face mesh: UV và tam giác) lấy từ `geometry_pipeline_metadata_landmarks.binarypb` trong `face_landmarker.task` bằng `node tools/face_mesh_data.mjs`. Thuộc MediaPipe, giấy phép Apache 2.0 (xem `LICENSE` cùng thư mục). Đây là khuôn mặt mẫu chung, không phải mặt của ai.
