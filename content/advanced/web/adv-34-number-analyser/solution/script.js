function isEven(n) {
  return n % 2 === 0;
}

const isSquare = (n) => Number.isInteger(Math.sqrt(n));

// Fixed: numbers below 2 are not prime, and checking divisors up to √n is enough.
function isPrime(n) {
  if (n < 2) return false;
  for (let d = 2; d <= Math.sqrt(n); d++) {
    if (n % d === 0) return false;
  }
  return true;
}

const rows = [];
const counts = { even: 0, odd: 0, prime: 0, square: 0 };
for (let n = 1; n <= 50; n++) {
  const row = { n, even: isEven(n), prime: isPrime(n), square: isSquare(n) };
  rows.push(row);
  if (row.even) counts.even++; else counts.odd++;
  if (row.prime) counts.prime++;
  if (row.square) counts.square++;
}
console.table(rows);
console.log('Counts:', counts); // even 25, odd 25, prime 15, square 7

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const tests = ['cat', 'sunshine', 'sunshine99', 'Sunshine99', 'Sun$hine99', 'ABCDEFGH', '12345678', 'P@55'];
for (const pw of tests) {
  const score = passwordStrength(pw);
  let message;
  switch (score) {
    case 4: message = 'strong'; break;
    case 3: message = 'good'; break;
    case 2: message = 'weak'; break;
    default: message = 'very weak';
  }
  console.log(`${pw.padEnd(12)} ${score}/4 ${message}`);
}
