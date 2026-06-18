## ADDED Requirements

### Requirement: Boards collection replaces single tree
The workspace SHALL hold an ordered collection of boards, each owning its own `SplitNode` tree, content, canvas-size preset, and world origin. Exactly one board SHALL be active at a time. The previous single-tree model SHALL be migrated into one default board, and existing JSON configs SHALL import as a single-board workspace.

#### Scenario: Workspace holds multiple boards
- **WHEN** the workspace state is inspected after creating two boards
- **THEN** the state contains two independent boards, each with its own tree and content, and one is marked active

#### Scenario: Legacy config imports as one board
- **WHEN** the user imports a JSON config produced by the single-tree studio
- **THEN** the workspace loads it as a single board containing that tree

### Requirement: Create a board
The user SHALL be able to create a new board, which appears on the canvas at a non-overlapping position with a chosen or default size preset and becomes active.

#### Scenario: Add a board
- **WHEN** the user invokes "new board"
- **THEN** a new empty board is added to the collection, placed without overlapping existing boards, and made active

### Requirement: Name a board
Each board SHALL have an editable name shown in its chrome, defaulting to a generated label.

#### Scenario: Rename a board
- **WHEN** the user edits a board's name and commits
- **THEN** the board's stored name updates and is shown in its chrome and in export filenames

### Requirement: Duplicate a board
The user SHALL be able to duplicate a board, producing an independent copy of its tree, content, and size preset with new ids, placed adjacent to the original.

#### Scenario: Duplicate preserves structure independently
- **WHEN** the user duplicates a board and then edits the copy
- **THEN** the original board is unchanged and the copy carries the same initial structure with distinct element ids

### Requirement: Delete a board
The user SHALL be able to delete a board. If the deleted board was active, another board SHALL become active; deleting the last board SHALL leave one empty default board.

#### Scenario: Delete active board
- **WHEN** the user deletes the active board while others exist
- **THEN** the board is removed and a remaining board becomes active

#### Scenario: Delete last board
- **WHEN** the user deletes the only board
- **THEN** a single empty default board remains and is active

### Requirement: Switch active board
Selecting a board (via click/tap or navigation) SHALL make it active, scoping subsequent panel/element operations and the inspector to that board.

#### Scenario: Activate by selection
- **WHEN** the user selects a different board
- **THEN** that board becomes active and panel/content commands target its tree
