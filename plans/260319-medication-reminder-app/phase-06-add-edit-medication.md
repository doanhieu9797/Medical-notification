---
phase: 6
title: "Add/Edit Medication Screen"
status: pending
effort: 5h
---

# Phase 06: Add/Edit Medication Screen

## Context Links
- [Plan Overview](./plan.md)
- [Phase 02](./phase-02-constants-and-types.md) (dependency -- medication options)
- [Phase 03](./phase-03-data-layer.md) (dependency -- medication service)

## Overview
- **Priority**: High (core feature for creating medications)
- **Status**: Pending
- Build the medication form for creating new medications and editing existing ones. Includes time picker, frequency selector, color picker, and form validation.

## Key Insights
- Same screen component used for Add and Edit (differentiated by route params)
- Time picker: use Expo's DateTimePicker or a custom modal
- Frequency selector: radio-button style for daily/weekly/custom
- Day-of-week selector for weekly/custom frequency
- Form validation: name required, dosage required, at least 1 time required
- Save triggers notification scheduling (Phase 08)

## Requirements

### Functional
- Input fields: name, dosage, unit selector, frequency, time(s), start date, end date, notes
- Add multiple reminder times (e.g., 8:00 and 20:00)
- Frequency options: daily, weekly (select days), custom (select days)
- Color picker from predefined palette
- Icon picker from predefined icons
- Form validation with Vietnamese error messages
- Save creates medication + schedules notifications
- Edit mode pre-fills all fields from existing medication
- Delete button in edit mode with confirmation dialog

### Non-functional
- Form scrollable for small screens
- Keyboard-aware: scroll to focused input
- Smooth time picker animation
- Input fields min height 48px

## Architecture

```
src/screens/
├── add-medication-screen.tsx    # Add new medication
└── edit-medication-screen.tsx   # Edit existing medication

src/components/
├── time-picker-button.tsx       # Time selection with modal
├── frequency-selector.tsx       # Radio buttons for frequency
├── day-selector.tsx             # Day-of-week checkboxes
├── color-picker.tsx             # Color swatch selector
├── icon-picker.tsx              # Icon grid selector
└── confirm-dialog.tsx           # Reusable confirmation modal
```

## UI Design

```
┌─────────────────────────────────┐
│  Header: "Thêm thuốc mới"      │
├─────────────────────────────────┤
│  ScrollView                     │
│                                 │
│  Tên thuốc *                    │
│  ┌─────────────────────────┐    │
│  │ VD: Paracetamol          │    │
│  └─────────────────────────┘    │
│                                 │
│  Liều lượng *      Đơn vị      │
│  ┌────────────┐  ┌──────────┐   │
│  │ 500         │  │ Viên  ▼ │   │
│  └────────────┘  └──────────┘   │
│                                 │
│  Tần suất                       │
│  ◉ Hàng ngày                   │
│  ○ Hàng tuần                   │
│  ○ Tùy chỉnh                  │
│                                 │
│  [T2] [T3] [T4] [T5] [T6]     │
│  [T7] [CN]     (if weekly)     │
│                                 │
│  Giờ uống *                    │
│  ┌──────────┐  ┌──────────┐    │
│  │ 08:00    │  │ 20:00    │    │
│  └──────────┘  └──────────┘    │
│  [+ Thêm giờ uống]            │
│                                 │
│  Màu sắc                       │
│  ● ● ● ● ● ● ● ●             │
│                                 │
│  Ghi chú                       │
│  ┌─────────────────────────┐    │
│  │ Uống sau khi ăn...      │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │         Lưu              │    │
│  └─────────────────────────┘    │
│                                 │
│  (Edit mode only:)             │
│  ┌─────────────────────────┐    │
│  │       Xóa thuốc          │    │
│  └─────────────────────────┘    │
└─────────────────────────────────┘
```

## Implementation Steps

### Step 1: Create `src/components/time-picker-button.tsx`

Button that shows current time, opens time picker modal on press.

Props:
- `value`: string ("HH:mm")
- `onChange`: (time: string) => void
- `onRemove?`: () => void

Uses DateTimePicker from `@react-native-community/datetimepicker` (install: `npx expo install @react-native-community/datetimepicker`).

On Android: opens native time picker dialog.
On iOS: shows inline time picker in a modal.

### Step 2: Create `src/components/frequency-selector.tsx`

Radio button group for frequency selection.

Props:
- `value`: FrequencyType
- `onChange`: (freq: FrequencyType) => void

Three options styled as large touchable rows with radio indicators.

### Step 3: Create `src/components/day-selector.tsx`

Day-of-week toggle buttons for weekly/custom frequency.

Props:
- `selectedDays`: number[]
- `onChange`: (days: number[]) => void
- `disabled?`: boolean

Horizontal row of circular buttons (T2-CN), togglable, primary color when selected.

### Step 4: Create `src/components/color-picker.tsx`

Color swatch grid from predefined MEDICATION_COLORS.

Props:
- `value`: string
- `onChange`: (color: string) => void

Horizontal row of color circles, checkmark on selected.

### Step 5: Create `src/components/icon-picker.tsx`

Icon grid from predefined MEDICATION_ICONS.

Props:
- `value`: string
- `onChange`: (icon: string) => void

Grid of icon buttons, highlighted border on selected.

### Step 6: Create `src/components/confirm-dialog.tsx`

Reusable modal confirmation dialog.

Props:
- `visible`: boolean
- `title`: string
- `message`: string
- `confirmLabel`: string
- `cancelLabel`: string
- `onConfirm`: () => void
- `onCancel`: () => void
- `destructive?`: boolean

Uses React Native Modal with overlay backdrop.

### Step 7: Implement `src/screens/add-medication-screen.tsx`

Full form implementation:

```typescript
// State: MedicationFormData with defaults
// Validation: name required, dosage required, times.length >= 1
// On save:
//   1. Validate form
//   2. Call MedicationService.create(formData)
//   3. Schedule notifications (Phase 08)
//   4. Navigate to Home tab
//   5. Show success feedback
```

Key behaviors:
- KeyboardAvoidingView wraps ScrollView
- Unit selector as dropdown/picker
- "Add time" button appends new time picker
- Remove time button (X) on each time (if >1)
- Start date defaults to today
- End date optional
- Form reset after successful save

### Step 8: Implement `src/screens/edit-medication-screen.tsx`

Reuses same form layout but:
- Receives `medicationId` from navigation params
- Loads medication data on mount
- Pre-fills all form fields
- Save calls `MedicationService.update(id, formData)`
- Delete button shows confirmation dialog
- Delete calls `MedicationService.remove(id)` + cleans up logs + cancels notifications

### Step 9: Add DateTimePicker Dependency

```bash
npx expo install @react-native-community/datetimepicker
```

## Files Created/Modified
- `src/components/time-picker-button.tsx` (new)
- `src/components/frequency-selector.tsx` (new)
- `src/components/day-selector.tsx` (new)
- `src/components/color-picker.tsx` (new)
- `src/components/icon-picker.tsx` (new)
- `src/components/confirm-dialog.tsx` (new)
- `src/screens/add-medication-screen.tsx` (replace placeholder)
- `src/screens/edit-medication-screen.tsx` (replace placeholder)

## Todo List
- [ ] Install @react-native-community/datetimepicker
- [ ] Create time-picker-button.tsx
- [ ] Create frequency-selector.tsx
- [ ] Create day-selector.tsx
- [ ] Create color-picker.tsx
- [ ] Create icon-picker.tsx
- [ ] Create confirm-dialog.tsx
- [ ] Implement add-medication-screen.tsx with full form
- [ ] Implement edit-medication-screen.tsx with pre-fill and delete
- [ ] Add form validation with Vietnamese error messages
- [ ] Test form submission creates medication in storage
- [ ] Test edit mode loads and saves correctly
- [ ] Test delete with confirmation
- [ ] Verify keyboard behavior on Android and iOS

## Success Criteria
- Can fill out form and save new medication
- Validation prevents empty name/dosage/time
- Multiple times can be added/removed
- Frequency and day selection works correctly
- Edit mode loads existing data and saves changes
- Delete removes medication, logs, and notifications
- Form is scrollable and keyboard-aware
- All labels in Vietnamese

## Risk Assessment
- **DateTimePicker platform differences**: Android uses dialog, iOS uses inline. Handle both in time-picker-button.
- **Keyboard covering inputs**: Use KeyboardAvoidingView with platform-specific behavior prop.

## Next Steps
- Proceed to Phase 07: Medication List Screen
