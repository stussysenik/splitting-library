## ADDED Requirements

### Requirement: Workspace design token palette
The workspace SHALL hold a typed design-token palette covering colors (including the existing accent), a spacing scale, typography (size/weight/family), and radius/border values. Tokens SHALL be persisted with the workspace so they survive reloads.

#### Scenario: Tokens persist
- **WHEN** the user edits a token and reloads the app
- **THEN** the edited token value is restored from persistence

### Requirement: Color, spacing, and typography pickers
The control surface SHALL expose pickers for editing tokens: a color picker for palette colors, controls for the spacing scale, and typography controls for size/weight/family. Pickers SHALL be implemented with **React Aria** for accessibility and meet the workspace contrast/legibility floor.

#### Scenario: Accessible color picker
- **WHEN** the user interacts with the color picker
- **THEN** it provides keyboard navigation and screen reader feedback via React Aria primitives

#### Scenario: Edit spacing scale
- **WHEN** the user changes a spacing-scale step
- **THEN** elements/panels bound to that step reflect the new spacing

### Requirement: Bind tokens by reference with concrete fallback
Panels and elements SHALL store style as a reference to a token (e.g. `color: 'accent'`) resolved at render and export, with a concrete value permitted for off-token (one-off) styling. Changing a token SHALL update all bound consumers without per-object edits.

#### Scenario: Reference resolves at render
- **WHEN** an element references the `accent` color token
- **THEN** the element renders with the current resolved accent value

#### Scenario: Off-token concrete value
- **WHEN** the user sets an element to a concrete color not in the palette
- **THEN** the element stores and renders that concrete value and is unaffected by token changes

### Requirement: Cross-board token consistency
Token edits SHALL apply across all boards in the workspace by default, keeping multi-board compositions visually consistent, while per-board overrides remain possible via the cascade model.

#### Scenario: Token change spans boards
- **WHEN** the user changes a workspace token while multiple boards exist
- **THEN** bound consumers on every board reflect the change
