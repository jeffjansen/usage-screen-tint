# Usage Screen Tint

A Claude Code mod that colors the Claude desktop and mobile apps by how much of your 5-hour usage limit you have used. You can see at a glance how close you are to the limit.

| 5-hour usage | Screen |
| --- | --- |
| 0–49% | Plain white (light mode) |
| 50–79% | Warm amber, moving toward gold |
| 80–100% | Deep crimson, moving toward coral |

The color changes with every 1% of usage. It needs a Claude subscription, because usage is only reported on a plan. The terminal does not draw themes, so you will see the tint only in the apps.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install usage-screen-tint --marketplace jeffjansen/usage-screen-tint
```

Or from a shell:

```bash
claude plugin install usage-screen-tint --marketplace jeffjansen/usage-screen-tint
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `jeffjansen/usage-screen-tint`, then Add plugin.

Answer `y` to add the marketplace, then press Enter for the user scope. The mod then loads in every session.

## Turn it off or remove it

```bash
claude plugin disable usage-screen-tint@jeff-mods
claude plugin uninstall usage-screen-tint@jeff-mods
```

## Change the colors

Edit the `STOPS` list in `hooks/register.ts`.
