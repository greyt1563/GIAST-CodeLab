PROJECT BRIEF
User:      students revising geography
Problem:   quickly compare countries by capital and population
Features:  search by name, filter by region, sort by name/population, dark mode (remembered)
API:       CodeLab mock API (practice data): GET /countries?name=&region=
Data flow: form → api.js (fetch) → main.js (state: last results, sort) → ui.js (render cards)

TEST CHECKLIST
1. "ken" → Kenya only                        ✔
2. Empty search → all 12 countries            ✔
3. Region Africa → 3 countries                ✔
4. "zzz" → helpful "No countries match"       ✔
5. Very long text → trimmed to 40 characters  ✔
6. Sort by population → India first           ✔
7. Dark mode survives ▶ Run (localStorage)    ✔
8. Server off (codelab.mockServer.down = true) → friendly error  ✔
9. Phone width 375 → cards stack in one column ✔
10. Keyboard only: Tab to every control, Enter searches ✔

BUG I FIXED: sorting changed the original results array, so switching back to
"name" did not restore the order. Fixed by sorting a copy ([...last]).
