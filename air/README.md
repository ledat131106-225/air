# AirSense Pro – Trang thanh toán (demo)

Trang thanh toán mô phỏng cho cửa hàng AirSense Pro, cùng tông xanh lá – xanh navy với trang bán hàng.
Giá, mã giảm giá, mức phí và hotline đều là giả định. Không thu tiền thật, không lưu dữ liệu.

## Cấu trúc

```
thanh-toan.html
thanh-toan.css
thanh-toan.js
img/
  airsense-front.png    # mặt trước
  airsense-side.png     # mặt bên
  airsense-back.png     # mặt sau
  airsense-banner.png   # banner + ứng dụng tiếng Việt
```

## Đăng lên GitHub Pages

Cách 1: thêm vào repo `airsense-pro` đang có

1. Chép `thanh-toan.html`, `thanh-toan.css`, `thanh-toan.js` vào thư mục gốc repo.
2. Chép 4 ảnh vào thư mục `img/` (cùng thư mục ảnh hiện có của bạn, tên file khác nên không bị ghi đè).
3. Commit và push. Sau 1–2 phút trang có tại:
   `https://ledat131106-225.github.io/airsense-pro/thanh-toan.html`
4. Trong trang bán hàng, trỏ nút “Mua ngay” / “Thanh toán” tới `thanh-toan.html`.

Cách 2: repo mới (ví dụ `airsense-pay`)

1. Tạo repo, upload toàn bộ thư mục này.
2. Đổi tên `thanh-toan.html` thành `index.html`.
3. Settings → Pages → Branch `main` / root → Save.

## Tính năng

- Chọn gói 1 máy / combo 2 máy, đổi số lượng
- Mã giảm giá `AIR10` (−10%); miễn phí vận chuyển từ 1.000.000đ, dưới mức đó phí 30.000đ
- 4 phương thức: COD, chuyển khoản QR, ví điện tử (MoMo, ZaloPay, VNPay), thẻ
- Kiểm tra dữ liệu nhập, mô phỏng cổng thanh toán 4 bước, biên nhận có mã đơn và mã giao dịch
- Sơ đồ luồng tiền và bảng phí giải thích hạ tầng thanh toán
