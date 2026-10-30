import SwiftUI

/// How a project is spelled anywhere on this card, in one place. Both rows of
/// the top band print a project, one above the other in the same column, and
/// two spellings would read as two different kinds of thing. The agent is part
/// of the name because the dots do not encode it. It comes first: the cell cuts
/// a long caption at its end, and a conversation's title can be long where an
/// agent's name never is.
enum ProjectCaption {
    static func caption(_ project: ProjectStatus) -> String {
        "\(project.source) · \(project.name)"
    }

    /// A project's name: its folder's, except where the Codex app made the folder and has
    /// a title for the conversation in it (see `CodexThreadTitle`).
    static func name(dir: String, source: String, session: String?, home: String = DataHome.realHome) -> String {
        if source == "codex", let title = CodexThreadTitle.title(dir: dir, session: session, home: home) { return title }
        let base = (dir as NSString).lastPathComponent
        return base.isEmpty ? "?" : base
    }

    /// One size for both rows' right-hand cells. They sit one above the other
    /// in the same column, where a 1pt difference reads as a different kind of
    /// thing, not as slightly smaller.
    static let font = Font.system(size: 11, weight: .medium)
}
