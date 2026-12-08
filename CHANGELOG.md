# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.2.0] - 2026-12-08

### Features

- update the fonts to google/fonts 1179807 and subset-font 2.10 ([a792439](https://github.com/versatiles-org/versatiles-fonts/commit/a7924398e2e075eda733ef09ec4d88f4e708f0ca))

### Tests

- check the fonts in the built archives against archives.expected.json ([b935fc3](https://github.com/versatiles-org/versatiles-fonts/commit/b935fc37d96b235871f66800d814b5f274abf3f0))

### Build System

- pin versatiles_glyphs and verify its checksum in CI and releases ([afcaf56](https://github.com/versatiles-org/versatiles-fonts/commit/afcaf56564ce9e1e79f4480d78eef564db2b1ed3))
- pin the google/fonts commit that fonts/ is made from ([fd8b025](https://github.com/versatiles-org/versatiles-fonts/commit/fd8b0257aa8766b07d3da19abf72058d32cad6fd))

### Chores

- refactor upgrade scripts for better clarity and organization ([5c3e5ad](https://github.com/versatiles-org/versatiles-fonts/commit/5c3e5ad9760524b9e8ec117c8cdea786b6812ff1))

## [3.1.0] - 2026-12-08

### Documentation

- remove the link to the dependency graph ([daf8ae1](https://github.com/versatiles-org/versatiles-fonts/commit/daf8ae10cc5807c948a7c61f62526c02d813d8c7))

### Build System

- **deps:** bump versatiles-org/node-release-tool/.github/workflows/release.yml ([49ae273](https://github.com/versatiles-org/versatiles-fonts/commit/49ae273cc3f5fa2cbd90936f732d20dd33c4dbf1))

### Chores

- update subset-font and @versatiles/release-tool dependencies ([576ddf2](https://github.com/versatiles-org/versatiles-fonts/commit/576ddf22b99f6fa6d6f67a37001e955c5630f931))
- update @versatiles/release-tool and prettier dependencies ([cb9a35a](https://github.com/versatiles-org/versatiles-fonts/commit/cb9a35af76f10b0e830573657313a4c644de5f85))

## [3.0.1] - 2026-11-27

### Bug Fixes

- add --sample option to verify-links for consistent testing of hardlinked archives ([0745296](https://github.com/versatiles-org/versatiles-fonts/commit/07452961f0c104d6926491e0de667b68f5e07c9b))
- remove frontend release trigger from release workflow and update comments ([c3d4825](https://github.com/versatiles-org/versatiles-fonts/commit/c3d48255dd775dc4ecc1e214c7f268f8a8906cda))

### CI/CD

- record the versatiles_glyphs version in the release notes ([8df901e](https://github.com/versatiles-org/versatiles-fonts/commit/8df901e8e173b6a31db04b7da1e98ccf244fa5ee))
- release with vrt release and upgrade with vrt deps-upgrade ([6f45c87](https://github.com/versatiles-org/versatiles-fonts/commit/6f45c87be8f722b4218fc8df182fcfad8afda45d))

### Chores

- update package.json and package-lock.json for dependencies and devDependencies ([ee4292c](https://github.com/versatiles-org/versatiles-fonts/commit/ee4292c00662eaf73dbde743a11221cc27371076))

