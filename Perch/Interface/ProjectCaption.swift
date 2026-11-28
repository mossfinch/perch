import SwiftUI
import SQLite3

/// How a project is spelled anywhere on this card, in one place. Both rows of
/// the top band print a project, one above the other in the same column, and
/// two spellings would read as two different kinds of thing. The agent is part
/// of the name because the dots do not encode it. It comes first: the cell cuts
/// a long caption at its end, and a conversation's title can be long where an
/// agent's name never is.
enum ProjectCaption {
    static func caption(_ project: ProjectStatus) -> String {
        let label = "\(project.source) · \(project.name)"
        let folder = (project.dir as NSString).lastPathComponent
        guard project.source == "codex", !folder.isEmpty, folder != project.name,
              !project.dir.hasPrefix(DataHome.realHome + "/Documents/Codex/") else { return label }
        return [project.source, folder, project.name].joined(separator: " · ")
    }

    /// A Codex conversation uses its sidebar title when available.
    static func name(dir: String, source: String, session: String?, home: String = DataHome.realHome) -> String {
        if source == "codex", let title = CodexThreadTitle.title(dir: dir, session: session, home: home) { return title }
        if source == "antigravity", let session,
           let name = AntigravityCaption.name(session: session, dir: dir, home: home) { return name }
        let base = (dir as NSString).lastPathComponent
        return base.isEmpty ? "?" : base
    }

    /// One size for both rows' right-hand cells. They sit one above the other
    /// in the same column, where a 1pt difference reads as a different kind of
    /// thing, not as slightly smaller.
    static let font = Font.system(size: 11, weight: .medium)
}

private enum AntigravityCaption {
    private struct Project: Decodable { let name: String }

    static func name(session: String, dir: String, home: String) -> String? {
        let database = URL(fileURLWithPath: home)
            .appendingPathComponent(".gemini/antigravity/conversation_summaries.db")
        let hasWAL = FileManager.default.fileExists(atPath: database.path + "-wal")
        // A checkpointed database without its journal files needs an immutable read.
        // Reopen each time so a later rename or checkpoint becomes visible.
        let uri = database.absoluteString + (hasWAL ? "?mode=ro" : "?immutable=1")
        var db: OpaquePointer?
        defer { sqlite3_close(db) }
        guard sqlite3_open_v2(uri, &db, SQLITE_OPEN_READONLY | SQLITE_OPEN_URI, nil) == SQLITE_OK else { return nil }
        var row: OpaquePointer?
        defer { sqlite3_finalize(row) }
        let sql = "SELECT project_id, title FROM conversation_summaries WHERE conversation_id = ?"
        guard sqlite3_prepare_v2(db, sql, -1, &row, nil) == SQLITE_OK else { return nil }
        sqlite3_bind_text(row, 1, session, -1, unsafeBitCast(-1, to: sqlite3_destructor_type.self))
        guard sqlite3_step(row) == SQLITE_ROW else { return nil }
        let id = sqlite3_column_text(row, 0).map { String(cString: $0) } ?? ""
        let title = sqlite3_column_text(row, 1).map { String(cString: $0) }?.trimmingCharacters(in: .whitespacesAndNewlines)
        var project = (dir as NSString).lastPathComponent
        if UUID(uuidString: id) != nil || id == "outside-of-project" {
            let file = URL(fileURLWithPath: home).appendingPathComponent(".gemini/config/projects/" + id + ".json")
            if let data = try? Data(contentsOf: file),
               let metadata = try? JSONDecoder().decode(Project.self, from: data), !metadata.name.isEmpty {
                project = metadata.name
            }
        }
        return [project, title ?? ""].filter { !$0.isEmpty }.joined(separator: " · ")
    }
}
