# Translations

English lives in `js/modules/*.js`. Vietnamese is an overlay in `js/i18n/vi/*.js`, generated from the text files in `src/`.

- `src/index_vi.txt`: module and lesson titles, summaries and learning goals.
- `src/vi/mXX.txt`: lesson steps, notes, lab labels and quizzes, in the same `::field` format as `src/en/mXX.txt`.
- Lab result text that depends on numbers is written inline in the module code with `tx(english, vietnamese)`.
- UI strings, step tags and metric status words are in `js/i18n.js`.

After editing English lesson text:

```bash
node tools/i18n/dump.mjs m05 > tools/i18n/src/en/m05.txt   # refresh the English reference
python3 tools/i18n/check.py m05                            # lists Vietnamese fields that are missing
python3 tools/i18n/gen.py m05                              # rebuild js/i18n/vi/m05.js
```
Anything missing in Vietnamese falls back to English.
