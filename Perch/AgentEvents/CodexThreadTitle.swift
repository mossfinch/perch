import Foundation
import SQLite3

/// Resolves the sidebar name by thread ID. Only a Codex-created folder can
/// identify a conversation when an older hook has no ID.
enum CodexThreadTitle {
    static func title(dir: String, session: String?, home: String = DataHome.realHome) -> String? {
        let generatedFolder = dir.hasPrefix(home + "/Documents/Codex/")
        guard session != nil || generatedFolder else { return nil }
        let path = home + "/.codex/state_5.sqlite"
        guard FileManager.default.fileExists(atPath: path) else { return nil }
        var db: OpaquePointer?
        defer { sqlite3_close(db) }
        guard sqlite3_open_v2(path, &db, SQLITE_OPEN_READONLY, nil) == SQLITE_OK else { return nil }
        // The app writes to this database while it works; wait briefly rather than give up.
        sqlite3_busy_timeout(db, 100)
        // A row for this id, even one with no title yet, is the answer: the folder may
        // hold other conversations, and their titles would name the wrong one.
        if let session, let row = firstRow(db, "SELECT name FROM threads WHERE id = ?", session) {
            return row
        }
        guard generatedFolder && session == nil else { return nil }
        return firstRow(db, "SELECT name FROM threads WHERE cwd = ? ORDER BY updated_at_ms DESC LIMIT 1", dir) ?? nil
    }

    private static func scalar(database: String, sql: String, session: String, home: String) -> String? {
        let path = home + "/.codex/" + database
        var db: OpaquePointer?
        defer { sqlite3_close(db) }
        guard sqlite3_open_v2(path, &db, SQLITE_OPEN_READONLY, nil) == SQLITE_OK else { return nil }
        return firstRow(db, sql, session) ?? nil
    }

    static func isBackgroundSession(_ session: String, home: String = DataHome.realHome) -> Bool {
        scalar(database: "state_5.sqlite", sql: "SELECT EXISTS(SELECT 1 FROM threads WHERE id = ?)",
               session: session, home: home) == "0"
    }

    static func ended(_ session: String, since event: Date, home: String = DataHome.realHome) -> Bool {
        let sql = """
            SELECT CASE WHEN status IN ('completed', 'interrupted', 'failed') THEN completed_at END
            FROM thread_turns WHERE thread_id = ? ORDER BY rollout_ordinal DESC LIMIT 1
            """
        guard let value = scalar(database: "thread_history_1.sqlite", sql: sql, session: session, home: home),
              let seconds = TimeInterval(value) else { return false }
        return seconds >= floor(event.timeIntervalSince1970)
    }

    /// Nil when there is no row. A row whose title is empty or null is `.some(nil)`.
    private static func firstRow(_ db: OpaquePointer?, _ sql: String, _ value: String) -> String?? {
        var statement: OpaquePointer?
        defer { sqlite3_finalize(statement) }
        guard sqlite3_prepare_v2(db, sql, -1, &statement, nil) == SQLITE_OK else { return nil }
        // SQLITE_TRANSIENT: SQLite copies the text, since the Swift string does not outlive this call.
        sqlite3_bind_text(statement, 1, value, -1, unsafeBitCast(-1, to: sqlite3_destructor_type.self))
        guard sqlite3_step(statement) == SQLITE_ROW else { return nil }
        guard let text = sqlite3_column_text(statement, 0) else { return .some(nil) }
        let name = String(cString: text).trimmingCharacters(in: .whitespacesAndNewlines)
        return .some(name.isEmpty ? nil : name)
    }
}
