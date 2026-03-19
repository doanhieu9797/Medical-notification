---
phase: 7
title: "Medication List Screen"
status: pending
effort: 3h
---

# Phase 07: Medication List Screen

## Context Links
- [Plan Overview](./plan.md)
- [Phase 03](./phase-03-data-layer.md) (dependency -- data layer)
- [Phase 05](./phase-05-home-screen.md) (reuses components)

## Overview
- **Priority**: Medium
- **Status**: Pending
- Display all medications in a scrollable list, grouped by active/inactive status. Each item shows medication details with edit and toggle actions. Swipe-to-delete or long-press menu.

## Key Insights
- Two sections: "Đang dùng" (active) and "Ngưng dùng" (inactive)
- Each card is simpler than home screen card (no dose actions, just info)
- Tap opens edit screen
- Toggle active/inactive via switch or button
- Empty state when no medications

## Requirements

### Functional
- Display all medications grouped by active/inactive
- Each item: name, dosage, frequency summary, next dose time, color accent
- Tap to navigate to Edit Medication screen
- Toggle active/inactive status
- Empty state with CTA to add first medication
- Search/filter (nice-to-have, defer if time-constrained)

### Non-functional
- FlatList for performance with many items
- SectionList for grouped display
- Smooth transitions

## UI Design

```
┌─────────────────────────────────┐
│  Header: "Danh sách thuốc"     │
├─────────────────────────────────┤
│                                 │
│  ── Đang dùng (3) ──           │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 🔵 Paracetamol          │    │
│  │    500mg - 2 viên       │    │
│  │    Hàng ngày · 08:00,   │    │
│  │    20:00                │    │
│  │              [Sửa] ⚙   │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 🟢 Vitamin C            │    │
│  │    1000mg - 1 viên      │    │
│  │    Hàng ngày · 08:00    │    │
│  └─────────────────────────┘    │
│                                 │
│  ── Ngưng dùng (1) ──          │
│                                 │
│  ┌─────────────────────────┐    │
│  │ ⚪ Amoxicillin (dimmed) │    │
│  │    250mg - 1 viên       │    │
│  └─────────────────────────┘    │
│                                 │
└─────────────────────────────────┘
```

## Implementation Steps

### Step 1: Create `src/components/medication-list-item.tsx`

Simplified medication card for list view.

Props:
- `medication`: Medication
- `onPress`: () => void
- `onToggleActive`: () => void

Layout:
- Color accent bar (left edge)
- Icon + name + dosage
- Frequency label + time summary
- Toggle switch or dimmed styling for inactive
- Chevron indicating tappable

### Step 2: Implement `src/screens/medication-list-screen.tsx`

```typescript
// Uses SectionList with two sections:
// - Active medications (isActive === true)
// - Inactive medications (isActive === false)
//
// Data from useMedications() hook
// Section headers styled with section-header component
// Each item renders medication-list-item
// Empty state if both sections empty
// Pull-to-refresh
```

Key features:
- Section counts in headers: "Đang dùng (3)"
- Inactive section collapsible (nice-to-have)
- Tap navigates to EditMedication screen with medicationId

### Step 3: Add Frequency Summary Helper

Add to `src/utils/medication-helpers.ts`:

```typescript
export function getFrequencySummary(medication: Medication): string {
  switch (medication.frequency) {
    case 'daily':
      return `Hàng ngày · ${medication.times.join(', ')}`;
    case 'weekly':
      const days = medication.daysOfWeek
        ?.map(d => STRINGS.daysShort[d - 1])
        .join(', ');
      return `Hàng tuần (${days}) · ${medication.times.join(', ')}`;
    case 'custom':
      const customDays = medication.daysOfWeek
        ?.map(d => STRINGS.daysShort[d - 1])
        .join(', ');
      return `${customDays} · ${medication.times.join(', ')}`;
  }
}
```

## Files Created/Modified
- `src/components/medication-list-item.tsx` (new)
- `src/screens/medication-list-screen.tsx` (replace placeholder)
- `src/utils/medication-helpers.ts` (add getFrequencySummary)

## Todo List
- [ ] Create medication-list-item.tsx component
- [ ] Implement medication-list-screen.tsx with SectionList
- [ ] Add getFrequencySummary to medication-helpers.ts
- [ ] Connect toggle active/inactive functionality
- [ ] Add empty state for no medications
- [ ] Add pull-to-refresh
- [ ] Test navigation to edit screen
- [ ] Test with active and inactive medications
- [ ] Verify elderly-friendly sizing

## Success Criteria
- All medications displayed in correct sections
- Tapping item navigates to edit screen
- Toggle active/inactive updates immediately
- Empty state shows when no medications
- Vietnamese labels throughout
- Smooth scrolling with 20+ items

## Next Steps
- Proceed to Phase 08: Notification Service
