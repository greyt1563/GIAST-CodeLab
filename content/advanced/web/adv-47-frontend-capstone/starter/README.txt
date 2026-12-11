PROJECT BRIEF (fill this in first)
User:      who is it for?
Problem:   what do they want to find out?
Features:  search, filter by region, details, favourites, dark mode …
API:       CodeLab mock API (practice data): GET /countries?name=&region=  and  GET /countries/:code
Data flow: form → api.js (fetch) → main.js (state) → ui.js (render)

TEST CHECKLIST (10 scenarios)
1. Search "ken" shows Kenya
2. Empty search shows all countries
3. ...
