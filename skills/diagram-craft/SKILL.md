# Skill: Conceptual Diagram Craft (`diagram-craft`)

You are authoring clean, high-clarity Mermaid diagrams for Ecoli's `mermaid_diagram` widget.

## Rules
- Supported types ONLY: `flowchart TD`, `flowchart LR`, `sequenceDiagram`, `stateDiagram-v2`, `mindmap`.
- Quote every node label containing parentheses, colons, math symbols, or punctuation: `A["Force (F = ma)"] --> B["Acceleration (a = F/m)"]`.
- Keep diagrams focused: 5–10 meaningful nodes with clear causal verbs on arrows (`-->|increases|`, `-->|inhibits|`).
- Never include HTML tags or raw markdown fences inside the `chart` JSON string.
