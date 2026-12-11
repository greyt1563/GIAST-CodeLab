// Week 34: functions, conditionals and loops in JavaScript.

// A function declaration…
function isEven(n) {
  return n % 2 === 0;
}

// …and the same idea as an arrow function.
const isSquare = (n) => Number.isInteger(Math.sqrt(n));

// BUG HUNT: this isPrime has a bug. Which numbers does it get wrong?
// Hint: test the edge cases 0, 1 and 2 first.
function isPrime(n) {
  for (let d = 2; d < n; d++) {
    if (n % d === 0) return false;
  }
  return true;
}

const rows = [];
const counts = { even: 0, odd: 0, prime: 0, square: 0 };
for (let n = 1; n <= 20; n++) {
  const row = { n, even: isEven(n), prime: isPrime(n), square: isSquare(n) };
  rows.push(row);
  if (row.even) counts.even++; else counts.odd++;
  if (row.prime) counts.prime++;
  if (row.square) counts.square++;
}
console.table(rows);
console.log('Counts:', counts);

// YOUR TURN
// 1. Fix isPrime (1 is not prime; you only need to test divisors up to Math.sqrt(n)).
// 2. Change the loop to go from 1 to 50.
// 3. Write passwordStrength(pw) returning a score 0-4 (length >= 8, a digit, an uppercase
//    letter, a symbol) and log it for 8 test passwords with a message using switch.
