---
phase: 2
title: "Constants, Theme & TypeScript Types"
status: pending
effort: 2h
---

# Phase 02: Constants, Theme & TypeScript Types

## Context Links
- [Plan Overview](./plan.md)
- [Phase 01](./phase-01-project-initialization.md) (dependency)

## Overview
- **Priority**: High (used by all subsequent phases)
- **Status**: Pending
- Define color palette, Vietnamese strings, typography scale, medication option enums, and TypeScript interfaces.

## Key Insights
- Vietnamese UI text centralized in one file for easy maintenance
- Elderly-friendly: 16px base font, high contrast ratios (WCAG AA minimum)
- Soft medical color palette builds trust and calm
- Type-safe enums prevent invalid medication configurations

## Requirements

### Functional
- Complete Vietnamese string dictionary for all UI text
- Color palette with semantic naming (primary, success, warning, error)
- Typography scale optimized for readability
- Medication-specific option lists (units, frequencies, icons)
- TypeScript interfaces for Medication, MedicationLog, and related types

### Non-functional
- All colors meet WCAG AA contrast ratio (4.5:1 for text)
- Strings support future i18n extraction if needed

## Architecture

```
src/constants/
├── colors.ts              # Color palette with semantic tokens
├── strings.ts             # Vietnamese UI strings
├── typography.ts          # Font sizes, weights, line heights
└── medication-options.ts  # Units, frequencies, colors, icons

src/types/
└── medication.ts          # Core TypeScript interfaces
```

## Implementation Steps

### Step 1: Create `src/constants/colors.ts`
```typescript
export const COLORS = {
  // Primary palette
  primary: '#1976D2',
  primaryLight: '#BBDEFB',
  primaryBackground: '#E3F2FD',

  // Status colors
  success: '#4CAF50',
  successLight: '#E8F5E9',
  warning: '#FF9800',
  warningLight: '#FFF3E0',
  error: '#F44336',
  errorLight: '#FFEBEE',

  // Neutrals
  white: '#FFFFFF',
  background: '#F5F7FA',
  surface: '#FFFFFF',
  border: '#E0E0E0',
  divider: '#F0F0F0',

  // Text
  textPrimary: '#212121',
  textSecondary: '#757575',
  textDisabled: '#BDBDBD',
  textOnPrimary: '#FFFFFF',

  // Medication accent colors (user-selectable)
  medicationColors: [
    '#1976D2', '#4CAF50', '#FF9800', '#9C27B0',
    '#00BCD4', '#E91E63', '#795548', '#607D8B',
  ],
} as const;
```

### Step 2: Create `src/constants/strings.ts`
```typescript
export const STRINGS = {
  // App
  appName: 'Nhắc Thuốc',

  // Tab names
  tabHome: 'Trang chủ',
  tabAdd: 'Thêm thuốc',
  tabMedications: 'Danh sách',
  tabHistory: 'Lịch sử',

  // Home screen
  homeGreeting: 'Xin chào!',
  homeToday: 'Lịch uống thuốc hôm nay',
  homeUpcoming: 'Sắp tới',
  homeNoMedications: 'Chưa có thuốc nào',
  homeAddFirst: 'Thêm thuốc đầu tiên của bạn',

  // Medication form
  formTitle: 'Thêm thuốc mới',
  formEditTitle: 'Chỉnh sửa thuốc',
  formName: 'Tên thuốc',
  formNamePlaceholder: 'VD: Paracetamol',
  formDosage: 'Liều lượng',
  formDosagePlaceholder: 'VD: 500',
  formUnit: 'Đơn vị',
  formFrequency: 'Tần suất',
  formTime: 'Giờ uống',
  formAddTime: 'Thêm giờ uống',
  formStartDate: 'Ngày bắt đầu',
  formEndDate: 'Ngày kết thúc (tùy chọn)',
  formNotes: 'Ghi chú',
  formNotesPlaceholder: 'Uống sau khi ăn...',
  formColor: 'Màu sắc',
  formSave: 'Lưu',
  formCancel: 'Hủy',
  formDelete: 'Xóa thuốc',

  // Frequency options
  freqDaily: 'Hàng ngày',
  freqWeekly: 'Hàng tuần',
  freqCustom: 'Tùy chỉnh',

  // Status
  statusTaken: 'Đã uống',
  statusMissed: 'Bỏ lỡ',
  statusSkipped: 'Bỏ qua',
  statusUpcoming: 'Sắp tới',

  // Actions
  actionTake: 'Đã uống',
  actionSkip: 'Bỏ qua',
  actionEdit: 'Sửa',
  actionDelete: 'Xóa',

  // Dialogs
  deleteConfirmTitle: 'Xác nhận xóa',
  deleteConfirmMessage: 'Bạn có chắc muốn xóa thuốc này không?',
  dialogYes: 'Có',
  dialogNo: 'Không',

  // History
  historyTitle: 'Lịch sử uống thuốc',
  historyEmpty: 'Chưa có lịch sử',
  historyAdherence: 'Tỷ lệ tuân thủ',

  // Medication list
  listTitle: 'Danh sách thuốc',
  listEmpty: 'Chưa có thuốc nào được thêm',
  listActive: 'Đang dùng',
  listInactive: 'Ngưng dùng',

  // Notifications
  notifTitle: 'Nhắc uống thuốc',
  notifBody: (name: string, dosage: string, unit: string) =>
    `Đã đến giờ uống ${name} - ${dosage} ${unit}`,

  // Days of week
  daysShort: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
  daysFull: [
    'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm',
    'Thứ Sáu', 'Thứ Bảy', 'Chủ Nhật',
  ],

  // Time
  today: 'Hôm nay',
  yesterday: 'Hôm qua',
  tomorrow: 'Ngày mai',
} as const;
```

### Step 3: Create `src/constants/typography.ts`
```typescript
export const TYPOGRAPHY = {
  // Font sizes (elderly-friendly, larger than typical)
  heading1: 28,
  heading2: 24,
  heading3: 20,
  body: 16,
  bodySmall: 14,
  caption: 12,
  label: 15,

  // Font weights
  bold: '700' as const,
  semiBold: '600' as const,
  medium: '500' as const,
  regular: '400' as const,

  // Line heights (1.5x for readability)
  lineHeightHeading: 1.3,
  lineHeightBody: 1.5,
  lineHeightCaption: 1.4,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;
```

### Step 4: Create `src/constants/medication-options.ts`
```typescript
export const MEDICATION_UNITS = [
  { value: 'viên', label: 'Viên' },
  { value: 'ml', label: 'ml' },
  { value: 'mg', label: 'mg' },
  { value: 'giọt', label: 'Giọt' },
  { value: 'gói', label: 'Gói' },
  { value: 'muỗng', label: 'Muỗng' },
  { value: 'ống', label: 'Ống' },
] as const;

export const MEDICATION_ICONS = [
  'pill',
  'needle',
  'bottle-tonic',
  'eyedropper',
  'bandage',
  'heart-pulse',
  'lungs',
  'stomach',
] as const;

export type MedicationIconName = typeof MEDICATION_ICONS[number];
```

### Step 5: Create `src/types/medication.ts`
```typescript
export type FrequencyType = 'daily' | 'weekly' | 'custom';
export type LogStatus = 'taken' | 'missed' | 'skipped';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  unit: string;
  frequency: FrequencyType;
  times: string[];           // ["08:00", "20:00"] in HH:mm
  daysOfWeek?: number[];     // 1=Mon ... 7=Sun (for weekly/custom)
  startDate: string;         // ISO 8601 date
  endDate?: string;          // ISO 8601 date, optional
  notes?: string;
  color: string;             // Hex color
  icon: string;              // Icon name from medication-options
  isActive: boolean;
  createdAt: string;         // ISO 8601 datetime
  updatedAt: string;         // ISO 8601 datetime
}

export interface MedicationLog {
  id: string;
  medicationId: string;
  scheduledTime: string;     // ISO 8601 datetime
  status: LogStatus;
  takenAt?: string;          // ISO 8601 datetime
  notes?: string;
}

export interface ScheduledDose {
  medication: Medication;
  scheduledTime: string;     // ISO 8601 datetime
  log?: MedicationLog;       // Linked log if exists
}

export interface DailySchedule {
  date: string;              // ISO 8601 date
  doses: ScheduledDose[];
}

export interface MedicationFormData {
  name: string;
  dosage: string;
  unit: string;
  frequency: FrequencyType;
  times: string[];
  daysOfWeek: number[];
  startDate: string;
  endDate: string;
  notes: string;
  color: string;
  icon: string;
}
```

## Files Created
- `src/constants/colors.ts`
- `src/constants/strings.ts`
- `src/constants/typography.ts`
- `src/constants/medication-options.ts`
- `src/types/medication.ts`

## Todo List
- [ ] Create colors.ts with medical theme palette
- [ ] Create strings.ts with complete Vietnamese UI dictionary
- [ ] Create typography.ts with elderly-friendly font scale and spacing
- [ ] Create medication-options.ts with units, icons, frequency lists
- [ ] Create medication.ts with all TypeScript interfaces
- [ ] Verify all exports compile without errors

## Success Criteria
- All files compile with `npx tsc --noEmit`
- Color contrast ratios meet WCAG AA (verified manually)
- Vietnamese strings cover all planned UI text
- Types are comprehensive for data model needs

## Next Steps
- Proceed to Phase 03: Data Layer
