const subtotal = 84.0;
const tipPercent = 10;
const taxPercent = 8;
let people = 3;

const tip = subtotal * tipPercent / 100;
const tax = subtotal * taxPercent / 100;
const total = subtotal + tip + tax;
const each = total / people;

console.log(`Subtotal: $${subtotal.toFixed(2)}`);
console.log(`Tip (${tipPercent}%): $${tip.toFixed(2)}`);
console.log(`Tax (${taxPercent}%): $${tax.toFixed(2)}`);
console.log(`Total: $${total.toFixed(2)} → $${each.toFixed(2)} each for ${people} people`);
// Check: 84 + 8.40 + 6.72 = 99.12, and 99.12 / 3 = 33.04

// Unit converter
const km = 10;
const celsius = 25;
const kg = 50;
console.log(`${km} km = ${(km * 0.621371).toFixed(2)} miles`);
console.log(`${celsius} °C = ${(celsius * 9 / 5 + 32).toFixed(1)} °F`);
console.log(`${kg} kg = ${(kg * 2.20462).toFixed(1)} lb`);

// Python: name = "Ana"; print(f"Hello, {name.upper()}!")
const name = 'Ana';
console.log(`Hello, ${name.toUpperCase()}!`);
