# Calendar App — Task Checklist

## Progress

**MVP:** 8 / 8 done &nbsp;|&nbsp; **Nice-to-have:** 0 / 5 done &nbsp;|&nbsp; **Bugs:** 0 open

---

## MVP (Completed)

- [x] **1. Month grid renders correctly**
  - 7-column grid with Sun–Sat headers displayed
  - Day numbers start on the correct weekday for each month
  - Leading/trailing cells from adjacent months are dimmed
  - Grid fills complete rows (no partial last row)

- [x] **2. Navigation (prev/next) works**
  - Clicking `‹` decrements the month (wraps Dec → Nov of previous year)
  - Clicking `›` increments the month (wraps Dec → Jan of next year)
  - Month/year title updates on each navigation
  - Grid re-renders with correct dates after navigation

- [x] **3. Add event via modal**
  - Clicking any day cell opens the modal with that date pre-filled
  - User can enter a title, date, optional time, optional description, and choose a color
  - Saving creates a new event chip on the correct day cell
  - Modal closes after save

- [x] **4. Edit existing event**
  - Clicking an event chip opens the modal in edit mode
  - All existing fields are pre-populated (title, date, time, description, color)
  - Saving updates the event in place and re-renders the grid
  - Modal heading reads "Edit Event"

- [x] **5. Delete event**
  - Delete button is visible only in edit mode
  - Clicking Delete removes the event from the grid immediately
  - Modal closes after deletion

- [x] **6. localStorage persistence**
  - Events are saved to `localStorage` under the key `calendar-events`
  - Refreshing the browser restores all previously saved events
  - Deleting an event persists the removal across refreshes

- [x] **7. Responsive layout**
  - At ≤ 600 px viewport width, the layout remains usable
  - Navigation buttons and title reflow without overflow
  - Day cells shrink gracefully; event chips remain readable
  - Modal dialog is padded and does not overflow the viewport

- [x] **8. Basic form validation**
  - Submitting with an empty title shows an inline error message
  - Submitting with an empty date shows an inline error message
  - Event is **not** saved when validation fails
  - Error messages clear when the form is corrected and re-submitted
  - Invalid inputs are highlighted with a red border

---

## Nice-to-have (Not started)

- [ ] **9. Week view**
  - Toggle between month and 7-day week view
  - Week view shows hourly time slots

- [ ] **10. Event search**
  - Search bar filters visible events by title or description
  - Matching chips are highlighted; non-matching days collapse

- [ ] **11. Recurring events**
  - Option to repeat an event daily / weekly / monthly
  - Recurring instances shown on all matching days

- [ ] **12. Drag-and-drop rescheduling**
  - Drag an event chip to a different day cell to reschedule
  - Persists new date to localStorage

- [ ] **13. Export to iCal (.ics)**
  - "Export" button downloads all events as a standard `.ics` file
  - File is importable into Google Calendar / Apple Calendar

---

## Bugs

_No open bugs._

---

## Manual Verification Checklist

Run through these steps in a browser after opening `index.html` (no server required):

1. Open `index.html` via `file://` protocol
2. Navigate months with `‹` / `›` — verify dates align with weekday headers
3. Click a day → modal opens with date pre-filled
4. Add an event → chip appears on the correct day
5. Click the chip → modal opens in edit mode with existing data
6. Edit the event and save → chip updates in place
7. Open an event and click Delete → event removed
8. Refresh the browser → events still present (localStorage)
9. Resize to mobile width (< 600 px) → layout remains usable
10. Submit the form with no title and no date → two validation errors appear, no event saved
