# NX Kit: notes for Claude sessions

NX Kit is a component pack for Nintex Apps. [README.md](README.md) says what it
is, how the repo is laid out and how to build it. Read that first.

**This repo is public.** Do not commit tenant names or URLs, customer or partner
names, people's contact details, internal links, unreleased features or secrets.
Sample data uses a fictional company.

## Source and generated files

- Edit the component source in `src/`. These files are generated:
  `docs/COMPONENTS.md`, `src/.skuidDist/nxkit.js`, `src/.skuidDist/taskpanel.js`,
  `src/skuid_runtime.json`, `dist/nxkit.zip`, `dist/nxkit-all-files.zip` and
  `docs/nxkit-install-guide.pdf`. Change what they are made from, then run the
  matching script from the README.
- No script here makes `src/.skuidDist/nxkitBuilders.js` or
  `src/skuid_builders.json`. Edit them by hand when you add or rename a
  component, and never delete them.
- Keep the pack's file name exactly `nxkit.zip`. Import fails without an error if
  the name has dots or spaces in it.
- There are no automated tests, and no check runs on a pull request.
  `build/build-pack.cjs` only checks that the bundle parses, so say what you
  tested in a real tenant and what you did not.

## Releases

A release is the manual `Release` workflow in `.github/workflows/release.yml`,
run from `main`. It builds nothing: it tags the branch you select and publishes
the committed `dist/` files and the install guide PDF. So first rebuild and commit
the pack and the PDF, then `nxkit-all-files.zip` last, and give the version its own
section in `CHANGELOG.md`.

Run it only when the repo owner asks for that version. The `replace` option (it
deletes an existing release and its tag) and the `cleanup` mode each need their
own yes.

## Testing and scope

- There is no test suite to run. Build the pack once when your change is done, and
  do not repeat a check that passed unless the code changed after it.
- Do what was asked. List other work you notice at the end, or file an issue if
  this repo's rules say so. Do not start it.
- Check as much as you need to for a migration, auth, secrets, a network change,
  a deploy, or a bug that is hard to reproduce.
- This never removes the code review before a merge, or any stricter proof that
  this file asks for.
