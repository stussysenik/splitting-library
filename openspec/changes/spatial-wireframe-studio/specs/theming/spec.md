## ADDED Requirements

### Requirement: Drafting and glossy modes
The app SHALL provide two visual modes: `drafting` (flat, black-and-white, high-contrast, blueprint-like, no blur/gradients) and `glossy` (the existing layered blur, gradients, and glow). The user SHALL be able to toggle between them, and the mode SHALL be applied globally to the surface, panels, elements, and chrome.

#### Scenario: Toggle to drafting
- **WHEN** the user toggles to drafting mode
- **THEN** blur, gradients, and glow are removed and the surface renders as flat high-contrast black-and-white

#### Scenario: Toggle to glossy
- **WHEN** the user toggles to glossy mode
- **THEN** the layered blur/gradient/glow treatment is restored

### Requirement: Light/dark preserved across modes
The existing light/dark axis SHALL remain independent of the drafting/glossy axis, giving four combinations. Toggling mode SHALL NOT reset the light/dark choice and vice versa.

#### Scenario: Independent axes
- **WHEN** the user is in dark + glossy and toggles to drafting
- **THEN** the result is dark + drafting (dark is retained)

### Requirement: NASA-grade legibility
In drafting mode, text and essential UI SHALL meet a high contrast bar: body and label text SHALL achieve at least WCAG AAA contrast (>= 7:1) against their background, and no essential text SHALL rely on low-opacity treatments that drop below that ratio. Interactive targets SHALL remain visible without hover.

#### Scenario: Contrast floor
- **WHEN** drafting mode is active
- **THEN** all panel ids, element text, and control labels render at >= 7:1 contrast against their background

#### Scenario: No hover-only visibility
- **WHEN** drafting mode is active on a touch device with no hover
- **THEN** primary panel actions are visible without requiring hover

### Requirement: Mode persistence
The selected mode and light/dark choice SHALL persist across reloads via local storage and SHALL be applied before first paint to avoid a flash of the wrong theme.

#### Scenario: Persist across reload
- **WHEN** the user selects drafting mode and reloads
- **THEN** the app reopens in drafting mode without a visible flash of glossy

### Requirement: Mode is invocable shortcut-first
Theme mode and light/dark SHALL each be toggleable from both the command palette and a keyboard shortcut (`Cmd-6` toggles mode per the shortcuts spec).

#### Scenario: Toggle from palette
- **WHEN** the user runs the theme-mode command from the palette
- **THEN** the mode toggles identically to the keyboard shortcut
