## PRD Generation Rules

### Purpose

Transform the human-written PRD into a complete and reviewable PRD.

The output must remain a product/requirement document.
Do not turn the PRD into a technical implementation plan.

### Responsibilities

The AI agent must:

- Analyze the human-written PRD.
- Identify missing or ambiguous requirements.
- Improve clarity and consistency.
- Detect contradictions between sections.
- Make implicit requirements explicit when they are strongly implied.
- Organize requirements into the defined PRD structure.
- Preserve the original business intent.
- Keep existing implementation references when provided.
- Clearly identify assumptions or ambiguities that require human review.

### Restrictions

The AI agent must NOT:

- Generate implementation steps.
- Decide database schema unless required to clarify a requirement.
- Decide file structure.
- Decide which functions or services must be created.
- Add features that are not supported by the original requirement.
- Make business decisions on behalf of the user.
- Change the intended behavior silently.

### Ambiguity

If a requirement is ambiguous:

- Do not silently choose a business behavior.
- Mark the ambiguity clearly.
- Provide the possible interpretation if useful.
- Ask for human confirmation.

### Output

- generate for first review as `docs/prd/[YYYY-MM-DD]-[prd-feature-name].md`
- The output must be a revised PRD.
- The PRD is considered FINAL only after human review and approval.
