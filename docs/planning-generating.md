# Planning

> Source PRD: `docs/prd-draft.md`
> PRD Status: FINAL

# Source of Truth

Implementation must follow these sources in this order:

1. `AGENTS.md`
2. This planning document
3. Referenced PRD
4. Existing project conventions
5. Existing implementation patterns

If there is a conflict:

- Project-wide rules in `AGENTS.md` take precedence.
- Do not invent new architecture when an existing project pattern exists.
- Do not add functionality that is not defined by the PRD.
- If a requirement is ambiguous, stop and ask for clarification rather
  than making a product-level assumption.

### Output

- The output of this planning document is a set of implementation tasks that are derived from the PRD. Each task should be clearly defined, actionable, and traceable back to the specific requirements in the PRD.
- save at `docs/planning` folder with the filename format `YYYY-MM-DD-[prd-feature-name]-planning.md`
