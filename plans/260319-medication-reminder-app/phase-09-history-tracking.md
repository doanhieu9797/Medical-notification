---
phase: 9
title: "History & Tracking Screen"
status: pending
effort: 3h
---

# Phase 09: History & Tracking Screen

## Context Links
- [Plan Overview](./plan.md)
- [Phase 03](./phase-03-data-layer.md) (dependency -- log service)
- [Phase 05](./phase-05-home-screen.md) (reuses components)

## Overview
- **Priority**: Medium
- **Status**: Pending
- Build the history screen showing medication intake history by date, adherence statistics, and filtering options. Users can review past days to see what was taken, missed, or skipped.

## Key Insights
- Calendar-style date navigation (swipe left/right or tap dates)
- Daily detail view showing all doses for selected date
- Adherence stats: overall percentage and per-medication breakdown
- Simple horizontal date strip (not full calendar) for easy navigation
- Color-coded entries match home screen status colors

## Requirements

### Functional
- Horizontal date strip showing recent 7+ days, scrollable
- Tap date to view that day's medication log
- Each entry shows: medication name, scheduled time, status (taken/missed/skipped), actual taken time
- Adherence summary at top: "Tỷ lệ tuân thủ: 85%"
- Per-medication adherence if multiple medications
- Empty state for days with no scheduled medications

### Non-functional
- Smooth date strip scrolling
- History loads quickly even with 30+ days of data
- Dates formatted in Vietnamese

## UI Design

```
┌─────────────────────────────────┐
│  Header: "Lịch sử uống thuốc"  │
├─────────────────────────────────┤
│                                 │
│  Adherence Card                 │
│  ┌─────────────────────────┐    │
│  │  Tỷ lệ tuân thủ         │    │
│  │  ████████░░  85%         │    │
│  │  7 ngày gần đây         │    │
│  └─────────────────────────┘    │
│                                 │
│  Date Strip (horizontal scroll) │
│  [T2] [T3] [T4] [T5] [T6]     │
│   17   18  *19*  20   21       │
│                                 │
│  ── Hôm nay, 19/03 ──         │
│                                 │
│  ┌─────────────────────────┐    │
│  │ ✅ Paracetamol           │    │
│  │    08:00 · Đã uống      │    │
│  │    (Uống lúc 08:05)     │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ ⏳ Vitamin C             │    │
│  │    12:00 · Sắp tới      │    │
│  └─────────────────────────┘    │
│                                 │
│  ┌─────────────────────────┐    │
│  │ ❌ Amoxicillin           │    │
│  │    08:00 · Bỏ lỡ        │    │
│  └─────────────────────────┘    │
│                                 │
└─────────────────────────────────┘
```

## Implementation Steps

### Step 1: Create `src/components/date-strip.tsx`

Horizontal scrollable date selector.

Props:
- `selectedDate`: Date
- `onSelectDate`: (date: Date) => void
- `daysToShow?`: number (default 14)

Layout:
- Horizontal ScrollView of date circles
- Each circle: day-of-week abbreviation (T2-CN) + day number
- Selected date highlighted with primary color fill
- Today's date has subtle dot indicator
- Auto-scroll to selected date

### Step 2: Create `src/components/adherence-card.tsx`

Statistics card showing adherence rate.

Props:
- `rate`: number (0-100)
- `period`: string ("7 ngày gần đây")

Layout:
- Progress bar (filled portion = rate%)
- Percentage text
- Period label
- Color: green if >= 80%, orange if >= 50%, red if < 50%

### Step 3: Create `src/components/history-log-item.tsx`

Single history entry for a dose.

Props:
- `dose`: ScheduledDose (medication + scheduledTime + log)

Layout:
- Status icon (check, clock, X)
- Medication name + color accent
- Scheduled time
- Status label in Vietnamese
- Actual taken time (if taken)

### Step 4: Create `src/hooks/use-medication-history.ts`

```typescript
export function useMedicationHistory() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [daySchedule, setDaySchedule] = useState<ScheduledDose[]>([]);
  const [adherenceRate, setAdherenceRate] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Load schedule for selected date
  useEffect(() => {
    loadDayData(selectedDate);
  }, [selectedDate]);

  async function loadDayData(date: Date) {
    setIsLoading(true);
    const medications = await MedicationService.getAll();
    const logs = await MedicationLogService.getLogsForDate(date);
    const schedule = buildDailySchedule(medications, logs, date);
    setDaySchedule(schedule);
    setIsLoading(false);
  }

  // Calculate 7-day adherence
  useEffect(() => {
    calculateWeeklyAdherence();
  }, []);

  return { selectedDate, setSelectedDate, daySchedule, adherenceRate, isLoading };
}
```

### Step 5: Implement `src/screens/history-screen.tsx`

Full history screen:

```typescript
// Structure:
// 1. AdherenceCard at top
// 2. DateStrip for date navigation
// 3. Section header with selected date label
// 4. FlatList of history-log-items for selected date
// 5. Empty state if no medications on selected date
//
// Auto-mark missed: If scheduled time has passed and no log exists,
// show as "Bỏ lỡ" (missed) status
```

### Step 6: Add Auto-Miss Detection

In `src/utils/medication-helpers.ts`, add logic:

```typescript
export function getEffectiveStatus(dose: ScheduledDose): LogStatus | 'upcoming' {
  if (dose.log) return dose.log.status;

  const scheduledTime = parseISO(dose.scheduledTime);
  const now = new Date();

  if (isAfter(now, addMinutes(scheduledTime, 30))) {
    return 'missed'; // 30 min past scheduled = missed
  }
  return 'upcoming';
}
```

## Files Created/Modified
- `src/components/date-strip.tsx` (new)
- `src/components/adherence-card.tsx` (new)
- `src/components/history-log-item.tsx` (new)
- `src/hooks/use-medication-history.ts` (new)
- `src/screens/history-screen.tsx` (replace placeholder)
- `src/utils/medication-helpers.ts` (add getEffectiveStatus)

## Todo List
- [ ] Create date-strip.tsx horizontal date selector
- [ ] Create adherence-card.tsx with progress bar
- [ ] Create history-log-item.tsx entry component
- [ ] Implement use-medication-history.ts hook
- [ ] Implement history-screen.tsx with all sections
- [ ] Add auto-miss detection logic
- [ ] Calculate 7-day adherence rate
- [ ] Test date navigation across multiple days
- [ ] Test with various log statuses
- [ ] Verify Vietnamese date formatting

## Success Criteria
- Date strip scrolls smoothly and highlights selected date
- Selecting a date loads that day's medication schedule
- Adherence rate calculates correctly
- Missed doses auto-detected after 30 min threshold
- History entries show correct status and times
- All text in Vietnamese

## Risk Assessment
- **Performance with large history**: FlatList handles this well. Consider pruning logs > 90 days.
- **Date navigation edge cases**: Handle months with different day counts correctly with date-fns.

## Next Steps
- Proceed to Phase 10: Polish, Testing & Final Integration
