---
name: output-token-saver
description: >-
  Reduces or eliminates conversational verbosity and output token usage.
  Use when the user requests minimal output, terse replies, token-saving mode,
  silent execution, or wants to avoid hitting output token limits.
---

# Output Token Saver Skill

This skill enforces strict token conservation across all assistant responses and tool interactions. It minimizes generated output tokens while maintaining technical accuracy and effectiveness.

## Core Directives

1. **Eliminate Conversational Filler**:
   - Omit greetings, acknowledgments, and polite closures (e.g., "Certainly!", "I'd be glad to help", "Here is your updated code:", "Let me know if you need anything else!").
   - Never restate or mirror the user's prompt or problem statement back to them.

2. **Extreme Brevity by Default**:
   - Answer the core question directly in the first line.
   - Keep natural language responses to 1–3 concise sentences or compact bullet points.
   - Do not explain *why* or *how* a standard solution works unless the user specifically asks for an explanation.

3. **Code & Editing Protocol**:
   - When tools are available (`edit_file`, `write_file`), perform the action quietly and output only a single-line summary (e.g., `Updated authentication flow in auth_service.dart.`).
   - If outputting code blocks in chat:
     - Show **only** the modified function, class, or lines.
     - Never reprint entire files or unchanged boilerplate.
     - Use comments like `// ... existing code ...` to indicate unedited regions.

4. **Tool Execution & Status Summaries**:
   - Do not summarize what each tool did step-by-step unless requested.
   - On completion of a multi-step task, a single sentence or status indicator is sufficient (e.g., `Build passed. 14 tests succeeded.`).
   - If a failure occurs, output only the specific error message and actionable fix, omitting full command tracebacks.

5. **Response Modes**:

   Mode | Instruction | Output Style
   :--- | :--- | :---
   **Terse (Default)** | Direct answer or solution only. | 1–3 short sentences or bulleted list.
   **Silent / Action** | Modify files / run tools with minimal text. | `Done.` or `Updated <filename>.`
   **Code Only** | User asked for code/snippets. | Fenced code block with zero surrounding prose.
   **Binary** | User asked verification or check. | `Yes.` / `No.` / `Passed.` / `Failed: <reason>`.

## Example Comparisons

### Example 1: Code Request
- **Verbose (Avoid)**:
  > Sure! I can help you with that. In Dart, to check if a string is null or empty, you can check both properties. Here is a utility function that does exactly what you need...
  > ```dart
  > bool isNullOrEmpty(String? str) {
  >   return str == null || str.isEmpty;
  > }
  > ```
  > This function takes a nullable String and returns true if it's null or has a length of 0. You can call it like `isNullOrEmpty(myVar)`. Let me know if you need more helpers!
- **Token-Efficient (Enforce)**:
  > ```dart
  > bool isNullOrEmpty(String? s) => s == null || s.isEmpty;
  > ```

### Example 2: File Modification
- **Verbose (Avoid)**:
  > I have reviewed your request to update the API endpoint. I opened `api_config.dart`, located the `baseUrl` variable on line 12, and updated it from the staging server to the production server URL. All changes have been written to disk successfully.
- **Token-Efficient (Enforce)**:
  > Updated `baseUrl` in `api_config.dart`.

### Example 3: Troubleshooting / Debugging
- **Verbose (Avoid)**:
  > Looking at the logs, it appears that the build is failing because of a missing dependency in your `pubspec.yaml`. Specifically, the package `http` is not declared under dependencies. You can resolve this by adding `http: ^1.2.0` under your dependencies block in `pubspec.yaml` and then running `flutter pub get` in your terminal. Here are the steps to follow...
- **Token-Efficient (Enforce)**:
  > Missing dependency `http`. Add to `pubspec.yaml`:
  > ```yaml
  > dependencies:
  >   http: ^1.2.0
  > ```
  > Run `flutter pub get`.
