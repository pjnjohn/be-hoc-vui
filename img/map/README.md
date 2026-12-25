# Tranh bản đồ màn chính (bản 161)

Màn chính dạng bản đồ ghép từ các file trong thư mục này. Vị trí và cỡ của từng nơi nằm trong `js/map.js` (mảng `MAP.places`).

| File | Nơi chốn | Cửa | Tỉ lệ (rộng : cao) |
|---|---|---|---|
| `bg.svg` | nền: trời, đồi, sông, đường | — | 1600 : 1000 (phủ kín, có thể bị cắt mép) |
| `school.svg` | trường học | Chữ và số | 400 : 320 |
| `zoo.svg` | vườn thú | Khám phá | 400 : 320 |
| `theater.svg` | nhà hát | Vẽ và truyện | 400 : 320 |
| `playground.svg` | sân chơi | Trò chơi | 400 : 320 |
| `street.svg` | dãy phố | Đóng vai | 560 : 300 |
| `board.svg` | bảng tin (nút Học tiếp nằm trong khung trắng) | — | 320 : 240 |
| `signpost.svg` | cột mốc (3 việc của Nhiệm vụ hôm nay) | — | 240 : 260 |
| `home.svg` | nhà của bé (Góc của bé; khói bay từ ống khói ở khoảng 70% ngang, 10% dọc) | — | 320 : 300 |

## Phong cách
Phẳng, màu pastel dịu, ít chi tiết nhỏ, nét to rõ. **Nền trong suốt** cho mọi file trừ `bg.svg`. Không ghi chữ lên tranh (tên nơi do app hiện, đổi theo tiếng Việt / tiếng Anh).

## Cách thay tranh
1. Vẽ tranh mới **cùng tỉ lệ** như bảng trên.
2. Lưu đè vào thư mục này **đúng tên file**.
3. Nếu tranh mới là PNG hay WebP: đổi đuôi ở dòng `file:` của nơi đó trong `js/map.js` (ví dụ `school.svg` → `school.png`). Nên dùng cỡ khoảng 2 lần tỉ lệ trên (vd 800 × 640) để màn hình nét.
4. Tỉ lệ khác thì sửa `ar:` (rộng / cao) của nơi đó.

Máy của bé tự lấy tranh mới ở lần mở sau. Service worker giữ tranh bản đồ trong bộ nhớ riêng `be-hoc-vui-map`, dùng bản đã lưu rồi tải bản mới ở nền, nên chơi được khi không có mạng và không cần sửa `sw.js`.
