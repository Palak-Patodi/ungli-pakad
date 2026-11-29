# Ungli Pakad logo: The Open Grip

Colours: indigo `#1F2A5A`, saffron `#F28A1B`, cream `#FFF7EA`.

## Which file to use where
| Need | File |
|---|---|
| Logo on light background | `svg/logo-mark.svg` |
| Logo on dark/indigo background | `svg/logo-mark-on-dark.svg` |
| One-colour (print, stamps, themed UI) | `svg/logo-mark-currentcolor.svg` (takes the CSS `color`) or `logo-mark-black.svg` |
| Phone launcher icon (source) | `svg/app-icon.svg`, ready PNGs in `png/` |
| Browser tab icon | `web/favicon.svg` (+ `png/favicon-32.png`) |
| Android in-app and launcher | `android/res/...` |

## Android (Kotlin / XML)
1. Copy everything in `android/res/` into your app's `app/src/main/res/` (merge folders).
2. In `AndroidManifest.xml`:
   `android:icon="@mipmap/ic_launcher"` and `android:roundIcon="@mipmap/ic_launcher_round"`
3. Show the logo in a layout:
   `<ImageView android:layout_width="48dp" android:layout_height="48dp" android:src="@drawable/ic_logo_mark" android:contentDescription="Ungli Pakad"/>`
4. Compose: `Image(painterResource(R.drawable.ic_logo_mark), contentDescription = "Ungli Pakad")`

The launcher uses an adaptive icon (indigo background + mark) and includes a monochrome layer for Android 13+ themed icons.
For devices below Android 8, use the PNGs: `png/icon-48` (mdpi), `icon-72` (hdpi), `icon-96` (xhdpi), `icon-144` (xxhdpi), `icon-192` (xxxhdpi) as `ic_launcher.png` in the matching `mipmap-*` folders.

## Web / prototype
```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<img src="/svg/logo-mark.svg" alt="Ungli Pakad" width="44" height="44">
```
Inline SVG (best for no extra file requests; paste straight into any app builder prompt or HTML):
```html
<svg viewBox="0 0 400 400" width="44" height="44" role="img" aria-label="Ungli Pakad">
  <circle cx="200" cy="110" r="64" fill="none" stroke="#F28A1B" stroke-width="6" opacity=".55"/>
  <circle cx="200" cy="110" r="40" fill="#F28A1B"/>
  <path d="M110 175V240A90 90 0 0 0 290 240V175" fill="none" stroke="#1F2A5A" stroke-width="44" stroke-linecap="round"/>
</svg>
```
`web/usage.html` and `web/manifest.webmanifest` show favicon, header lockup and installable-app (PWA) setup.

## Flutter / React Native
- Flutter: add `flutter_svg`, then `SvgPicture.asset('assets/svg/logo-mark.svg', width: 44)`
- React Native: add `react-native-svg` (and `react-native-svg-transformer` to import `.svg` files directly)

## Rules to keep the logo clean
- Minimum size: 24px for the mark; below 32px use `web/favicon.svg` (the thin ring is dropped).
- Keep clear space around the mark of at least the width of the U's arm.
- Do not recolour the dot away from saffron; do not close the gap in the U (the open gap is the idea).
- Use indigo, never saffron, for any text next to the logo (saffron is too light for small text on cream).

## Re-exporting PNGs
`pip install cairosvg` then `python -c "import cairosvg;cairosvg.svg2png(url='svg/app-icon.svg',write_to='out.png',output_width=512,output_height=512)"`
(or Inkscape: `inkscape svg/app-icon.svg -o out.png -w 512`).
