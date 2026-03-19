export const Strings = {
  appName: 'Nhắc Thuốc',

  // Tab labels
  tabHome: 'Trang chủ',
  tabMedications: 'Thuốc',
  tabHistory: 'Lịch sử',
  tabSettings: 'Cài đặt',

  // Home screen
  homeGreeting: 'Xin chào!',
  homeToday: 'Hôm nay',
  homeUpcoming: 'Sắp tới',
  homeNoMeds: 'Chưa có thuốc nào được thêm',
  homeAddFirst: 'Thêm thuốc đầu tiên',
  homeTaken: 'Đã uống',
  homeSkipped: 'Bỏ qua',
  homePending: 'Chờ uống',
  homeProgress: 'Tiến độ hôm nay',

  // Add/Edit medication
  addTitle: 'Thêm thuốc',
  editTitle: 'Sửa thuốc',
  medName: 'Tên thuốc',
  medNamePlaceholder: 'VD: Paracetamol',
  medDosage: 'Liều lượng',
  medDosagePlaceholder: 'VD: 1 viên, 500mg',
  medFrequency: 'Tần suất',
  medTime: 'Giờ uống',
  medAddTime: 'Thêm giờ uống',
  medNotes: 'Ghi chú',
  medNotesPlaceholder: 'VD: Uống sau bữa ăn',
  medStartDate: 'Ngày bắt đầu',
  medEndDate: 'Ngày kết thúc',
  medColor: 'Màu sắc',
  medSave: 'Lưu thuốc',
  medUpdate: 'Cập nhật',
  medDelete: 'Xóa thuốc',
  medDeleteConfirm: 'Bạn có chắc muốn xóa thuốc này?',

  // Frequency options
  freqDaily: 'Hàng ngày',
  freqWeekly: 'Hàng tuần',
  freqCustom: 'Tùy chỉnh',

  // Days of week
  dayMon: 'T2',
  dayTue: 'T3',
  dayWed: 'T4',
  dayThu: 'T5',
  dayFri: 'T6',
  daySat: 'T7',
  daySun: 'CN',

  daysOfWeek: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],

  // Medication list
  listTitle: 'Danh sách thuốc',
  listActive: 'Đang dùng',
  listInactive: 'Đã dừng',
  listEmpty: 'Chưa có thuốc nào',

  // History
  historyTitle: 'Lịch sử uống thuốc',
  historyAdherence: 'Tỷ lệ tuân thủ',
  historyNoData: 'Chưa có dữ liệu',
  historyTaken: 'Đã uống',
  historyMissed: 'Bỏ lỡ',

  // Common
  save: 'Lưu',
  cancel: 'Hủy',
  delete: 'Xóa',
  edit: 'Sửa',
  confirm: 'Xác nhận',
  ok: 'OK',
  yes: 'Có',
  no: 'Không',
  noEndDate: 'Không có ngày kết thúc',

  // Notifications
  notifTitle: 'Đến giờ uống thuốc!',
  notifBody: (name: string, dosage: string) =>
    `${name} - ${dosage}`,

  // Settings
  settingsTitle: 'Cài đặt',
  settingsNotifications: 'Thông báo',
  settingsAbout: 'Về ứng dụng',

  // Validation
  validationRequired: 'Trường này không được để trống',
  validationTimeRequired: 'Vui lòng thêm ít nhất 1 giờ uống',
} as const;
