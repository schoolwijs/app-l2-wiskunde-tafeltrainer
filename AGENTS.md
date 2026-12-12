# AGENTS.md

Instructions for AI coding agents (Claude, etc.) that work in `schoolwijs/app-tafeltrainer`.

## A worked-out app

This repository is a worked-out app. It is a complete Schoolwijs app: one learning goal, tests, a README, a cover, and a release with every push. Makers read it to see how a finished app looks. The org profile of [`schoolwijs/.github`](https://github.com/schoolwijs/.github/blob/main/profile/README.md) says where to start.

The app does not use the motor of [`schoolwijs/template-app`](https://github.com/schoolwijs/template-app). It has its own code, with no build step and no dependencies. A new app starts from the template.

When you change the app:

- Keep it an example of good work: clear Dutch texts, a good layout on each screen size, and tests for each change of behavior.
- Keep the README true. It names each part of the SDK that the app uses, and each type of error. Change it in the same commit as the code.
- Keep the manifest (`schoolwijs.json`) true: the `skills` with their goal codes, the `errorTypes` and the `settings`.
- Do not add a build step or a dependency. The app opens with `python3 -m http.server`, and `node --test` runs the tests.

## Checks

- Run the tests: `node --test`.
- Check the bundle with `check.mjs` of Schoolwijs, as [`llms.txt`](https://www.schoolwijs.be/llms.txt) says. Do not put `check.mjs` in the repository.
- Each push to `main` makes a release with `tafeltrainer.zip`, with the shared workflow in `.github/workflows/schoolwijs.yml`. Schoolwijs trusts this repository, so a new version goes live at once.

## Language

- Code is English: identifiers, comments, test names, commit messages and branch names. A comment or test name that names a Dutch term puts the Dutch word between brackets after the English name.
- What users see is Dutch, in *klare taal* (B1 level): the texts of the app, the README and the feedback.

## Commits

Follow `AGENTS.md` of [`schoolwijs/platform`](https://github.com/schoolwijs/platform): one change per commit, with a message in Arlo's Git notation (`<risk> <intention> <description>`), in English. Work on a branch and open a pull request.
