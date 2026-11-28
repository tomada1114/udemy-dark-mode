# Store listing

> **Not submitted.** The extension is loaded unpacked and no store release is planned.
> The answers below describe it as it is, so a first submission can copy them.
> `releasing-to-stores` owns how this file is used; `changing-permissions` owns the
> justification table.

The Chrome Web Store dashboard and Microsoft Edge Partner Center ask for most of the
same answers. Fill this file first, then copy from it, so the two listings and the
manifest never disagree.

## Identity

| Field                       | Value                                            | Where it lives                                                  |
| --------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Name                        | Udemy Dark Mode                                  | `extName` in `src/locales/*.json`; ships in the manifest        |
| Summary (at most 132 chars) | Gives the Udemy lecture page a dark theme.       | `extDescription` in `src/locales/*.json`; ships in the manifest |
| Category                    | _one store category, chosen at first submission_ | Chrome: Store listing tab. Edge: Properties page                |
| Language(s)                 | English, Japanese (one per catalog)              | Store listing, per language                                     |
| Homepage / support URL      | _optional_                                       | Store listing (Chrome), Properties (Edge)                       |

Name and summary are manifest metadata: the dashboards show them read-only, and changing
them means a new version. Edge documents its short description as the manifest
`description`; Chrome's summary shares that field's 132-character limit, so write it
there.

## Description

At least 250 characters (Edge requires 250 to 10,000), one copy per listed language. No
superlatives, no keyword lists, no comparison with another extension. The English copy:

> Udemy Dark Mode shows Udemy's course player — the lecture page you study on — in a
> dark color theme. The sidebar, the tabs and the course overview are recolored to dark
> surfaces with light text, so long study sessions are easier on the eyes. Open a
> lecture and the page is dark; there is nothing to click or configure. Only colors
> change: Udemy's layout, content and behavior stay as they are, and no other page or
> site is touched.

_The Japanese copy is written at first submission._

## Single purpose

The same sentence as AGENTS.md's Product section "The single purpose"; every entry below
serves it:

Show Udemy's lecture page in a dark color theme.

## Permission justifications

One row per entry in the built manifest's consent surface, matching `EXPECTED_CONSENT`
in `tests/manifest.test.ts`. A row is added or removed in the same change as the
permission.

| Manifest entry                                                  | Field it comes from         | Justification (as submitted)                                                                                                                |
| --------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `https://www.udemy.com/course/*/learn/*` (content-script match) | `content_scripts[].matches` | Adds a stylesheet that shows Udemy's lecture page in dark colors. The script reads nothing from the page, stores nothing and sends nothing. |

The manifest requests no `permissions` and no `host_permissions`. The Udemy access is a
content-script match, not a `host_permissions` entry. Whether the Chrome dashboard shows
it in its own justification box or under the host permission box depends on the
dashboard; answer wherever it asks.

## Remote code

_No, I am not using remote code._ Manifest V3 forbids it and the extension-page CSP in
the manifest is the default one.

## Data usage disclosures

The stores count data that never leaves the device as handled data, so answer even when
nothing is sent anywhere.

| Question                                                        | Sample answer                                                     |
| --------------------------------------------------------------- | ----------------------------------------------------------------- |
| Which user data types does the extension handle?                | None. It stores nothing, reads no page content and sends nothing. |
| Is any data sold or transferred to a third party?               | No.                                                               |
| Is any data used for a purpose unrelated to the single purpose? | No.                                                               |
| Is any data used to determine creditworthiness or for lending?  | No.                                                               |

The last three rows paraphrase the certifications both dashboards ask the developer to
tick; read their exact wording there before certifying.

The owner certifies these answers; an inaccurate disclosure is a rejection reason. Keep
them consistent with `docs/privacy-policy.md`.

## Privacy policy

- URL: _none yet; the public address where `docs/privacy-policy.md` is hosted, once it
  is_
- The Chrome Web Store requires one whenever the extension handles user data, and counts
  data stored only on the device as handled
  (https://developer.chrome.com/docs/webstore/program-policies/user-data-faq, checked
  2026-10-23). Edge requires one when the extension accesses, transmits or collects
  personal information.

## Assets

Keep dashboard upload artwork in [`store-assets/`](../store-assets/README.md), separate
from `public/icon/`, which holds the icons installed with the extension. WXT does not
copy `store-assets/` into either browser build or zip. Never put screenshots or promo
tiles under `public/`: every file there ships to users.

Chrome Web Store (https://developer.chrome.com/docs/webstore/images, checked
2026-10-23):

- [ ] Store icon, 128x128 PNG: 96x96 artwork with 16 px transparent padding per side
      (`public/icon/128.png` is the manifest icon; the store icon is uploaded
      separately)
- [ ] At least one screenshot, 1280x800 or 640x400, full bleed, square corners (up to 5)
- [ ] Small promo tile, 440x280 (optional; listings without one are shown after those
      with one)
- [ ] Marquee promo tile, 1400x560 (optional)

Microsoft Edge Add-ons
(https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/publish-extension,
checked 2026-10-23):

- [ ] Extension logo, 1:1, 300x300 recommended, at least 128x128, per language
- [ ] Screenshots, 640x480 or 1280x800, up to 6 (optional)
- [ ] Small promotional tile, 440x280 (optional)
- [ ] Large promotional tile, 1400x560 PNG (optional)
- [ ] Description of at least 250 characters, per language
- [ ] Notes for certification: how to see the extension work (open a lecture of any
      course the reviewer is enrolled in, free courses included; the page is dark)
