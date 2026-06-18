## ADDED Requirements

### Requirement: Infinite pannable canvas
The workspace SHALL present an effectively infinite, pannable world surface on which boards are placed. Panning SHALL be available by pointer drag (empty-space or modifier) and by touch, and SHALL NOT alter any document state.

#### Scenario: Pan the canvas
- **WHEN** the user drags empty canvas space (or uses the pan gesture/modifier)
- **THEN** the visible region of the world translates and no board, panel, or element data changes

#### Scenario: Pan persists view only
- **WHEN** the user pans and then exports a board
- **THEN** the export reflects the board's own bounds, unaffected by the current pan position

### Requirement: Zoom with screen-stable magnification
The workspace SHALL support zooming in and out about the pointer/pinch focus, within sensible min/max bounds, with the zoom level stored in view state only.

#### Scenario: Zoom toward focus
- **WHEN** the user zooms in via wheel/pinch over a point
- **THEN** the world scales about that focal point and the point under the cursor stays fixed

#### Scenario: Zoom bounds
- **WHEN** the user attempts to zoom beyond the configured min or max
- **THEN** the zoom is clamped to the bound and no further magnification occurs

### Requirement: Rulers with pixel ticks on both axes
The workspace SHALL display horizontal (top) and vertical (left) rulers showing world pixel measurements. Ruler ticks and labels SHALL update with pan and zoom so positions read correctly at any magnification.

#### Scenario: Rulers track viewport
- **WHEN** the user pans or zooms
- **THEN** the top and left rulers re-render their tick marks and numeric labels to match the current world-to-screen transform

#### Scenario: Ruler reflects pointer position
- **WHEN** the pointer moves over the canvas
- **THEN** an indicator on each ruler shows the pointer's current world x and y coordinate

### Requirement: Draggable guides
The user SHALL be able to create alignment guides by dragging out from either ruler, reposition them, and remove them. Guides SHALL be stored in view state and SHALL be available as snapping features. On touch devices, guides SHALL provide a larger touch-active handle area (≥44px) when being repositioned.

#### Scenario: Pull out a guide
- **WHEN** the user drags from the top ruler into the canvas
- **THEN** a horizontal guide is created at the drop world-y and persists in view state

#### Scenario: Remove a guide
- **WHEN** the user drags a guide back onto its ruler (or invokes remove)
- **THEN** the guide is deleted and no longer rendered or used for snapping

### Requirement: Touch-optimized viewport management
On mobile devices, viewport navigation SHALL prioritize direct manipulation: one-finger pan on empty canvas, two-finger pinch-zoom, and a long-press or double-tap on a board to zoom-to-fit that specific board.

#### Scenario: Pinch to zoom
- **WHEN** the user pinches the canvas on a touch device
- **THEN** the world scales smoothly about the center of the pinch gesture

### Requirement: Zoom-to-fit and zoom-to-board
The workspace SHALL provide commands to fit all boards within the viewport and to zoom to a single board, invocable from the command palette.

#### Scenario: Fit all boards
- **WHEN** the user invokes "zoom to fit"
- **THEN** the viewport pan/zoom adjusts so every board is visible within the canvas bounds

#### Scenario: Zoom to active board
- **WHEN** the user invokes "zoom to board" with a board active
- **THEN** the viewport centers and scales to frame that board
