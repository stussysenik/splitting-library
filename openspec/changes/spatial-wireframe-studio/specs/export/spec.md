## ADDED Requirements

### Requirement: Export canvas as PNG screenshot
The user SHALL be able to export the current canvas as a raster PNG image that visually matches the on-screen surface (including content and current theme), downloaded to the device.

#### Scenario: Screenshot download
- **WHEN** the user invokes "export screenshot"
- **THEN** a PNG of the canvas surface is generated and downloaded with a timestamped filename

#### Scenario: Screenshot reflects theme
- **WHEN** the user exports a screenshot while in drafting mode
- **THEN** the PNG reflects the drafting (black-and-white) rendering

### Requirement: Export as usable layout code
The user SHALL be able to export the canvas as layout code that reproduces the structure with concrete, reusable spacing and sizing values derived from the tree. Split ratios SHALL be emitted as exact percentages (using quantized fractions where the layout was snapped), gaps as px, and element positions/sizes as concrete units. The output SHALL be valid, copy-pasteable, and free of placeholder magic values.

#### Scenario: Concrete sizing
- **WHEN** the user exports code for a layout split 50/50 then 1/3 (snapped)
- **THEN** the emitted code contains exact values such as `50%` and `33.33%`, not arbitrary drag-derived numbers

#### Scenario: Structure fidelity
- **WHEN** the user exports code for a nested split layout containing text elements
- **THEN** the output reproduces the nesting (nested flex containers) and includes each text element with its concrete position and content

#### Scenario: Copy and download
- **WHEN** the user invokes "export code"
- **THEN** the code is available to both copy to clipboard and download as a file

### Requirement: Export JSON config
The existing JSON export of the full `SplitNode` tree (including typed content) SHALL be retained and downloadable, serving as the lossless round-trip format.

#### Scenario: JSON includes content
- **WHEN** the user exports JSON for a layout with elements
- **THEN** the JSON contains the full tree including each panel's typed `content`

### Requirement: Exports are shortcut-first
Each export action SHALL be invocable from the command palette (and may have a shortcut), consistent with the no-mouse-only-actions rule.

#### Scenario: Export from palette
- **WHEN** the user runs an export command from the palette
- **THEN** the corresponding export (PNG, code, or JSON) is produced
