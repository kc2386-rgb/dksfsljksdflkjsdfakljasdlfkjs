import Foundation
import Combine

@MainActor
final class RootViewModel: ObservableObject {
    @Published private(set) var entries: [Entry] = []
    @Published private(set) var now: Date = Date()
    @Published var justSaved: Bool = false

    let store: EntryStore
    private var timerCancellable: AnyCancellable?

    init(store: EntryStore) {
        self.store = store
        self.entries = store.loadAll()
        startTicking()
    }

    private func startTicking() {
        // 1s tick keeps the countdown honest without being noisy.
        timerCancellable = Timer.publish(every: 1, on: .main, in: .common)
            .autoconnect()
            .sink { [weak self] date in
                self?.now = date
            }
    }

    var lastEntryDate: Date? {
        entries.max(by: { $0.date < $1.date })?.date
    }

    var isLocked: Bool {
        LockState.isLocked(lastEntryDate: lastEntryDate, now: now)
    }

    var remainingText: String {
        LockState.format(remaining: LockState.remaining(lastEntryDate: lastEntryDate, now: now))
    }

    var todaysPrompt: String {
        PromptBank.prompt(for: now)
    }

    func submit(text: String) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        let entry = Entry(date: Date(), prompt: todaysPrompt, text: trimmed)
        store.save(entry)
        entries = store.loadAll()
        justSaved = true
    }

    func clearJustSaved() {
        justSaved = false
    }

    var archive: [Entry] {
        entries.sorted(by: { $0.date > $1.date })
    }
}
