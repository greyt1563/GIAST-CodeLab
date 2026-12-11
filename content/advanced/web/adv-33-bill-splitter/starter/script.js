// Week 33: JavaScript foundations. Compare with Python as you go.
//   Python: total = 42.5          JavaScript: const total = 42.5;
//   Python: f"Total: {total}"     JavaScript: `Total: ${total}`

const subtotal = 84.0;   // const: this value will not be reassigned
const tipPercent = 10;
const taxPercent = 8;
let people = 4;          // let: this value may change

const tip = subtotal * tipPercent / 100;
const tax = subtotal * taxPercent / 100;
const total = subtotal + tip + tax;
const each = total / people;

console.log(`Subtotal: $${subtotal.toFixed(2)}`);
console.log(`Tip (${tipPercent}%): $${tip.toFixed(2)}`);
console.log(`Tax (${taxPercent}%): $${tax.toFixed(2)}`);
console.log(`Total: $${total.toFixed(2)} → $${each.toFixed(2)} each for ${people} people`);

// Types and comparisons: predict each line BEFORE you run it.
console.log(typeof 42, typeof '42', typeof true, typeof undefined, typeof null);
console.log('5' == 5, '5' === 5);   // == converts types first; === does not. Always use ===.
console.log(0.1 + 0.2);             // the same floating-point surprise as Python!

// YOUR TURN
// 1. Change people to 3 and run again. Check the answer with a calculator.
// 2. Write a unit converter: km → miles (× 0.621371), °C → °F (× 9/5 + 32), kg → lb (× 2.20462),
//    printing lines like "10 km = 6.21 miles" with template literals.
// 3. Translate this Python into JavaScript:  name = "Ana"; print(f"Hello, {name.upper()}!")
