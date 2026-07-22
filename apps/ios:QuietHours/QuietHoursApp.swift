import SwiftUI

@main
struct QuietHoursApp: App {
    // Swap `LocalEntryStore()` for a future `CloudEntryStore()` here —
    // nothing else in the app needs to change.
    @StateObject private var viewModel = RootViewModel(store: LocalEntryStore())

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(viewModel)
                .preferredColorScheme(.light)
                .tint(.primary)
        }
    }
}
