import SwiftUI

struct PromptView: View {
    @EnvironmentObject var viewModel: RootViewModel
    @State private var text: String = ""
    @FocusState private var focused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 32) {
            Spacer(minLength: 0)

            Text(viewModel.todaysPrompt)
                .font(.system(.title2, design: .serif))
                .foregroundStyle(.primary)
                .fixedSize(horizontal: false, vertical: true)

            TextField("", text: $text, axis: .vertical)
                .textFieldStyle(.plain)
                .font(.body)
                .lineLimit(1...8)
                .focused($focused)
                .submitLabel(.done)

            HStack {
                Spacer()
                Button {
                    viewModel.submit(text: text)
                    text = ""
                    focused = false
                } label: {
                    Text("done")
                        .font(.footnote)
                        .foregroundStyle(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? .secondary : .primary)
                }
                .disabled(text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
            }

            Spacer(minLength: 0)
        }
        .padding(.horizontal, 28)
        .padding(.vertical, 24)
        .onAppear { focused = true }
    }
}
