// Week 42: asynchronous JavaScript.
// 1. Predict the ORDER of these four lines before you run.
console.log('A: start');
setTimeout(() => console.log('B: timer finished (0 ms!)'), 0);
Promise.resolve().then(() => console.log('C: promise resolved'));
console.log('D: end');

// 2. A pretend slow request: a promise that settles after `ms` milliseconds.
function fakeFetch(ms, shouldFail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error('Server did not answer'));
      else resolve({ items: ['Apples', 'Bread', 'Cheese'] });
    }, ms);
  });
}

const area = document.querySelector('#area');
const button = document.querySelector('#load');

// With .then/.catch:
button.addEventListener('click', () => {
  area.textContent = 'Loading…';
  fakeFetch(1500, document.querySelector('#fail').checked)
    .then((data) => {
      area.textContent = 'Got: ' + data.items.join(', ');
    })
    .catch((err) => {
      area.textContent = 'Error: ' + err.message;
    });
});

// YOUR TURN
// 3. Rewrite the click handler with async/await and try/catch.
// 4. Show a spinner (<span class="spinner"></span>) while loading and disable the
//    button, then re-enable it in a finally block.
// 5. On error, show a "Retry" button that runs the request again.
// 6. Assignment: a 10-second countdown with setInterval (and clearInterval at 0).
