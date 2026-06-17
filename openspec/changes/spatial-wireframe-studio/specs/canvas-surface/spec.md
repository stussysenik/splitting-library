## ADDED Requirements

### Requirement: Centered, focused canvas surface
The canvas SHALL be presented as a single centered, focused surface that is the visual and interactive center of the app, with no required chrome competing for attention. The surface SHALL maintain a sensible aspect ratio and maximum width, and SHALL letterbox remaining viewport space intentionally (as framed margin, not interactive dead zone).

#### Scenario: Desktop centering
- **WHEN** the app loads on a viewport wider than the surface max width
- **THEN** the canvas is horizontally and vertically centered with equal framed margin on all sides

#### Scenario: Mobile fill
- **WHEN** the app loads on a viewport narrower than the surface max width
- **THEN** the canvas fills the available width minus safe-area insets and remains the focal element

### Requirement: Split a panel by direction
A leaf panel SHALL be splittable vertically or horizontally, producing two child panels via the `core` `split` algebra, with the new panel receiving a generated id.

#### Scenario: Vertical split
- **WHEN** the user triggers a vertical split on the active leaf panel
- **THEN** the panel is replaced by a horizontal split-group containing the original panel and a new empty panel at a 0.5 ratio

#### Scenario: Horizontal split
- **WHEN** the user triggers a horizontal split on the active leaf panel
- **THEN** the panel is replaced by a vertical split-group containing the original panel and a new empty panel at a 0.5 ratio

### Requirement: Resize splits on pointer and touch
Every split SHALL expose a resize handle that responds to both mouse drag and touch drag, updating the split ratio live. The handle SHALL meet a minimum 44px touch target on touch devices.

#### Scenario: Touch resize
- **WHEN** the user drags a split handle with touch
- **THEN** the ratio updates continuously and the two child panels reflow without the page scrolling or zooming

### Requirement: Active panel selection
Exactly one leaf panel SHALL be the active selection at any time. Tapping or clicking a panel SHALL make it active; the active panel SHALL be visually indicated with a high-contrast focus treatment.

#### Scenario: Select by tap
- **WHEN** the user taps a leaf panel
- **THEN** that panel becomes active and the previously active panel loses its active treatment

### Requirement: Panel navigation without pointer
The user SHALL be able to move the active selection between adjacent leaf panels using the keyboard (directional), so the surface is fully operable shortcut-first.

#### Scenario: Directional move
- **WHEN** the user presses a directional navigation shortcut
- **THEN** the active selection moves to the nearest leaf panel in that direction, or stays put if none exists

### Requirement: Parametric preset splits
The user SHALL be able to split the active panel into N equal regions in one action for N in at least {2, 3, 4} ("split in half", "in thirds", "in quarters"), producing evenly distributed ratios in a single step rather than repeated binary splits.

#### Scenario: Split in thirds
- **WHEN** the user invokes "split in thirds" on the active panel
- **THEN** the panel is replaced by three equally sized regions (each at a 1/3 effective ratio) in the chosen direction

#### Scenario: Equal distribution
- **WHEN** a preset split of N is applied
- **THEN** the resulting N regions have equal size within rounding tolerance and sum to the original panel's extent

### Requirement: Quantized (snapping) ratios
Split ratios SHALL snap to a configurable set of clean fractions (default: halves, thirds, quarters, fifths) during resize, so layouts produce exact, reusable spacing values. The snap SHALL be applied within a tolerance band and SHALL be defeatable with a modifier for free-form ratios.

#### Scenario: Snap on resize
- **WHEN** the user drags a split handle near a clean fraction (e.g. close to 0.5)
- **THEN** the ratio snaps to that exact fraction (0.5) and the panel reports the quantized value

#### Scenario: Free-form override
- **WHEN** the user drags a split handle while holding the free-form modifier
- **THEN** the ratio updates continuously without snapping

#### Scenario: Quantized values reach export
- **WHEN** a layout built with snapped ratios is exported as code
- **THEN** the emitted sizing values are the exact fractions (e.g. `50%`, `33.33%`) rather than arbitrary drag values

### Requirement: Each region is an addressable canvas
Every leaf panel (every "gap" produced by splitting) SHALL be individually addressable and act as an independent canvas that can hold its own content, independent of sibling panels.

#### Scenario: Independent content regions
- **WHEN** content is added to one leaf panel
- **THEN** sibling and parent regions are unaffected and retain their own content
