## ADDED Requirements

### Requirement: Export as vector SVG
The user SHALL be able to export a board as a vector SVG that reproduces panels, gaps, text, primitives, and images with resolved token values, remaining crisp at any scale. The SVG SHALL be derived from the same layout intermediate used by the other emitters so values match the code/JSON exports.

#### Scenario: Vector export is resolution-independent
- **WHEN** the user exports a board as SVG and scales it up
- **THEN** vector shapes and text remain crisp and positions match the on-screen layout

#### Scenario: SVG reflects resolved tokens
- **WHEN** a board uses token-bound colors and the user exports SVG
- **THEN** the SVG embeds the resolved concrete color values

### Requirement: Export as PDF
The user SHALL be able to export a board as a PDF suitable for print/poster output, derived from the vector representation so it is high fidelity rather than a raster screenshot.

#### Scenario: PDF download
- **WHEN** the user invokes "export PDF" for a board
- **THEN** a vector-based PDF of that board is generated and downloaded

### Requirement: Workspace-scope export
The user SHALL be able to export the entire workspace (all boards), not only the active board. PNG/SVG SHALL tile the boards in `boardOrder`; PDF SHALL emit one page per board.

#### Scenario: Export all boards
- **WHEN** the user invokes a workspace-scope export with multiple boards present
- **THEN** all boards are included — tiled for PNG/SVG, one page per board for PDF

### Requirement: New export formats are shortcut-first
The SVG, PDF, and workspace-scope exports SHALL each be invocable from the command palette, consistent with the no-mouse-only-actions rule, alongside the existing PNG/code/JSON exports.

#### Scenario: New exports in palette
- **WHEN** the user opens the command palette and searches export
- **THEN** SVG, PDF, and workspace-scope export commands are listed and runnable
