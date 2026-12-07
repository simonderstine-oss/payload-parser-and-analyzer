# Payload Parameter Inspector

A lightweight Chrome extension for integration engineers. Paste a conversion payload and it tells you what is missing, what is unexpected, and whether the values look right.

- Chrome Web Store (unlisted, team link): https://chromewebstore.google.com/detail/nmbfediggkepnlbmclejdmimmkfhailf

## What it does

### Payload types

The tool handles two kinds of payloads:

- **API** payloads use PascalCase names, such as `CampaignId=49232&ActionTrackerId=70053`.
- **JS** payloads come from the client-side tag and use short lowercase names, such as `oid`, `amt`, and `sku`. The tool maps these to their client variable names.

Each payload is also a **Sale** or a **Lead**. Sales include item and revenue fields.

The tool guesses the type from the parameter names and shows the guess under the text box. Use the toggles under the box to change the type. A manual choice applies to the current payload; pasting a new payload runs detection again.

### Parsing and checking

- Splits `&`-delimited query strings, JSON objects, and one-per-line lists.
- Decodes URL-encoded values. A `+` inside a trailing timezone, such as `+05:00`, is kept.
- Shows a readable list with one `key = value` pair per line.
- Flags **missing required** parameters and **missing recommended** parameters.
- Understands indexed fields. `ItemSku{i}` matches `ItemSku1`, `ItemSku2`, and so on.
- Supports "any one of" requirements written with `OR`, such as `ActionTrackerId OR EventTypeId OR EventTypeCode OR EventCode`. The requirement passes if any one of those keys is present.
- Always flags **ClickId** when it is missing, with the note "Unique identifier generated of a referring click".
- Flags **unexpected** parameters, meaning names that are not in your saved lists or the parameter reference.
- Checks values against the VPH Matrix data types: dates (ISO-8601 or `NOW`), decimals, integers, booleans, currency codes, IP addresses, emails and SHA1 hashes, and string lengths.

### Buttons

- **Paste and parse**: If the text box is empty, reads the clipboard and parses it. If the box already has text, parses that text as it is. Clear the box first to paste from the clipboard.
- **Copy parsed**: Copies the readable version of the payload.
- **Clear**: Empties the box and the results.
- **Ctrl/Cmd + Enter** in the text box: parses the current text.
- **Gear icon**: Opens the settings page.

### Settings page

- **Required and Recommended lists** for each integration mode (API Sale, API Lead, JS Sale, JS Lead). Enter one parameter per line, or separate them with commas. Use `OR` on a line for "any one of" requirements. Click **Save Rules** to apply, or **Reset Defaults** to restore the built-in lists for that mode.
- **Parameter reference**: every parameter the tool knows, with its API name, JS name, JS alias, type, and description. Filter by name, type, or description. Use **+ Add parameter** to add one, or **Restore sheet defaults** to bring back the VPH Matrix list.

Labels in the reference come from the VPH Matrix sheet.

## Privacy and performance

- The extension has no background process and makes no network requests.
- It reads the clipboard only when you click **Paste and parse** with an empty box.
- Payloads are processed in the popup and are not stored or sent anywhere.
- Saved rules and parameter edits are stored in Chrome extension storage on your device. They are not shared with other people.
- Permissions: `storage` (saved rules) and `clipboardRead` (Paste and parse).

## Install locally in Chrome (developer copy)

1. Open `chrome://extensions`
2. Turn on **Developer mode**
3. Click **Load unpacked**
4. Select this folder

To pick up code changes, click the reload icon on the extension in `chrome://extensions`.

## Distribution

The Chrome Web Store listing is **unlisted**. It does not appear in store search and can only be reached through the link above. It is a team-built tool and is not an officially approved or supported company tool.

Each user installs the extension into their own browser. Store updates install automatically once Google approves them. GitHub hosts the source code only; the running extension lives in each user's browser.

Store support files:

- manifest icons in `assets/icons/`
- privacy policy in `PRIVACY.md`
- store submission checklist in `CHROME_WEB_STORE.md`

To build a store upload, zip `manifest.json`, `popup.html`, `popup.js`, `options.html`, `options.js`, `styles.css`, `lib/`, and `assets/`.

## Version history

- **1.1.1**: ClickId flag text now reads "Unique identifier generated of a referring click".
- **1.1.0**: "Any one of" requirements (`OR`) in the Required list. Optional parameters merged into Recommended. Reference table combines API and JS names with the VPH Matrix labels. Type auto-detection. Paste and parse keeps existing text. Clear button styling.
- **1.0.x**: First versions. Parsing, required and recommended checks, value checks, and saved parameter lists.

## Good next enhancements

- Export the results as CSV or JSON
- Highlight parameters with blank values separately from truly missing parameters
- Support multiple payload templates by integration or client
- Add a side-by-side template comparison view
- Add a "copy missing params" button for faster QA handoff
