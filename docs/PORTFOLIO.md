# Brainstorm project portfolio

**Maintainer: [kiragodmode](https://github.com/kiragodmode)**  
**Last updated: 24 December 2026**

Brainstorm is a local-first, modular Android productivity workspace. Separating file management, audio, video, gallery and embedded browsing lets each component evolve independently, while the Core remains focused on productivity. The projects are in active development. The public repositories below are independent, reviewed snapshots; they are not a claim that every application or its entire production codebase is open source.

## Public projects

| Project | Purpose | Current public status |
| --- | --- | --- |
| [Brainstorm Core Toolkit](https://github.com/kiragodmode/Brainstorm-Core-OSS) | Dependency-free reusable calculator, recurrence calendar and circadian color engines; offline interactive demo. | 0.1.1, MIT. 22 test groups across three time zones; runnable examples. |
| [Brainstorm Android Community](https://github.com/kiragodmode/Brainstorm-Android-Community) | Restricted offline WebView preview of Home, Notes, Calendar and Alarm screens, plus selected production 6.74 UI components. | 0.1.0, MIT. Four-viewport browser tests passed; native community build/device testing pending. |
| [FileDeck](https://github.com/kiragodmode/FileDeck) | Android file manager: browsing, storage search, selection and file operations, Open with, preferred media apps, and local HTML preview. | 0.2.4 unsigned native build; full matching source and test evidence public. No redistribution license selected yet. |

## Related standalone Android applications

These development applications have been separated from Brainstorm's media and browser modules. Their descriptions and verification status are included here for context; full source and downloadable binaries are not published in this repository.

| App | Purpose and implemented capabilities | Development status |
| --- | --- | --- |
| **MDeck** | Local music library, artist/album/folder filtering, playlists, queue, mini-player, playback notifications and system media controls. | 0.1.2-test.1: separate signed Android test package, after seven staged source audits; handset-reported local WebView origin mismatch corrected in a same-key update. Local route checks passed; handset retest pending. Six browser regression suites, five Java policy suites, SDK compilation, packaged asset integrity and v2/v3 signature verification passed. Original 0.1.1 unchanged; actual handset playback and lock-screen verification pending. |
| **VDeck** | Local video library, folders, thumbnails, search, favourites, playback history, gesture controls, local sidecar subtitles, picture-in-picture, background video audio and Android Open with eligibility. | 0.1.4 signed development baseline unchanged; seven source audit stages replayed and final regression passed (8 Java policy suites, 7 browser suites, 5 viewport/accessibility profiles, 6 source contracts, Android SDK typecheck). Separate signed 0.1.5-test APK now built, with v2/v3 signatures and packaged asset integrity verified. Original package unchanged; handset validation pending. |
| **GDeck** | Local gallery, pinned folders and favourites, progressive thumbnail scanning and search, multi-page selection, consent-driven sharing/moving/deleting, pinch/pan/rotation, non-destructive crop and accessible controls. | 0.1.2-test: separate signed Android test package after six staged source audits. Integrated regression passed: 149,263 pure Java/JavaScript assertions, eight synthetic browser profile invocations and five viewport layout cases, Android SDK compilation, 18 packaged assets and v2/v3 signature verification. Original 0.1.1 unchanged. Local WebView origin contract verified; handset launch, gallery permissions, actual file operations, TalkBack and default viewer behavior pending. |
| **XDeck** | Compact native tabbed web workspace: adjustable split panes, URL and clipboard navigation, tab switcher, X sound preference, optional memory saver, accessibility controls and owner-authorized Brainstorm Notes/Calendar capture. Explicit Ask ChatGPT prompt handoff uses only page title and URL, without comment scraping. | 1.0.9-test: separate signed Android test package after six source audit stages. 709,609 combined pure Java policy assertions and synthetic JavaScript checks passed; exact replay, Android SDK 35 compile, packaged asset integrity, 10 native class namespace checks and v2/v3 signatures verified. Original 1.0.8 unchanged. Real handset startup, X playback, split gestures, login/capture and TalkBack testing pending. |

## Engineering approach

- Offline-first components where practical; optional integrations require explicit authorization. Local media is handled by platform services rather than a bundled online streaming service.
- Separate app identities and signing certificates for isolated test installations; a test APK is not an in-place production update.
- Validate exact source checkpoints, replay reversible patches, test narrow and landscape layouts, run synthetic regression cases, compile locally and verify packaged assets/signatures. Avoid claiming real-device results from browser simulations.
- Preserve accessibility: readable controls, visible keyboard focus, reduced-motion support, sensible status announcements, and generous touch targets.
- Release code only after review of license, credentials, personal information and signing material. Private account data and deployment credentials never belong in a public source repository.

## Next work

- Test the separate VDeck, MDeck, GDeck and XDeck candidate packages on a physical handset; verify native playback, startup, gallery permissions, default app behavior, browser capture, split gestures and accessibility.
- **FileDeck 0.3.0 candidate (not a public release):** optional personal Google Drive authorization, folder browsing/search, batch resumable transfers, encrypted recovery queue, destination picker and preferred media routing are staged. ZIP/RAR browsing and safe extraction plus ZIP creation were subsequently integrated. 169,889 synthetic policy and dummy-file checks, eight local UI regression profiles, 69 archive regression assertions, four native ABI security/alignment gates, actual Android/Google SDK compilation and release lint passed. A separate unsigned preview APK was built locally on Windows; physical-device signing, login, transfers and archive runtime tests remain pending. Public 0.2.4 source remains unchanged. Google Docs export and guaranteed background service transfers are not implemented.
- Improve FileDeck live search display and safe handling of HTML previews; verify real-device file operations and explicit Open with fallback.
- Extend public documentation and reproducible tests for reviewed components before expanding public source scope.

## Contribution and licensing

For contributions, see each public repository's own README, license and contribution guidelines. MIT applies only to reviewed MIT-licensed code in the two Brainstorm public repositories; FileDeck and private application sources are not implicitly MIT-licensed. The project is newly public, and no download totals, active user counts, production adoption or external program approval are claimed.
