# The Finale - source

`build.py` turns `content/` (markdown parts, source tables and JSON data) into the static site at the repo root.

    FINALE_REPORT=src/content FINALE_OUT=. STRICT=1 python3 src/build.py
    FINALE_OUT=. python3 src/og.py <source count>

Footnotes are `[^key]` in the parts; keys map to URLs in `content/frag/*-sources.tsv`.
