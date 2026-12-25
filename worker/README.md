# Legacy Tools Worker

Use the [private BPP decision workflow](https://github.com/BuildwithBPP/bpp-workspace/blob/main/_claude/skills/bpp-monday-save-decisions/SKILL.md) for approved decisions and the private Meeting Sync workflow for recap drafts. The public Tools page can prepare notes on the device for transfer to that workspace.

| Path | Behavior |
| --- | --- |
| `/health` | Reports Worker health. |
| `/save-decisions` and `/save-recap` | Return HTTP 410 before reading a body or contacting GitHub. |
| `/save-tracker` | Delivery snapshot writer for an explicitly enabled deployment. The legacy public deployment leaves this route disabled and continues serving the saved tracker view. |

Run the route checks with `node --experimental-vm-modules worker/test/routes.test.mjs`. Verify the production version's existing bindings and routes before upgrading. Keep shared credentials in managed Worker secrets.
