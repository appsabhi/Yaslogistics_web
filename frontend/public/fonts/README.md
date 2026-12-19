# Custom Fonts

Place the self-hosted **Agoma** font files in this directory so headings render with the brand typeface:

- `Agoma-Regular.woff2` (weight 400)
- `Agoma-Medium.woff2` (weight 500)
- `Agoma-SemiBold.woff2` (weight 600)
- `Agoma-Bold.woff2` (weight 700)

The `@font-face` rules are already configured in `src/styles/global.css`. Until the font files are added here, browsers fall back cleanly to `Inter` and system sans-serif.
