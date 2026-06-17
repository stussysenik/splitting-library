## ADDED Requirements

### Requirement: Typed panel content model
The `core` `SplitNode` panel variant SHALL carry a typed `content` of ordered `PanelElement` values instead of `any`. A `PanelElement` SHALL include a stable id, a kind (`text` or a primitive component kind), a position expressed in panel-relative units, and kind-specific data. Spacing and sizing SHALL be stored as concrete numeric values (percentage of panel for position, px or rem for sizing) so they survive to export without re-derivation.

#### Scenario: Panel carries typed elements
- **WHEN** an element is added to a leaf panel
- **THEN** the panel's `content` array contains a `PanelElement` with a unique id, a kind, and a concrete numeric position

#### Scenario: Split preserves content ownership
- **WHEN** a panel that has content is split
- **THEN** the original panel keeps all its elements and the newly created sibling panel starts empty

### Requirement: Add a text element
The user SHALL be able to add a text element to the active leaf panel. A newly added text element SHALL be immediately editable with the caret focused.

#### Scenario: Add text to active panel
- **WHEN** the user invokes "add text" on the active panel
- **THEN** a new editable text element appears in that panel with focus, ready for typing

### Requirement: Edit text inline
A text element SHALL be editable in place. Committing edits SHALL persist the text into the element's data; canceling SHALL discard uncommitted changes.

#### Scenario: Commit text edit
- **WHEN** the user types into a text element and commits (blur or confirm shortcut)
- **THEN** the element's stored text reflects the typed value

#### Scenario: Cancel text edit
- **WHEN** the user is editing a text element and presses escape before committing
- **THEN** the element reverts to its previously committed text

### Requirement: Position an element within its panel
An element SHALL be repositionable within its panel by drag (pointer or touch), with its stored position updated to concrete panel-relative coordinates. Position SHALL be clamped to the panel bounds.

#### Scenario: Drag to reposition
- **WHEN** the user drags an element inside its panel
- **THEN** the element's stored position updates to the drop location, clamped within the panel

### Requirement: Delete an element
The user SHALL be able to delete a selected element, removing it from the panel's content.

#### Scenario: Delete selected element
- **WHEN** the user deletes the selected element
- **THEN** the element is removed from the panel's content and no longer rendered

### Requirement: Primitive component elements
Beyond text, the user SHALL be able to add a small set of primitive component elements (at minimum: button, box/container, divider) used for wireframing. Each primitive SHALL render as a low-fidelity placeholder consistent with the drafting aesthetic and SHALL carry concrete sizing values.

#### Scenario: Add a primitive
- **WHEN** the user adds a button primitive to the active panel
- **THEN** a button placeholder element with concrete size and position is added to that panel's content
