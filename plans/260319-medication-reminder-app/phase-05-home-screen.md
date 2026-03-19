---
phase: 5
title: "Home Screen & Dashboard"
status: pending
effort: 5h
---

# Phase 05: Home Screen & Dashboard

## Context Links
- [Plan Overview](./plan.md)
- [Phase 03](./phase-03-data-layer.md) (dependency -- data layer)
- [Phase 04](./phase-04-navigation-setup.md) (dependency -- navigation)

## Overview
- **Priority**: High (primary user-facing screen)
- **Status**: Pending
- Build the main dashboard showing today's medication schedule, quick-action buttons for marking doses, greeting header, and upcoming reminders section.

## Key Insights
- Home screen is the first thing users see; must be immediately useful
- Card-based layout for each scheduled dose with action buttons
- Color-coded status: green (taken), orange (upcoming), red (missed)
- ScrollView with pull-to-refresh for data reload
- Empty state with illustration and call-to-action for new users

## Requirements

### Functional
- Display greeting with current date in Vietnamese
- Show today's medication schedule as time-grouped cards
- Each card shows: medication name, dosage, time, status
- Quick actions on each card: "Đã uống" (taken) and "Bỏ qua" (skip)
- Show count summary (X/Y doses taken today)
- Empty state when no medications configured
- Pull-to-refresh to reload data
- Tap card to navigate to edit screen

### Non-functional
- Render within 200ms on mid-range Android device
- Cards animate in on first load (subtle fade-in)
- Scroll performance smooth with FlatList (if >20 items)

## Architecture

```
src/screens/
└── home-screen.tsx          # Main home screen

src/components/
├── medication-card.tsx      # Card for a scheduled dose
├── empty-state.tsx          # Empty state illustration
├── section-header.tsx       # Section title component
└── status-badge.tsx         # Taken/Missed/Upcoming badge
```

## UI Design

```
┌─────────────────────────────────┐
│  Header (primary bg)            │
│  "Xin chào!"                    │
│  "Thứ Tư, 19 tháng 3, 2026"    │
│  [Today: 3/5 doses taken]       │
├─────────────────────────────────┤
│                                 │
│  ── Sắp tới ──                  │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 🔵 Paracetamol          │    │
│  │    500mg - 2 viên       │    │
│  │    ⏰ 12:00             │    │
│  │  [Đã uống]  [Bỏ qua]   │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ 🟢 Vitamin C     ✓     │    │
│  │    1000mg - 1 viên      │    │
│  │    ⏰ 08:00  Đã uống    │    │
│  └─────────────────────────┘    │
│                                 │
│  ── Đã qua ──                   │
│  ...                            │
│                                 │
└─────────────────────────────────┘
```

## Implementation Steps

### Step 1: Create `src/components/status-badge.tsx`

Small badge showing dose status with appropriate color.

Props:
- `status`: 'taken' | 'missed' | 'skipped' | 'upcoming'

Renders colored chip with Vietnamese label and icon.

### Step 2: Create `src/components/section-header.tsx`

Simple section divider with title text.

Props:
- `title`: string
- `rightAction?`: { label: string, onPress: () => void }

### Step 3: Create `src/components/medication-card.tsx`

Card component for a single scheduled dose.

Props:
- `dose`: ScheduledDose (medication + scheduledTime + log)
- `onTake`: () => void
- `onSkip`: () => void
- `onPress`: () => void

Layout:
- Left color accent bar (medication.color)
- Icon + medication name (bold, 20px)
- Dosage + unit info
- Scheduled time
- Status badge (if already logged)
- Action buttons (if not yet logged): "Đã uống" + "Bỏ qua"

Styling:
- White background, rounded corners 12px
- Shadow elevation 2
- Padding 16px
- Min height 100px for touch accessibility

### Step 4: Create `src/components/empty-state.tsx`

Empty state when no medications exist.

Props:
- `icon`: string (icon name)
- `title`: string
- `subtitle`: string
- `actionLabel?`: string
- `onAction?`: () => void

Center-aligned with large icon, text, and optional CTA button.

### Step 5: Implement `src/screens/home-screen.tsx`

Full home screen implementation:

```typescript
// Structure:
// 1. Header section with greeting + date + progress
// 2. ScrollView or SectionList with:
//    - "Sắp tới" section: upcoming doses (not yet taken)
//    - "Đã hoàn thành" section: completed doses
// 3. Empty state if no medications
// 4. Pull-to-refresh via RefreshControl
//
// Data flow:
// - useMedications() hook for medication list
// - buildDailySchedule() to generate today's schedule
// - Group by: upcoming vs completed
// - Sort upcoming by time ascending
```

Key UI elements:
- **Header**: Gradient-like primary color background, rounded bottom corners
- **Progress indicator**: "3/5 đã uống" with circular progress or simple text
- **Cards**: Grouped in sections with headers
- **FAB alternative**: Tab navigation handles "Add" action

### Step 6: Connect Navigation

- Card `onPress` navigates to EditMedication with `medicationId` param
- Empty state CTA navigates to AddTab

## Files Created/Modified
- `src/components/status-badge.tsx` (new)
- `src/components/section-header.tsx` (new)
- `src/components/medication-card.tsx` (new)
- `src/components/empty-state.tsx` (new)
- `src/screens/home-screen.tsx` (replace placeholder)

## Todo List
- [ ] Create status-badge.tsx component
- [ ] Create section-header.tsx component
- [ ] Create medication-card.tsx with actions
- [ ] Create empty-state.tsx component
- [ ] Implement home-screen.tsx with header, schedule, sections
- [ ] Connect data via useMedications hook
- [ ] Add pull-to-refresh
- [ ] Add navigation to edit screen on card press
- [ ] Test with 0, 1, and 10+ medications
- [ ] Verify elderly-friendly font sizes and touch targets

## Success Criteria
- Home screen loads today's schedule correctly
- Cards show proper status (upcoming/taken/missed)
- "Đã uống" and "Bỏ qua" actions update status immediately
- Empty state shows when no medications
- Pull-to-refresh reloads data
- All text in Vietnamese
- Fonts readable for elderly (20px medication name, 16px details)

## Next Steps
- Proceed to Phase 06: Add/Edit Medication Screen
