## ADDED Requirements

### Requirement: Snapping features derived from layout geometry
The system SHALL derive a set of snapping features for the active board from its panel rectangles: panel edges (as lines), panel centers (as points), gridline coordinates shared by aligned splits, and the bounds/centers of peer elements. User-created ruler guides SHALL also be included as features. Feature derivation SHALL be pure and computed from the board tree without DOM measurement.

#### Scenario: Features cover panel structure
- **WHEN** features are derived for a board split into a 2×2 grid
- **THEN** the feature set includes each panel's edges and center and the shared interior gridlines

#### Scenario: Guides participate as features
- **WHEN** the user has pulled out a ruler guide
- **THEN** that guide is present in the snapping feature set for the board

### Requirement: Magnetic snapping during drag and resize
While an element is being dragged or resized, the system SHALL find the nearest feature by signed distance and snap the element's relevant edge/center to it when within tolerance, producing concrete snapped coordinates stored on the element.

#### Scenario: Snap to panel center
- **WHEN** the user drags a text element so its center is within tolerance of a panel center
- **THEN** the element's stored position snaps exactly to that center

#### Scenario: Snap element edge to panel edge
- **WHEN** the user drags an element so its edge is within tolerance of a panel edge
- **THEN** the element's edge aligns exactly to that edge and the stored position reflects the snapped value

### Requirement: Screen-space tolerance constant under zoom
Snapping tolerance SHALL be defined in screen pixels and converted to world units using the current zoom, so magnetism feels the same to the user regardless of zoom level.

#### Scenario: Tolerance constant across zoom
- **WHEN** the user performs the same near-feature drag at 50% zoom and at 200% zoom
- **THEN** the snap engages at an equivalent on-screen distance in both cases

### Requirement: Live alignment guides and distance readout
During a snapped drag/resize, the system SHALL render alignment guide lines for the matched feature(s) and a readout of the snap distance/relationship, removed when the gesture ends.

#### Scenario: Guide appears on snap
- **WHEN** an element snaps to a feature during drag
- **THEN** an alignment guide for that feature is drawn and disappears when the drag ends

### Requirement: Free-form override
The user SHALL be able to suppress snapping for a gesture via a held modifier, allowing exact off-feature placement required for free-form/poster composition.

#### Scenario: Override disables snap
- **WHEN** the user holds the free-form modifier while dragging near a feature
- **THEN** no snapping occurs and the element is placed at the raw pointer position

### Requirement: Graceful fallback above feature cap
If the derived feature count exceeds a configured cap, the system SHALL fall back to ratio/edge snapping only and SHALL surface that the full field was not used, rather than degrading interactivity.

#### Scenario: Cap exceeded
- **WHEN** a board's feature count exceeds the cap during a drag
- **THEN** snapping continues against a reduced feature set and the reduction is indicated
