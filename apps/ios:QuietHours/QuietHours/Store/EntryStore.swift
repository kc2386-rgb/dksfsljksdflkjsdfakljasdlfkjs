import Foundation

/// Storage abstraction. A future `CloudEntryStore` can conform to this
/// protocol without any UI changes.
protocol EntryStore {
    func loadAll() -> [Entry]
    func save(_ entry: Entry)
    func mostRecent() -> Entry?
}
