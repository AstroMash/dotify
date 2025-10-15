# Dotify Manual Acceptance Tests

This document outlines the acceptance tests to verify functional parity with the original single-file implementation.

## Setup

1. Start the dev server: `npm run dev`
2. Open browser to `http://localhost:5173`
3. Keep browser console open for debugging

---

## Test 1: Seed Determinism ✅

**Purpose:** Verify that patterns are reproducible from the same seed.

**Steps:**

1. Set the following config:
   - Grid Size: 20px
   - Max Size: 12px
   - Min Size: 2px
   - Pattern Angle: 45°
   - Random Removal: 10%
   - Checkerboard Threshold: 60%
2. Note the current seed value (or set a specific one by modifying config in console)
3. Refresh the page (Cmd/Ctrl + R)
4. Set the same configuration values again
5. Compare visual pattern

**Expected Result:**

- Pattern should be **visually identical** after refresh with same seed
- Shape count should be the same
- First 10 dot positions should match exactly

**Pass Criteria:** Visual pattern unchanged, deterministic behavior confirmed

---

## Test 2: Checkerboard Toggle ✅

**Purpose:** Verify checkerboard alternating removal behavior.

**Steps:**

1. Set Checkerboard Threshold to 0%
2. Note the pattern (all dots visible in gradient)
3. Slowly increase threshold to 50%
4. Continue to 100%

**Expected Result:**

- At 0%: All dots visible (no checkerboard)
- At ~50%: Checkerboard pattern starts appearing in right half
- At 100%: Entire pattern shows alternating removal (row + col) % 2
- Shape count should approximately halve when checkerboard is active

**Pass Criteria:** Clear visual alternating pattern, ~50% shape reduction

---

## Test 3: Gradient Sizing ✅

**Purpose:** Verify smooth dot size transition along gradient angle.

**Steps:**

1. Set Max Size: 20px, Min Size: 2px
2. Set Pattern Angle to 0°
3. Slowly rotate angle from 0° → 90° → 180° → 270° → 360°
4. Observe dot size distribution

**Expected Result:**

- Smooth transition from large to small dots along angle direction
- No sudden jumps or discontinuities at 180° or 360°
- Direction of size gradient follows angle exactly

**Pass Criteria:** Smooth gradient, no visual artifacts at angle boundaries

---

## Test 4: Pan Mode Interaction ✅

**Purpose:** Verify pattern offset dragging without infinite loops.

**Steps:**

1. Click the 🖐️ (Pan) button in the floating toolbar
2. Click and drag on the canvas
3. Observe pattern movement
4. Check Canvas → Offset X/Y sliders

**Expected Result:**

- Pattern moves smoothly with mouse
- Offset sliders **do not** update or flicker during drag
- No browser console errors or infinite re-renders
- Pattern position persists after releasing mouse

**Pass Criteria:** Smooth dragging, no slider updates, no console errors

---

## Test 5: Mask Upload & Transformation ✅

**Purpose:** Verify SVG mask parsing, viewBox extraction, and transformations.

**Steps:**

1. Upload an SVG file with a known viewBox (e.g., `viewBox="0 0 200 300"`)
2. Check that mask automatically switches to Mask tab
3. Note the suggested initial scale and position
4. Verify "Show clip outline" checkbox shows red outline
5. Drag mask bounds (inside blue dashed box) to move
6. Drag corner handles to resize

**Expected Result:**

- Mask tab activates automatically
- Outline preview uses original SVG styling
- ClipPath uses cleaned shapes (no fill/stroke)
- Initial scale centers mask at ~80% canvas size
- Corner resize keeps **opposite corner fixed** (anchor point)
- Bounds calculations use `clipViewBox.width/height * clipScale` (never hardcoded)

**Pass Criteria:**

- Mask loads correctly
- Resize anchors opposite corner
- No hardcoded 100×100 dimensions

---

## Test 6: Mask Resize Anchor Behavior ✅

**Purpose:** Verify that corner resize scales around opposite corner (anchor).

**Steps:**

1. Upload a mask and enable outline
2. Note the position of the top-left corner
3. Click and drag the **bottom-right** corner handle outward
4. Observe top-left corner position

**Expected Result:**

- Top-left corner **stays fixed** while bottom-right moves
- Mask scales uniformly from the anchor point
- No drift or offset accumulation

**Pass Criteria:** Anchor point remains stationary during resize

---

## Test 7: Export SVG ✅

**Purpose:** Verify exported SVG contains all required elements.

**Steps:**

1. Set Canvas Background to a non-white color (e.g., #f0f0f0)
2. Set Color Mode to Gradient with distinct colors
3. Upload a mask
4. Click "💾 Download SVG"
5. Open downloaded file in text editor

**Expected Result:**

- XML declaration present: `<?xml version="1.0" encoding="UTF-8"?>`
- Background rect with correct `canvasBgColor`
- `<defs>` section with `<linearGradient id="patternGradient">`
- `<clipPath>` definition if mask is active
- Pattern shapes with `fill="url(#patternGradient)"`

**Pass Criteria:** Valid SVG structure, all elements present

---

## Test 8: Canvas Size Limits ✅

**Purpose:** Verify performance and stability at maximum canvas size.

**Steps:**

1. Set Canvas Width: 2000px
2. Set Canvas Height: 2000px
3. Verify overflow indicators (arrows) appear
4. Try panning and zooming
5. Check sidebar remains sticky on scroll

**Expected Result:**

- Canvas renders without crashing
- Overflow indicators (→ and ↓) appear
- Sidebar sticky positioning works (`lg:sticky lg:top-4`)
- Interactions remain responsive (no lag)

**Pass Criteria:** No crashes, smooth interactions at max size

---

## Test 9: Color Gradient Configuration ✅

**Purpose:** Verify gradient color controls work correctly.

**Steps:**

1. Set Color Mode to "Gradient"
2. Set Start Color: #FF0000 (red)
3. Set End Color: #0000FF (blue)
4. Set Gradient Angle: 90°
5. Adjust Gradient Offset slider from 0% to 100%

**Expected Result:**

- Pattern shows smooth red-to-blue gradient
- Gradient angle rotates color direction
- Offset slider shifts midpoint position
- Changes reflect immediately in pattern

**Pass Criteria:** Gradient renders correctly with all controls functional

---

## Test 10: Tab System & Auto-Switch ✅

**Purpose:** Verify tab navigation and auto-switch on mask upload.

**Steps:**

1. Start on Pattern tab
2. Click through all 5 tabs: Pattern, Dots, Color, Canvas, Mask
3. Return to Pattern tab
4. Upload an SVG mask

**Expected Result:**

- All tabs accessible and show correct controls
- Tab content animates smoothly (fadeIn)
- Active tab has distinct styling
- **Automatically switches to Mask tab** after successful upload

**Pass Criteria:** All tabs work, auto-switch to Mask on upload

---

## Edge Cases & Regression Tests

### Edge Case 1: Mask Without ViewBox

Upload SVG without viewBox attribute → Should default to 100×100

### Edge Case 2: Empty Random Seed

Set Random Removal to 0% → All dots should be visible (no removal)

### Edge Case 3: Extreme Corner Radius

Set Corner Radius to 100% → Dots become perfect circles

### Edge Case 4: Min Size > Max Size

Set Min Size larger than Max Size → Pattern should handle gracefully (sizes may invert)

### Edge Case 5: Mask Scale at Extremes

Set Clip Scale to 0.01 → Mask becomes tiny but doesn't crash
Set Clip Scale to 50 → Mask becomes huge but remains interactive

### Edge Case 6: Rapid Mouse Interaction (Race Condition Test)

**Purpose:** Verify no crashes during rapid mouse movements

**Steps:**

1. Rapidly increase/decrease Pattern Scale slider multiple times
2. Upload an SVG mask
3. Scale pattern down
4. Click and drag the mask rapidly in circles
5. Release mouse button during rapid movement
6. Repeat step 4-5 several times
7. Try resizing mask by dragging corner handles rapidly

**Expected Result:**

- No crashes or errors in console
- App remains responsive
- Mask continues to move/resize smoothly

**Pass Criteria:** App handles rapid interactions without crashes (tests race condition fix)

---

## Performance Benchmarks

- Initial load: < 1 second
- Pattern regeneration: < 100ms (for 600×600 canvas, grid size 20)
- Pan dragging: 60fps (no frame drops)
- Mask resize: Smooth (no jank)
- Canvas 2000×2000: Renders in < 500ms

---

## Known Quirks (Preserved from Original)

These behaviors are **intentional** and match the original implementation:

1. Pattern offset sliders don't update during pan drag (prevents infinite loops)
2. Checkerboard uses `(row + col) % 2` formula (alternating pattern)
3. Mask bounds calculated from `clipViewBox * clipScale` (never hardcoded)
4. Seed is randomized on mount but stays constant during session
5. Gradient sizing uses trigonometry (not linear interpolation)

---

## Testing Checklist Summary

- [ ] Seed determinism (same seed = same pattern)
- [ ] Checkerboard toggle (threshold crosses 50%)
- [ ] Gradient angle rotation (0° → 360°, smooth)
- [ ] Pan mode (drag updates offset, no slider flicker)
- [ ] Mask upload (viewBox parsed, outline vs clip)
- [ ] Mask resize (anchor point fixed)
- [ ] SVG export (XML declaration, gradients, clipPath)
- [ ] Canvas limits (2000×2000, smooth performance)
- [ ] Color gradients (angle, offset, colors)
- [ ] Tab system (auto-switch to Mask on upload)

All tests should **PASS** for full parity with original implementation.
