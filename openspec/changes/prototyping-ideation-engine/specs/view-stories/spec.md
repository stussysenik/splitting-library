## ADDED Requirements

### Requirement: Projects group ordered views
The workspace SHALL organize boards as user-facing **views** that belong to a **project**. A project SHALL hold an ordered list of its views — the **story order** — used by navigation, the view switcher, and export tiling/paging. At least one project containing at least one view SHALL always exist. The existing board collection SHALL migrate into one default project whose views are the current boards in their existing order, and legacy JSON configs SHALL import as a single-project, single-view workspace.

#### Scenario: Existing boards become a project's views
- **WHEN** the workspace loads after the projects model is introduced
- **THEN** all existing boards appear as the ordered views of one default project, preserving their prior order, with one view active

#### Scenario: Legacy config imports as one project
- **WHEN** the user imports a JSON config produced before projects existed
- **THEN** the workspace loads it as a single project with the config's board(s) as its view(s)

### Requirement: Switch views easily
The user SHALL be able to switch the active view within the active project quickly. The active view SHALL scope panel/element operations, the inspector, and the canvas focus. Switching SHALL NOT mutate document content.

#### Scenario: Switch by selecting a view
- **WHEN** the user selects a different view in the switcher
- **THEN** that view becomes active and panel/content commands target its tree

### Requirement: Swipe to switch views on touch
On touch devices, a horizontal swipe left/right on empty canvas (when not manipulating an element, panel, or guide) SHALL switch the active view to the next/previous view in story order, with a brief directional transition. Swiping past the first/last view SHALL be a no-op with an edge indication, not wrap, unless the project explicitly enables looping.

#### Scenario: Swipe advances to the next view
- **WHEN** the user swipes left on empty canvas with a next view available
- **THEN** the active view becomes the next view in story order with a left-to-right transition

#### Scenario: Swipe at the last view does not wrap
- **WHEN** the user swipes left while on the last view of the story order
- **THEN** the active view is unchanged and an edge indication is shown

### Requirement: View switcher with position indicator
The workspace SHALL provide a compact view switcher showing the project's views in story order (labeled chips or thumbnails) with the active view highlighted and a position indicator (e.g. "3 / 5" or pager dots). The switcher SHALL be available on both desktop and mobile and allow jumping to any view by click/tap.

#### Scenario: Jump to a view via the switcher
- **WHEN** the user taps a view in the switcher
- **THEN** that view becomes active and the position indicator updates

### Requirement: Reorder views to set the story order
The user SHALL be able to change the story order: by dragging views in the switcher on desktop, and by a long-press drag (or explicit reorder handle) on mobile. Reordering SHALL update the project's view order and be immediately reflected in swipe navigation, the position indicator, and export tiling/paging order.

#### Scenario: Drag to reorder updates the story
- **WHEN** the user drags a view to a new position in the switcher
- **THEN** the project's story order updates and subsequent swipe navigation follows the new order

#### Scenario: Reorder persists to export
- **WHEN** the user reorders views and then exports the project at workspace scope
- **THEN** the exported output sequences the views in the new story order

### Requirement: Manage projects
The user SHALL be able to create, rename, switch between, and delete projects. Each project SHALL own an independent ordered set of views; switching projects SHALL change which views and story order are active. Deleting the active project SHALL activate another; deleting the last project SHALL leave one default project with one empty view.

#### Scenario: Create a second project
- **WHEN** the user creates a new project
- **THEN** a new project exists with one empty default view and becomes active, leaving the prior project's views intact

#### Scenario: Switch projects
- **WHEN** the user switches to another project
- **THEN** that project's views and story order become active and the canvas shows its active view
