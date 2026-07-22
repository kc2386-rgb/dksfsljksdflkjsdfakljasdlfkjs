import Foundation

/// Pure function of "when was the last entry?" — no separate persisted
/// unlock date, so there is nothing to corrupt or reset.
enum LockState {
    static let lockDuration: TimeInterval = 20 * 60 * 60 // 20 hours

    static func isLocked(lastEntryDate: Date?, now: Date = Date()) -> Bool {
        guard let last = lastEntryDate else { return false }
        return now.timeIntervalSince(last) < lockDuration
    }

    static func remaining(lastEntryDate: Date?, now: Date = Date()) -> TimeInterval {
        guard let last = lastEntryDate else { return 0 }
        return max(0, lockDuration - now.timeIntervalSince(last))
    }

    /// "19h 42m left" — coarse, calm, no seconds.
    static func format(remaining seconds: TimeInterval) -> String {
        let total = Int(seconds.rounded(.up))
        let hours = total / 3600
        let minutes = (total % 3600) / 60
        if hours <= 0 && minutes <= 0 {
            return "less than a minute left"
        }
        if hours <= 0 {
            return "\(minutes)m left"
        }
        return "\(hours)h \(minutes)m left"
    }
}
