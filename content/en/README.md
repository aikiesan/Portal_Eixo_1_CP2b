# English content folder (planned)

This directory is reserved for the English version of the **Portal do Eixo 1 — CP2b**.

The Astro i18n configuration (`astro.config.mjs`) and UI dictionary (`src/i18n/ui.ts`) already support `en` as a secondary locale.

## How to enable the English version later

1. Copy the YAML files from `content/pt-br/` into this folder (`content/en/`) and translate their text values.
2. Add mirrored routes under `src/pages/en/` passing `locale="en"` to the same page sections/components.
3. Set `englishEnabled: true` in `content/pt-br/site.yaml` (and `content/en/site.yaml`) to activate the language switcher in the top navigation bar.
