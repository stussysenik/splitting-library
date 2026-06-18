## ADDED Requirements

### Requirement: Composable display modes
The workspace SHALL expose display modes as **independent, combinable** toggles rather than mutually exclusive states. Fidelity (lo-fi ↔ hi-fi), coordinate (pixel ↔ fluid), and device-display preview SHALL each be toggleable on their own and combinable in any combination, surfaced in a single mode-control cluster. The active combination SHALL be reflected consistently in rendering, snapping, and export.

#### Scenario: Combine lo-fi with mobile preview
- **WHEN** the user enables lo-fi fidelity and mobile device preview together
- **THEN** the active view renders placeholder blocks inside a mobile device frame at the mobile preset's pixel dimensions

### Requirement: Fidelity mode (lo-fi wireframe vs hi-fi)
The workspace SHALL provide a fidelity toggle. In **lo-fi/wireframe** mode, panels and elements SHALL render as neutral placeholder blocks — grey/outlined boxes, label or "lorem" stubs for text, and a crossed box for images — stripping token-bound color and typography for fast ideation. In **hi-fi** mode, full token-bound styling SHALL render. The fidelity mode SHALL be a presentation concern that does NOT mutate document content, and SHALL be toggleable per view (falling back to a workspace default).

#### Scenario: Lo-fi strips styling without changing content
- **WHEN** the user switches the active view to lo-fi
- **THEN** elements render as placeholder blocks while their stored kind, content, and style references are unchanged

#### Scenario: Hi-fi restores token styling
- **WHEN** the user switches back to hi-fi
- **THEN** elements render with their token-bound colors, typography, and radius

### Requirement: Coordinate mode (pixel-snap vs fluid)
The workspace SHALL provide a coordinate toggle affecting how positions and sizes resolve. In **pixel** mode, element position/size and panel splits SHALL resolve to integer pixels at the active view's pixel dimensions (crisp, exact), and snapping SHALL target whole-pixel features. In **fluid** mode they SHALL resolve as relative percentages that reflow when the view's dimensions change. The coordinate mode SHALL affect snapping targets and exported values, and SHALL be recorded such that export reflects the active mode.

#### Scenario: Pixel mode snaps to whole pixels
- **WHEN** coordinate mode is pixel and the user drags an element
- **THEN** the element's resolved position/size are integer pixels at the view's dimensions

#### Scenario: Fluid mode reflows on resize
- **WHEN** coordinate mode is fluid and the user changes the view's device preset
- **THEN** elements and splits reflow proportionally to the new dimensions

### Requirement: Device display preview
Each view SHALL render at its device preset's real pixel dimensions, and the user SHALL be able to preview a view inside a device frame (mobile / tablet / desktop chrome) reflecting that viewport. Changing the device preset SHALL update the view's dimensions and, under fluid coordinate mode, reflow its layout.

#### Scenario: Preview a view as a mobile device
- **WHEN** the user enables device preview with the mobile preset on the active view
- **THEN** the view renders at the mobile preset's pixel dimensions within a mobile device frame

#### Scenario: Changing preset updates dimensions
- **WHEN** the user changes a view's device preset
- **THEN** the view's pixel dimensions update and a fluid layout reflows to fit
