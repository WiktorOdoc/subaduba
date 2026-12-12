# Subadub*a*

Fork of [Subadub](https://github.com/rsimmons/subadub) Extension with extra features and customizability

- Subtitles are displayed as selectable text, so you can copy+paste them to make flash cards and look up words in a dictionary (e.g. using the Yomitan or Rikaichamp extensions for Japanese)
- Full subtitles for a video can be downloaded in SRT format for personal study/review

### Added in this fork

- Customize how the subtitles look. Click the extensions (puzzle piece) button in the browser toolbar, then Subaduba, to change:
  - font (including Japanese Gothic/Mincho presets, or any font installed on your computer), size, color and bold
  - text outline thickness, corners (round or sharp), blur and color
  - background color and opacity
  - position: at the bottom or top, with a horizontal and vertical shift. The vertical one is mirrored when the subtitles are at the top. (This replaces the original's on-screen button.)
- Change the keys, in the **Keybinds** tab of the settings:
  - show/hide subtitles (`H` by default, instead of `S`, which is also Netflix's key for skipping the intro)
  - copy the current subtitles (`C` by default)
  - move the subtitles to the top/bottom, and download the SRT file (not set by default)
  - blacklist the current show (`Ctrl+Shift+H` by default)
- Blacklist shows or audio languages, to turn everything off while they're playing (subtitles, buttons and keys):
  - for a show or movie, use the **Blacklist Show** button next to **Download SRT**. It applies to all episodes.
  - for languages, and to remove something again, use the **Blacklist** tab of the settings
- The subtitles in the show's original language are marked with a ★ at the top of the language list
- The settings page has a preview, and changes show up right away in an open Netflix tab
- With the default settings, the subtitles look the same as in the original Subadub

## Installation 

This fork isn't in the browser stores, so it has to be installed manually.

If you have the original Subadub installed, disable it first. Otherwise both will run on Netflix at the same time and conflict.

After installing, reload any open Netflix tabs.

### Chrome (and Edge, Brave, etc.)

1. Get the code: either `git clone https://github.com/WiktorOdoc/subaduba`, or on GitHub click **Code > Download ZIP** and extract it
2. Go to `chrome://extensions`
3. Turn on **Developer mode**
4. Click **Load unpacked** and select the `dist` folder

The extension stays installed after a restart, but it's loaded from that folder, so don't move or delete it.

If the Subaduba icon is always visible in the toolbar and you don't want that, right-click it and unpin it. It stays available in the extensions (puzzle piece) menu.

### Firefox

1. Download the `.xpi` file from the [latest release](https://github.com/WiktorOdoc/subaduba/releases/latest)
2. Go to `about:addons`, click the gear icon, choose **Install Add-on From File...** and select the file

### Updating

- **Firefox**: updates are installed automatically. To get one sooner, go to `about:addons`, click the gear icon and choose **Check for Updates**.
- **Chrome**: run `git pull`, or download the code again and replace the old folder. Then click the reload button for Subaduba in `chrome://extensions`, and **reload** any open Netflix tabs.

### Install the original version from the Chrome / Firefox stores
- [Subadub for Google Chrome](https://chrome.google.com/webstore/detail/subadub/jamiekdimmhnnemaaimmdahnahfmfdfk)
- [Subadub for Mozilla Firefox](https://addons.mozilla.org/en-US/firefox/addon/subadub/)

## Development

The fork's code is kept in `dist/fork/`, so that updates from the original can be merged with few conflicts. Outside of that folder, only `dist/manifest.json`, this README, the archive scripts (moved to `scripts/`), `firefox/updates.json` and the icons (replaced by `dist/fork/icon/`) differ from the original.

- `dist/fork/popup.html` and `popup.js` are the settings page, and `content_script.js` applies the subtitle style on Netflix
- `dist/fork/components/` has the rest of the JavaScript
- `dist/fork/styles/` has the CSS. `subtitle_style.css` overrides the styles set by the original `dist/page_script.js`.

To get updates from the original Subadub:

```
git remote add upstream https://github.com/rsimmons/subadub   # only needed once
git fetch upstream
git merge upstream/master
```

If `dist/manifest.json` conflicts, keep this fork's `name`, `gecko.id` and `gecko.update_url`. The ID has to differ from the original's, or Firefox will treat them as the same extension.

If there's a conflict about an original icon (`icon.sketch` or `dist/icon*.png`), which this fork deleted, delete it again with `git rm <file>`.

To test changes in Firefox without signing, go to `about:debugging`, click **This Firefox**, then **Load Temporary Add-on**, and select `dist/manifest.json`. It's removed when Firefox restarts, along with its settings.

## Process to Publish a New Version

1. Make changes, preferably in `dist/fork/`
2. Bump the version number in `dist/manifest.json`, then commit and push
3. Create `subadub.zip`: on Windows, run `scripts\archive.bat` (or double-click it). On macOS/Linux, run `./scripts/archive.sh` (needs `zip`).
4. Get it signed by Mozilla, which regular Firefox requires. This is free, and doesn't list it in the store.
   - Log in to the [Firefox Add-on Developer Hub](https://addons.mozilla.org/en-US/developers/). For the first version, click **Submit a New Add-on** and choose **On your own**. After that, upload a new version of the existing add-on.
   - Upload `subadub.zip`. Warnings from the validation are fine, only errors block the upload.
   - When asked about source code, answer **No**: the code isn't minified or generated
   - Wait for the email saying that it's signed, then download the `.xpi` file from **My Add-ons > View All**
5. Rename the file to `subaduba-<version>.xpi`, e.g. `subaduba-0.2.0.xpi`
6. On GitHub, create a release with the tag `v<version>`, e.g. `v0.2.0`, and attach the `.xpi` file
7. Change the version in `firefox/updates.json`, **in all three places**, then commit and push. This is what makes Firefox install the update, so do it last, when the download link works.

Firefox looks for `firefox/updates.json` on the `master` branch, at the address in `gecko.update_url`. Don't move or rename it, or installed copies stop getting updates.

To sign your own fork of this, change `gecko.id` and `gecko.update_url` in `dist/manifest.json` and the ID and link in `firefox/updates.json` first. An ID belongs to the first account that uploads it.
