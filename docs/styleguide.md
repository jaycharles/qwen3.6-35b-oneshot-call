# AI Code Style Guide (Strict)

Keep line length under 100 characters (soft limit) and 120 (hard limit). Always use explicit block formatting. Do not use one-line control flow statements.

Good:
if (condition) {
    doSomething();
}

Bad:
if (condition) doSomething();

Use descriptive variable and function names. Avoid single-letter variables except for common loop counters like i or j.

Good:
const userAccountBalance = getBalance();

Bad:
const x = getBalance();

Functions should have a single responsibility, ideally under ~30 lines, and take no more than 4 parameters. Prefer pure functions where possible.

Comments should explain WHY, not WHAT. Avoid redundant or obvious comments.

Import order must always be: standard library first, external dependencies second, internal modules last. Remove unused imports.

Always handle errors explicitly. Never silently ignore failures.

try {
    const data = await fetchData();
} catch (error) {
    logger.error("Failed to fetch data", error);
}

Whitespace rules: one space after keywords and commas. No trailing whitespace. Use blank lines only to separate logical sections of code.

Each file should have one responsibility. Prefer smaller files over large multi-purpose files. Avoid mixing unrelated logic.

Avoid ambiguity in all forms: no implicit behavior, no clever tricks, no compressed logic that sacrifices readability.

Maintain consistent patterns across similar code. Do not mix styles within the same codebase or file.

When modifying code, make minimal necessary changes only. Do not reformat unrelated code.

Prefer explicit logic over implicit shortcuts. Prefer clarity over brevity.

This style is optimized for both human readability and AI model predictability. Consistency is the most important rule.