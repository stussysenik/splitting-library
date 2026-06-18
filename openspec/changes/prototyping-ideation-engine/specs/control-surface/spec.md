## ADDED Requirements

### Requirement: Single centralized inspector
The workspace SHALL provide one centralized inspector panel that displays and edits the configuration of the current selection. There SHALL NOT be competing per-object floating toolbars for the same configuration; the inspector is the canonical control surface.

#### Scenario: Inspector reflects selection
- **WHEN** the user selects a board, a panel, or an element
- **THEN** the inspector shows the editable configuration appropriate to that selection scope

### Requirement: Adaptive layout (Mobile bottom sheet)
The inspector SHALL adapt its layout to the environment: a **docked sidebar** on desktop/pointer-driven environments, and a **bottom sheet** on mobile/touch environments. On mobile, the sheet SHALL own the focus while open, dimming the canvas and disabling inter-board navigation until dismissed, ensuring exactly one primary focus.

#### Scenario: Mobile inspector is a sheet
- **WHEN** the user is on a touch device and selects an element
- **THEN** a bottom sheet slides up containing the element's controls and the canvas is dimmed

### Requirement: Accessible inputs via React Aria
All interactive inputs within the inspector (text fields, sliders, toggles) SHALL be implemented using **React Aria** primitives to ensure accessibility (ARIA labels, keyboard support, screen reader compatibility). Sliders on touch devices SHALL have touch targets of at least 44px for thumb-friendly operation.

#### Scenario: Accessible slider
- **WHEN** the user interacts with a ratio or spacing slider
- **THEN** the slider supports fine-grained touch adjustment and reports its value to screen readers via React Aria

### Requirement: Scope-polymorphic editing
The inspector SHALL adapt its fields to the selection scope: board (name, size preset, background/border tokens), panel (split ratio, gap, background/border tokens), element (kind-specific fields, position/size, style tokens). Editing a field SHALL update the corresponding state immutably.

#### Scenario: Edit element field
- **WHEN** an element is selected and the user changes a style field in the inspector
- **THEN** that element's stored configuration updates and the canvas re-renders

#### Scenario: Edit panel field
- **WHEN** a panel is selected and the user adjusts its gap
- **THEN** the panel's gap updates and the layout reflows accordingly

### Requirement: Explicit parent-to-child cascade
When editing a configuration on a parent (board or panel) that children can inherit, the inspector SHALL offer an explicit "apply to children" action. Children SHALL either inherit by reference or hold a concrete override; the system SHALL NOT silently overwrite child overrides.

#### Scenario: Apply to children
- **WHEN** the user sets a token on a board and chooses "apply to children"
- **THEN** child panels/elements that inherit reflect the new value while those with explicit overrides are preserved

#### Scenario: Override is respected
- **WHEN** a child has an explicit override and the parent value changes without "apply to children"
- **THEN** the child retains its override

### Requirement: Unified removal at every scope
The inspector SHALL host removal actions matched to the selection: clear/remove the selected element, delete the selected panel (reflowing its sibling to fill the space), and delete the selected board. Each SHALL require the matching scope to be selected.

#### Scenario: Remove element
- **WHEN** an element is selected and the user invokes remove in the inspector
- **THEN** the element is removed from its panel's content

#### Scenario: Delete panel reflows sibling
- **WHEN** a panel is selected and the user deletes it
- **THEN** the panel is removed and its sibling expands to occupy the freed space

#### Scenario: Clear whole board
- **WHEN** a board is selected and the user invokes clear
- **THEN** the board's tree resets to a single empty panel

### Requirement: Selection model
The system SHALL maintain a single active selection described by scope and id (board | panel | element). Selecting an element implies its owning panel and board; the inspector and removal actions read this selection.

#### Scenario: Selection carries hierarchy
- **WHEN** the user selects an element
- **THEN** the selection identifies the element and resolves its owning panel and board for scoped actions
