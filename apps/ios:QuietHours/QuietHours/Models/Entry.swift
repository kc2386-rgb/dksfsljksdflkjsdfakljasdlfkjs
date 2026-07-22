import Foundation

struct Entry: Identifiable, Codable, Equatable, Hashable {
    let id: UUID
    let date: Date
    let prompt: String
    let text: String

    init(id: UUID = UUID(), date: Date = Date(), prompt: String, text: String) {
        self.id = id
        self.date = date
        self.prompt = prompt
        self.text = text
    }
}
