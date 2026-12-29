# Đường lò không sai sót (Ý tưởng 3)

Trò chơi giáo dục về an toàn mỏ than hầm lò. Người chơi đi qua cùng một đường lò trong 8 ngày, nhớ đường lò lúc bình thường và tìm ra chỗ sai của người hoặc đồ vật. Bỏ lọt một lỗi thì bảng "Số ngày an toàn" về 0.

## Chơi

Mở `index.html` bằng Chrome hoặc Edge. Chơi được trên máy tính và điện thoại, không cần cài đặt. Cần mạng để tải phông chữ Baloo 2, không có mạng thì game dùng phông mặc định.

## Đưa lên GitHub Pages

1. Tải mọi tệp trong thư mục này lên một repo, sao cho `index.html` nằm ngoài cùng.
2. Vào **Settings → Pages**, chọn nhánh **main** và thư mục **/(root)**, bấm **Save**.
3. Đợi vài phút rồi mở `https://<tên GitHub>.github.io/<tên repo>/`.

## Các tệp

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Trang chính |
| `game.js` | Luật chơi, các lỗi, lời thoại và các màn hình |
| `world.js` | Đường lò và đồ vật 3D |
| `people.js` | Nhân vật 3D |
| `audio.js` | Âm thanh |
| `style.css` | Giao diện |
| `three.min.js` | Thư viện đồ họa Three.js, giấy phép MIT trong `three.LICENSE.txt` |

6 trong 14 lỗi trong game chưa có căn cứ quy định, và Điều 20, 22, 47 chưa được đối chiếu với văn bản gốc. Cần người phụ trách an toàn kiểm tra trước khi dùng để giảng dạy.
