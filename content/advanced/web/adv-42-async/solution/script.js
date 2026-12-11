// Order: A, D, C, B. Synchronous code first, then promise callbacks, then timers.
console.log('A: start');
setTimeout(() => console.log('B: timer finished (0 ms!)'), 0);
Promise.resolve().then(() => console.log('C: promise resolved'));
console.log('D: end');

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

async function load() {
  button.disabled = true;
  area.replaceChildren();
  const spinner = document.createElement('span');
  spinner.className = 'spinner';
  area.append(spinner, 'Loading…');
  try {
    const data = await fakeFetch(1500, document.querySelector('#fail').checked);
    area.textContent = 'Got: ' + data.items.join(', ');
  } catch (err) {
    area.replaceChildren();
    const p = document.createElement('p');
    p.className = 'error';
    p.textContent = 'Error: ' + err.message;
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Retry';
    retry.addEventListener('click', load);
    area.append(p, retry);
  } finally {
    button.disabled = false;
  }
}
button.addEventListener('click', load);

// Countdown
const countdown = document.createElement('p');
document.querySelector('main').append(countdown);
let seconds = 10;
countdown.textContent = `Countdown: ${seconds}`;
const timer = setInterval(() => {
  seconds--;
  countdown.textContent = seconds > 0 ? `Countdown: ${seconds}` : 'Countdown: lift off! 🚀';
  if (seconds <= 0) clearInterval(timer);
}, 1000);
