// main.js: form -> POST /predict -> result card.
const API = 'https://api.example.com';
const $ = (id) => document.querySelector(`#${id}`);

$('server-off').addEventListener('change', (e) => {
  codelab.mockServer.down = e.target.checked; // simulate the server being unavailable
});

$('predict-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = {
    study_hours: $('study_hours').value,
    attendance: $('attendance').value,
    practice: $('practice').value,
  };
  // TODO 1: show "Predicting…" in #status and disable the button while waiting.
  // TODO 2: send the input with fetch(`${API}/predict`, { method: 'POST', headers: …, body: JSON.stringify(input) }).
  // TODO 3: if the response is not ok, show the server's error message in #error.
  //         If fetch itself fails (server off), show "The prediction service is not available. Try again later."
  // TODO 4: show the result card: "Likely to pass" / "Likely not to pass", the confidence in plain words,
  //         and a reminder that the model can be wrong. Use textContent, never innerHTML, for anything you display.
  console.log('input', input);
});
