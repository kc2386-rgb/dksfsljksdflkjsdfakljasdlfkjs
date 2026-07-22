import SwiftUI

struct ArchiveView: View {
    @EnvironmentObject var viewModel: RootViewModel
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 28) {
                    Text("a quiet record, not a feed.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                        .padding(.top, 8)

                    if viewModel.archive.isEmpty {
                        Text("nothing yet.")
                            .font(.footnote)
                            .foregroundStyle(.secondary)
                    } else {
                        ForEach(viewModel.archive) { entry in
                            EntryRow(entry: entry)
                        }
                    }
                }
                .padding(.horizontal, 24)
                .padding(.bottom, 40)
            }
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("close") { dismiss() }
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
            }
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}

private struct EntryRow: View {
    let entry: Entry

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(RelativeDate.string(for: entry.date))
                .font(.caption)
                .foregroundStyle(.secondary)

            Text(entry.prompt)
                .font(.footnote.italic())
                .foregroundStyle(.secondary)

            Text(entry.text)
                .font(.system(.body, design: .serif))
                .foregroundStyle(.primary)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}

enum RelativeDate {
    static func string(for date: Date, now: Date = Date(), calendar: Calendar = .current) -> String {
        let startOfNow = calendar.startOfDay(for: now)
        let startOfThen = calendar.startOfDay(for: date)
        let days = calendar.dateComponents([.day], from: startOfThen, to: startOfNow).day ?? 0
        switch days {
        case 0: return "today"
        case 1: return "yesterday"
        default: return "\(days) days ago"
        }
    }
}
