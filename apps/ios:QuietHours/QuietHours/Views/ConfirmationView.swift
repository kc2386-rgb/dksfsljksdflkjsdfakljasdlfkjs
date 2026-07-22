import SwiftUI

struct ConfirmationView: View {
    @EnvironmentObject var viewModel: RootViewModel

    var body: some View {
        Text("noted. see you tomorrow.")
            .font(.footnote)
            .foregroundStyle(.secondary)
            .task {
                try? await Task.sleep(nanoseconds: 1_500_000_000)
                viewModel.clearJustSaved()
            }
    }
}
