// Week 35: arrays and objects. An array of objects works like a tiny database.
const students = [
  { name: 'Ana', marks: [78, 91, 85] },
  { name: 'Ben', marks: [55, 62, 48] },
  { name: 'Chen', marks: [88, 94, 97] },
  { name: 'Dara', marks: [70, 66, 81] },
  { name: 'Eli', marks: [92, 85, 90] },
  { name: 'Fay', marks: [64, 71, 69] },
];

// reduce: combine a list into one value (here, a total).
const total = (list) => list.reduce((sum, x) => sum + x, 0);

// map: make a NEW array with an extra field. The original is not changed.
const withPercent = students.map((s) => ({ ...s, percent: Math.round((total(s.marks) / 300) * 1000) / 10 }));
console.table(withPercent.map(({ name, percent }) => ({ name, percent })));

// find: the first match, or undefined.
console.log('Chen:', withPercent.find((s) => s.name === 'Chen'));

// sort: careful! Without a compare function, sort() compares TEXT.
console.log([10, 9, 100, 1].sort());              // surprise: [1, 10, 100, 9]
console.log([10, 9, 100, 1].sort((a, b) => a - b)); // numbers: [1, 9, 10, 100]

// YOUR TURN
// 1. classAverage: the average percent of all students (use reduce).
// 2. aboveAverage: names of students above the class average (filter then map).
// 3. ranked: students sorted from highest to lowest percent, printed as "1. Chen 93%".
//    Tip: sort a COPY ([...withPercent]) so the original order is kept.
// 4. Assignment: a movies array of 10 objects {title, genre, rating} with functions
//    byGenre(genre), topRated(n) and averageRating().
