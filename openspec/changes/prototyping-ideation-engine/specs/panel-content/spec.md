## ADDED Requirements

### Requirement: Image element
The user SHALL be able to add an image element to a leaf panel via upload, URL, or paste. An image element SHALL store its source, a fit mode (e.g. contain/cover/fill), and concrete position/size, and SHALL render the image within the panel. Images SHALL be included in the JSON round-trip.

#### Scenario: Add an image by upload
- **WHEN** the user adds an image element and selects a file
- **THEN** an image element is created in the active panel rendering that image with a concrete position and size

#### Scenario: Image survives round-trip
- **WHEN** the user exports JSON for a board containing an image and re-imports it
- **THEN** the image element is restored with its source and fit mode

### Requirement: Token-bound element styling
Elements SHALL be able to bind their style properties (color, spacing, typography, radius) to workspace design tokens by reference, resolved at render and export, with concrete off-token values permitted.

#### Scenario: Element follows token
- **WHEN** an element binds its color to the accent token and the accent token changes
- **THEN** the element re-renders with the new accent value without a per-element edit

## MODIFIED Requirements

### Requirement: Position an element within its panel
An element SHALL be repositionable within its panel by drag (pointer or touch). During the drag the element's position SHALL be resolved through the spatial-snapping engine: it snaps to the nearest in-tolerance feature (panel edge/center, gridline, guide, or peer element) and otherwise follows the pointer, with the result stored as concrete panel-relative coordinates. Position SHALL be clamped to the panel bounds, and the free-form modifier SHALL bypass snapping for exact placement.

#### Scenario: Drag to reposition with snapping
- **WHEN** the user drags an element inside its panel near a snapping feature
- **THEN** the element snaps to that feature and its stored position updates to the snapped, panel-clamped coordinates

#### Scenario: Free-form placement
- **WHEN** the user holds the free-form modifier while dragging the element
- **THEN** snapping is bypassed and the element is stored at the raw, panel-clamped drop position
