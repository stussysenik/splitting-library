## ADDED Requirements

### Requirement: Open the command palette
The app SHALL provide a command palette opened with `Cmd-K` (and `Ctrl-K` on non-mac). Opening the palette SHALL focus its search input and trap focus until dismissed (escape or selection).

#### Scenario: Open with shortcut
- **WHEN** the user presses `Cmd-K`
- **THEN** the command palette opens with the search input focused

#### Scenario: Dismiss
- **WHEN** the palette is open and the user presses escape
- **THEN** the palette closes and focus returns to the canvas

### Requirement: Every action is invocable from the palette
Every user-facing command in the app (split, add element, theme toggle, each export, navigation, fullscreen, help) SHALL be registered in a single command registry and invocable from the palette. There SHALL be no action that is reachable only by mouse.

#### Scenario: Action coverage
- **WHEN** the palette is open with an empty query
- **THEN** the listed commands include at minimum split, add-text, theme toggle, and each export action

### Requirement: Fuzzy search and execution
The palette SHALL filter commands by fuzzy-matching the query against command titles and keywords, and SHALL execute the highlighted command on confirm.

#### Scenario: Fuzzy match
- **WHEN** the user types a subsequence of a command's title or keywords
- **THEN** that command appears in the filtered results

#### Scenario: Execute from palette
- **WHEN** the user confirms a highlighted command
- **THEN** the palette closes and the command runs against the current context

### Requirement: Grouping and recents
Commands SHALL be grouped by category, and recently used commands SHALL surface first when the query is empty.

#### Scenario: Recents first
- **WHEN** the user opens the palette with an empty query after having run a command
- **THEN** that command appears in a "recent" group ahead of the full list

### Requirement: Context-aware commands
Commands that require a target SHALL act on the current active panel/selection, and commands that are not applicable in the current context SHALL be hidden or disabled.

#### Scenario: Contextual target
- **WHEN** the user runs "add text" from the palette
- **THEN** the text element is added to the currently active panel
