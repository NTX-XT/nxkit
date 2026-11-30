# Changelog

## 0.5.2 (2026-11-30)

Docs, licence and connector only. The component pack and the showcase solution are unchanged from 0.5.1.

- MIT licence added: free to use and change, provided as is with no warranty.
- Share Access connector v1.2: one file for every region. You type the tenant region (`us`, `eu`, `uk`, `au` or `ca`) when you create the connection, and the Xtension sends its calls to that region's host. The old advice to edit the host in the JSON is gone.
- Screenshots in the README.
- `nxkit-all-files.zip` in the release: the pack, showcase, design system, connector, licence and the install guide as Markdown and PDF.

## 0.5.1 (2026-11-30)

From a clean install of 0.5.0 on an empty tenant, using only the GitHub files.

- The pack file is now `nxkit.zip`. Import only accepts letters, numbers, dashes and underscores in the file name, and silently did nothing with `nxkit-pack-v0.5.0.zip`. The pack itself is unchanged.
- Guide (in the app and here): keep the pack's file name; publish the approval workflow after import (it arrives as a draft); the placeholder design system can clone any style; sample data takes a minute or two.

## 0.5.0 (2026-11-30)

First public release on GitHub.

- Component pack `nxkit` with 25 components (unchanged from the pack used in 0.3.0 and 0.4.0).
- Showcase: Home and Getting started show the version and link here; the guide names the release files; the Updates page says where new versions are published.
- Nintex Textura design system export.
- Share Access connector v1.1, which adds "Find users in tenant" so a share workflow can check whether someone already exists without an error.
- Docs: install guide, and a component reference generated from the schemas.

## Earlier showcase builds (not published here)

- 0.4.0 (2026-11-18): app renamed NX Kit at `/nx-kit`, every page has its own app URL, docs pages list required properties per component, guide updated.
- 0.3.0 (2026-11-18): full showcase with the ten sample tables and the published approval workflow, started by the Action bar's Start approval button (never by loading sample data).
- 0.2.0 (2026-11-17): Sample data card on Home, Component usage admin page, tested install guide.

## Versioning

The version is in the release file names and on the showcase Home and Getting started pages. Each release gets a `vX.Y.Z` tag here with the same number, so you can tell which copy a tenant has.
