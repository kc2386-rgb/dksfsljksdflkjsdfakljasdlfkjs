import Foundation

/// On-device store backed by UserDefaults + JSON. No account, no backend.
final class LocalEntryStore: EntryStore {
    private let defaults: UserDefaults
    private let key: String
    private let encoder = JSONEncoder()
    private let decoder = JSONDecoder()

    init(defaults: UserDefaults = .standard, key: String = "quiet_hours.entries.v1") {
        self.defaults = defaults
        self.key = key
        encoder.dateEncodingStrategy = .iso8601
        decoder.dateDecodingStrategy = .iso8601
    }

    func loadAll() -> [Entry] {
        guard let data = defaults.data(forKey: key) else { return [] }
        return (try? decoder.decode([Entry].self, from: data)) ?? []
    }

    func save(_ entry: Entry) {
        var all = loadAll()
        all.append(entry)
        if let data = try? encoder.encode(all) {
            defaults.set(data, forKey: key)
        }
    }

    func mostRecent() -> Entry? {
        loadAll().max(by: { $0.date < $1.date })
    }
}
