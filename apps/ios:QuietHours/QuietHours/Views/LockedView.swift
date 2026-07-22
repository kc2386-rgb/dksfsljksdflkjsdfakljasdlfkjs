import SwiftUI

struct LockedView: View {
    @EnvironmentObject var viewModel: RootViewModel
    @State private var showArchive = false

    var body: some View {
        VStack(spacing: 18) {
            Spacer()

            Image(systemName: "lock")
                .font(.system(size: 34, weight: .light))
                .foregroundStyle(.secondary)
                .contentShape(Rectangle())
                .onLongPressGesture(minimumDuration: 0.6) {
                    showArchive = true
                }
                .accessibilityLabel("locked")
                .accessibilityHint("long press to view past entries")

            Text(viewModel.remainingText)
                .font(.footnote)
                .foregroundStyle(.secondary)
                .monospacedDigit()

            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .sheet(isPresented: $showArchive) {
            ArchiveView()
                .environmentObject(viewModel)
        }
    }
}
