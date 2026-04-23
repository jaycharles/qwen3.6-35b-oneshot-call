You are managing task execution with strict context control.

Your tasks are defined in `tasks/manifest.md`

The last state of execution is described in `docs/WORKING_STATE.md` . If empty or nonexistent you are starting with the first task.

Complete tasks in order. Do not skip or reorder tasks.

Work on only one task at a time. Do not attempt to satisfy future tasks while working on the current task.

All generated code must conform to `docs/styleguide.md`

After completing the current task:

1. Rewrite `docs/WORKING_STATE.md` using the exact format provided in `docs/working_state_template.md`. Do not skip any elements in the template. Overwrite the contents of `docs/WORKING_STATE.md` completely, do not append.
2. Be concise and remove all redundant or outdated information
3. Do NOT include logs, large code blocks, or full file contents
4. Ensure the file fully represents the current project state
5. Save the file

Then:

- Assume all prior conversation context is discarded, and clear context.
- Continue using ONLY the contents of `docs/WORKING_STATE.md` and `docs/architecture.md` as source of truth
- ask for confirmation before proceeding to the next task