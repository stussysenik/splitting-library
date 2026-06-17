## ADDED Requirements

### Requirement: Global shortcut registry
All keyboard shortcuts SHALL be defined in a single registry mapping a key combination to a registered command, so shortcuts and the command palette share one source of truth. Registering a shortcut twice for the same context SHALL be a detectable conflict.

#### Scenario: Single source of truth
- **WHEN** a command is registered with a shortcut
- **THEN** that command is invocable both by the shortcut and from the command palette, executing identical behavior

### Requirement: Numeric command bindings Cmd-0 through Cmd-6
The shortcuts `Cmd-0`..`Cmd-6` (and `Ctrl-` equivalents) SHALL be bound to the highest-frequency canvas actions. The default mapping SHALL be: `Cmd-0` fit/reset view, `Cmd-1` add text, `Cmd-2` split in half, `Cmd-3` split in thirds, `Cmd-4` split in quarters, `Cmd-5` toggle split direction, `Cmd-6` toggle theme mode. The mapping SHALL be documented in the help overlay.

#### Scenario: Preset split via number
- **WHEN** the user presses `Cmd-3` with a leaf panel active
- **THEN** the active panel splits into thirds (the parametric preset-split action)

#### Scenario: Theme via number
- **WHEN** the user presses `Cmd-6`
- **THEN** the theme mode toggles between drafting and glossy

### Requirement: Single-key canvas verbs
When the canvas is focused and the user is not editing text, single-key verbs SHALL be available for the most common actions (at minimum: split vertical, split horizontal, add text, delete selection, deselect, navigate by arrows, open help). These SHALL be suppressed while a text element is being edited.

#### Scenario: Verb while editing is suppressed
- **WHEN** the user is editing a text element and types a character that is also a canvas verb
- **THEN** the character is inserted into the text and the verb does not fire

#### Scenario: Verb while canvas focused
- **WHEN** the canvas is focused, no text is being edited, and the user presses the split-vertical verb
- **THEN** the active panel splits vertically

### Requirement: Shortcut discoverability
A help overlay SHALL list all active shortcuts grouped by category, openable by a dedicated shortcut and from the palette.

#### Scenario: Open help
- **WHEN** the user opens the help overlay
- **THEN** all registered shortcuts and their bindings are listed, including the `Cmd-0..6` map and single-key verbs

### Requirement: Input-safe global handling
Global shortcuts that are not intended for text entry SHALL be ignored while focus is inside an editable field, preventing destructive actions during typing.

#### Scenario: Guarded global
- **WHEN** focus is in a text input and the user presses a delete-element verb
- **THEN** the element is not deleted and normal text editing occurs
