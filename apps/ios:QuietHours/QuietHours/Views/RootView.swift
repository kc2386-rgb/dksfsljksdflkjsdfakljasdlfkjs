import SwiftUI

struct RootView: View {
    @EnvironmentObject var viewModel: RootViewModel

    var body: some View {
        ZStack {
            Color(.systemBackground).ignoresSafeArea()

            if viewModel.justSaved {
                ConfirmationView()
                    .transition(.opacity)
            } else if viewModel.isLocked {
                LockedView()
                    .transition(.opacity)
            } else {
                PromptView()
                    .transition(.opacity)
            }
        }
        .animation(.easeInOut(duration: 0.25), value: viewModel.isLocked)
        .animation(.easeInOut(duration: 0.25), value: viewModel.justSaved)
    }
}
