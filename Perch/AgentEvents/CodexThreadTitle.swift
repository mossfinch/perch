import Foundation
import SQLite3

/// The Codex app's own title for a conversation it runs in a folder it made itself.
///
/// A conversation started outside any project gets a fresh folder under
/// `~/Documents/Codex/<date>/`, named by romanizing the first few words of the first
/// message (`ni-hao`, `zao-an`). Nobody recognizes those, so for these folders the
/// island shows the title the Codex app shows beside the conversation instead.
///
/// The title comes from the app's own database, read-only. It is found by the
/// conversation's id when the hook brought one and the database knows it, otherwise by
/// the folder: the conversation there most recently updated. Nil whenever any of that
/// is missing (another folder, no database, a schema it no longer matches, no title
/// yet), and the caller then shows the folder's name, as for any other project.
///
/// The database is in write-ahead mode, and a read-only connection cannot open it once
/// its `-wal` and `-shm` files are gone. They are there whenever codex is running, which
/// is whenever an event arrives.
enum CodexThreadTitle {
    static func title(dir: String, session: String?, home: String = DataHome.realHome) -> String? {
        guard dir.hasPrefix(home + "/Documents/Codex/") else { return nil }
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
        return firstRow(db, "SELECT name FROM threads WHERE cwd = ? ORDER BY updated_at_ms DESC LIMIT 1", dir) ?? nil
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
