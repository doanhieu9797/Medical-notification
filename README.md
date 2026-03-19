# Nhắc Thuốc - Medication Reminder App

Ứng dụng nhắc nhở uống thuốc dành cho người Việt, xây dựng bằng React Native (Expo).

## Tính năng

- **Trang chủ**: Dashboard hiển thị lịch uống thuốc hôm nay, tiến độ, đánh dấu đã uống/bỏ qua
- **Thêm/Sửa thuốc**: Form nhập thuốc với tên, liều lượng, tần suất, giờ uống, ghi chú
- **Danh sách thuốc**: Xem tất cả thuốc, bật/tắt, sửa, xóa
- **Lịch sử**: Theo dõi lịch sử uống thuốc theo ngày, tỷ lệ tuân thủ
- **Thông báo**: Push notification nhắc nhở đúng giờ uống thuốc
- **Cài đặt**: Bật/tắt thông báo

## Công nghệ

- **Expo SDK 55** (React Native)
- **TypeScript**
- **React Navigation** (Bottom Tabs + Stack)
- **AsyncStorage** (lưu trữ local)
- **expo-notifications** (thông báo local)
- **date-fns** (xử lý ngày tháng)
- **react-native-svg** (biểu đồ tiến độ)

## Cài đặt & Chạy

```bash
# Cài dependencies
npm install

# Chạy trên Android
npm run android

# Chạy trên iOS
npm run ios

# Chạy trên web
npm run web
```

## Cấu trúc thư mục

```
src/
├── components/       # UI components tái sử dụng
├── constants/        # Màu sắc, chuỗi, typography
├── context/          # React Context (state management)
├── hooks/            # Custom hooks
├── navigation/       # Cấu hình navigation
├── screens/          # Các màn hình chính
├── services/         # Business logic (storage, notification)
└── types/            # TypeScript type definitions
```
