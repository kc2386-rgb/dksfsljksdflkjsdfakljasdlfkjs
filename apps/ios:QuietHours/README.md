# Quiet Hours (iOS, SwiftUI)

A minimal, calm daily journal. One prompt a day, then locked for 20 hours.

## Requirements
- Xcode 15+
- iOS 16+

## Setup
1. Open Xcode → **File → New → Project → iOS → App**.
2. Product Name: `QuietHours`. Interface: **SwiftUI**. Language: **Swift**. Minimum Deployment: **iOS 16.0**.
3. Delete the generated `ContentView.swift` and default `QuietHoursApp.swift`.
4. Drag the contents of `QuietHours/QuietHours/` in this folder into the Xcode project (check "Copy items if needed", add to the `QuietHours` target).
5. Build & run on the simulator. No external dependencies.

## Layout
```
QuietHours/
  QuietHoursApp.swift      // @main, wires LocalEntryStore into RootViewModel
  Models/
    Entry.swift            // id, date, prompt, text
    PromptBank.swift       // 17 prompts + deterministic day-keyed selection
  Store/
    EntryStore.swift       // protocol: loadAll / save / mostRecent
    LocalEntryStore.swift  // UserDefaults + JSON
  Lock/
    LockState.swift        // pure functions over lastEntryDate
  Views/
    RootViewModel.swift    // @MainActor ObservableObject
    RootView.swift         // switches Prompt / Confirmation / Locked
    PromptView.swift       // serif prompt + text field + "done"
    ConfirmationView.swift // "noted. see you tomorrow." (~1.5s)
    LockedView.swift       // lock icon + countdown, long-press → archive
    ArchiveView.swift      // buried past-entries list
```

## Swapping storage later
`RootViewModel` accepts any `EntryStore`. To sync via a backend, implement
`CloudEntryStore: EntryStore` and change one line in `QuietHoursApp.swift`:

```swift
@StateObject private var viewModel = RootViewModel(store: CloudEntryStore())
```

No view code needs to change.

## Design notes
- Serif only on the daily prompt and archived answers. Everything else is
  small, quiet system font.
- No streaks, badges, counts, charts, notifications, sharing, onboarding, or
  color-coded moods. The archive is reachable only via a 0.6s long-press on
  the lock icon.
- Lock is derived from the last entry's timestamp — there is no separate
  "unlock at" field to corrupt or reset.
