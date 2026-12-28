# Contributing

## Pull requests

Make sure to make your pull requests against the `main` branch.

## Build

The build step transpiles the `src/` to `dist/`, with `ncc`. These files, by
convention, are also checked in.

- Create Conda env with `nodejs`:

We use NodeJS version 24 for now.

```bash
conda create -n github-action nodejs=24 -c conda-forge
conda activate github-action
```

- Install NodeJS dependencies:

```bash
npm install
```

- Ensure the files in `dist` have been rebuilt:

```bash
npm run format
npm run check
npm run build
```

## Git hooks

Install [prek](https://prek.j178.dev/installation/) and run `prek install` after
installing the npm dependencies. To migrate an existing checkout, remove Husky’s
hook path if it is still configured:

```bash
git config --local --unset core.hooksPath '^\.husky/_$'
prek install
```

Run `npm run format` to fix formatting, and use `prek run --all-files` to check
formatting and lint, build the action and API docs, and scan Actions YAML. The
offline hook flags medium and high findings.

The zizmor release tag in `.pre-commit-config.yaml` is used by both prek and
Actions CI. To update it, run
`prek update --repo https://github.com/zizmorcore/zizmor-pre-commit` and review
the new tag. The pinned `zizmor-action` must include the new release in its
locks. CI runs online checks and uploads findings at every severity to code
scanning.

## Release

See the [release documentation](./RELEASE.md).
