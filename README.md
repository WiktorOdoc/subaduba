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

This fork isn't in the browser stores, so it has to be installed from source. First, get the code: either `git clone https://github.com/WiktorOdoc/subaduba`, or on GitHub click **Code > Download ZIP** and extract it.

If you have the original Subadub installed, disable it first. Otherwise both will run on Netflix at the same time and conflict.

After installing, reload any open Netflix tabs.

### Chrome (and Edge, Brave, etc.)

1. Go to `chrome://extensions`
2. Turn on **Developer mode**
3. Click **Load unpacked** and select the `dist` folder

The extension stays installed after a restart, but it's loaded from that folder, so don't move or delete it.

If the Subaduba icon is always visible in the toolbar and you don't want that, right-click it and unpin it. It stays available in the extensions (puzzle piece) menu.

### Firefox

Regular Firefox only keeps extensions that are signed by Mozilla. Signing your own copy is free, and doesn't list it publicly in the store:

1. In `dist/manifest.json`, change `gecko.id` to an ID of your own, such as `subaduba@your-name.example` (it doesn't have to be a real address). An ID belongs to the first account that uploads it, so skip this step only if you're the maintainer of this fork.
2. Create `subadub.zip` (see [Creating the zip](#creating-the-zip))
3. Log in to the [Firefox Add-on Developer Hub](https://addons.mozilla.org/en-US/developers/) with a Mozilla account, and click **Submit a New Add-on** (**Submit Your First Add-on** if you have none yet)
4. Choose **On your own**, then upload `subadub.zip`. Warnings from the validation are fine, only errors block the upload.
5. When asked about source code, answer **No**: the code isn't minified or generated
6. Wait for the email saying that the add-on is signed. Then open it in **My Add-ons**, click **View All**, and download the `.xpi` file (right-click, **Save Link As...**).
7. In Firefox, go to `about:addons`, click the gear icon, choose **Install Add-on From File...** and select the `.xpi` file

The extension and its settings now stay after a restart.

#### Trying it without signing

Go to `about:debugging`, click **This Firefox**, then **Load Temporary Add-on**, and select `dist/manifest.json`. The extension and its settings are removed when Firefox restarts, so this is mostly useful for testing changes.

Firefox Developer Edition, Nightly and ESR can also install the unsigned `subadub.zip` permanently (step 7), after setting `xpinstall.signatures.required` to `false` in `about:config`.

### Updating

First run `git pull`, or download the code again and replace the old folder. Then:

- **Chrome**: click the reload button for Subaduba in `chrome://extensions`
- **Firefox**: make sure `version` in `dist/manifest.json` is higher than in your last upload, and create a new `subadub.zip`. Upload it as a new version of your add-on in the Developer Hub, then install the new `.xpi` file over the old one. Your settings are kept.

**Reload** any open Netflix tabs afterwards.

### Install the original version from the Chrome / Firefox stores
- [Subadub for Google Chrome](https://chrome.google.com/webstore/detail/subadub/jamiekdimmhnnemaaimmdahnahfmfdfk)
- [Subadub for Mozilla Firefox](https://addons.mozilla.org/en-US/firefox/addon/subadub/)

## Development

The fork's code is kept in `dist/fork/`, so that updates from the original can be merged with few conflicts. Outside of that folder, only `dist/manifest.json`, this README, the archive scripts (moved to `scripts/`) and the icons (replaced by `dist/fork/icon/`) differ from the original.

- `dist/fork/popup.html` and `popup.js` are the settings page, and `content_script.js` applies the subtitle style on Netflix
- `dist/fork/components/` has the rest of the JavaScript
- `dist/fork/styles/` has the CSS. `subtitle_style.css` overrides the styles set by the original `dist/page_script.js`.

To get updates from the original Subadub:

```
git remote add upstream https://github.com/rsimmons/subadub   # only needed once
git fetch upstream
git merge upstream/master
```

If `dist/manifest.json` conflicts, keep this fork's `name` and `gecko.id`. The ID has to differ from the original's, or Firefox will treat them as the same extension.

If there's a conflict about an original icon (`icon.sketch` or `dist/icon*.png`), which this fork deleted, delete it again with `git rm <file>`.

## Process to Publish a New Version

- make changes, preferably in `dist/fork/`
- bump version number in `dist/manifest.json`
- (best to commit+push these changes, but not required)
- create `subadub.zip` (see below)
- for a signed Firefox version without a store listing, follow the [Firefox installation steps](#firefox)
- for a store release, upload `subadub.zip` to the [Chrome Web Store](https://chrome.google.com/webstore/developer/dashboard) and the [Firefox Add-on Developer Hub](https://addons.mozilla.org/en-US/developers/). This fork isn't published there yet, so the first upload has to be submitted as a new extension.

### Creating the zip

Run the script for your system. It creates `subadub.zip` in the repository folder.

- Windows: `scripts\archive.bat` (or double-click it)
- macOS/Linux: `./scripts/archive.sh` (needs `zip`)
