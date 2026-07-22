import Foundation

enum PromptBank {
    static let prompts: [String] = [
        "what felt like enough today?",
        "what did you almost skip, but didn't?",
        "who did you think about today?",
        "what surprised you, even a little?",
        "what did you carry that wasn't yours?",
        "where did your attention go, uninvited?",
        "what were you gentle with today?",
        "what did the quiet parts of today sound like?",
        "what did you notice that no one else would?",
        "what were you honest about today?",
        "what did you make room for?",
        "what was harder than it looked?",
        "what was easier than you expected?",
        "what did you want to say, but didn't?",
        "what small thing are you grateful you did?",
        "what did today ask of you?",
        "what part of today would you keep?"
    ]

    /// Deterministic prompt for a given calendar day. Same day → same prompt,
    /// across relaunches. Different day → (almost certainly) different prompt.
    static func prompt(for date: Date, calendar: Calendar = .current) -> String {
        let dayNumber = calendar.ordinality(of: .day, in: .era, for: date) ?? 0
        let index = abs(dayNumber) % prompts.count
        return prompts[index]
    }
}
