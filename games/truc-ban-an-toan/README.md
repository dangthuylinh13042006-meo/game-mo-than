# Trực ban An toàn (Ý tưởng 2)

Trò chơi giáo dục về an toàn mỏ than hầm lò. Người chơi làm trực ban ở phòng điều khiển: so phiếu đo khí với 4 camera, giữ lại phiếu sai và rút người khi có sự cố. Có 5 ca trực, một ca ngẫu nhiên và phần hướng dẫn cách chơi.

## Chơi

Mở `index.html` bằng Chrome hoặc Edge. Chơi được trên máy tính và điện thoại, không cần cài đặt.

## Đưa lên GitHub Pages

1. Tải mọi tệp trong thư mục này lên một repo, sao cho `index.html` nằm ngoài cùng.
2. Vào **Settings → Pages**, chọn nhánh **main** và thư mục **/(root)**, bấm **Save**.
3. Đợi vài phút rồi mở `https://<tên GitHub>.github.io/<tên repo>/`.

## Các tệp

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Trang chính |
| `data.js` | Phiếu, lời thoại, quy định, hướng dẫn. Sửa chữ hoặc số liệu ở đây |
| `game.js` | Luật chơi và các màn hình |
| `scene.js` | Hình trong camera, sơ đồ thoát hiểm |
| `art.js` | Nhân vật và biểu tượng |
| `sound.js` | Âm thanh |
| `style.css` | Giao diện |

Các ngưỡng khí và số Điều trong game chưa được đối chiếu với văn bản gốc. Cần người phụ trách an toàn kiểm tra trước khi dùng để giảng dạy.
