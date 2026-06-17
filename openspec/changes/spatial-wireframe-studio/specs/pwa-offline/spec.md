## ADDED Requirements

### Requirement: Installable PWA
The app SHALL ship a web manifest and meet installability requirements (name, icons at required sizes, start URL, display mode `standalone`, theme/background color) so it can be installed to the home screen on supported devices.

#### Scenario: Manifest present and valid
- **WHEN** the app is loaded
- **THEN** a linked `manifest.webmanifest` is served with name, `standalone` display, start URL, and the required icon sizes

#### Scenario: Install prompt eligible
- **WHEN** the app is loaded over HTTPS with a registered service worker and valid manifest on a supporting browser
- **THEN** the browser considers the app installable

### Requirement: Offline capability
A service worker SHALL cache the app shell so the tool loads and is usable offline after first visit. Canvas state SHALL not require a network round-trip to manipulate.

#### Scenario: Offline load
- **WHEN** the user has visited once and then loads the app with no network
- **THEN** the app shell loads from cache and the canvas is interactive

### Requirement: Mobile viewport and safe areas
The app SHALL set a mobile-correct viewport and respect device safe-area insets so the centered canvas is never obscured by notches or home indicators.

#### Scenario: Safe-area respected
- **WHEN** the app runs on a device with safe-area insets
- **THEN** the canvas and its controls are inset from the unsafe regions and remain fully visible

### Requirement: Touch behavior correctness
Touch interactions on the canvas (split, resize, select, drag elements) SHALL not trigger page scroll, pull-to-refresh, double-tap zoom, or text selection on the surface chrome.

#### Scenario: No accidental zoom or scroll
- **WHEN** the user drags a split handle or element on a touch device
- **THEN** the gesture manipulates the canvas only and does not scroll, zoom, or refresh the page
