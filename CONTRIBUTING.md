# Contributing

Thank you for improving Scripture.

## Development

1. Install Node.js 20 or newer and run `npm install`.
2. Create a focused branch for the change.
3. Keep command IDs, persisted settings, Markdown formats, and public API methods backward compatible.
4. Add or update tests for parsing, formatting, or migration behavior.
5. Run `npm run check` before opening a pull request.

For interactive behavior, also test the affected workflow in an Obsidian development vault on every platform available to you. Include reproduction and verification steps in the pull request.

## Reports and proposals

Bug reports should include the Obsidian version, plugin version, platform, reproduction steps, expected behavior, and relevant console errors. Discuss breaking changes or new external dependencies before implementing them.

By contributing, you agree that your contribution is licensed under the repository's MIT License.

## Release checks

The release tag must match the version in `manifest.json`, `package.json` and both lockfile entries without a leading `v`. The matching key in `versions.json` records the minimum Obsidian version. To verify a production build locally, run the following commands with the intended tag in place of `0.12.0`.

```sh
npm run check
node .github/scripts/verify-release.mjs 0.12.0
```

The shared publisher in `.github/workflows/release.yaml` runs on a tag push. Its manual entry accepts an existing tag. It checks out the tag, verifies the production build and version, attests the three assets and publishes them together. Verify the release and its assets before deployment.

The separate **release-manual** entry prepares a new version. It defaults to a patch bump and accepts an explicit version, prerelease flag and release notes. It validates before pushing the version commit and tag together to the selected branch, then calls the same publisher. If publishing fails after that push, retry the existing tag through the publisher. Running the version bump again can create another patch version.
