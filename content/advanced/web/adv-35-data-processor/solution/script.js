const students = [
  { name: 'Ana', marks: [78, 91, 85] },
  { name: 'Ben', marks: [55, 62, 48] },
  { name: 'Chen', marks: [88, 94, 97] },
  { name: 'Dara', marks: [70, 66, 81] },
  { name: 'Eli', marks: [92, 85, 90] },
  { name: 'Fay', marks: [64, 71, 69] },
];

const total = (list) => list.reduce((sum, x) => sum + x, 0);
const withPercent = students.map((s) => ({ ...s, percent: Math.round((total(s.marks) / 300) * 1000) / 10 }));

const classAverage = withPercent.reduce((sum, s) => sum + s.percent, 0) / withPercent.length;
console.log(`Class average: ${classAverage.toFixed(1)}%`);

const aboveAverage = withPercent.filter((s) => s.percent > classAverage).map((s) => s.name);
console.log('Above average:', aboveAverage);

const ranked = [...withPercent].sort((a, b) => b.percent - a.percent);
ranked.forEach((s, i) => console.log(`${i + 1}. ${s.name} ${Math.round(s.percent)}%`));

const movies = [
  { title: 'Space Garden', genre: 'Sci-fi', rating: 4.5 },
  { title: 'The Long Code', genre: 'Drama', rating: 3.8 },
  { title: 'Robot Summer', genre: 'Comedy', rating: 4.2 },
  { title: 'Quiet Ocean', genre: 'Documentary', rating: 3.5 },
  { title: 'Pixel Quest', genre: 'Adventure', rating: 4.8 },
  { title: 'Night Train', genre: 'Mystery', rating: 4.1 },
  { title: 'Moon Bakery', genre: 'Comedy', rating: 3.9 },
  { title: 'Coral City', genre: 'Documentary', rating: 4.4 },
  { title: 'Last Signal', genre: 'Sci-fi', rating: 3.6 },
  { title: 'Orbit Kids', genre: 'Sci-fi', rating: 4.3 },
];
const byGenre = (genre) => movies.filter((m) => m.genre === genre);
const topRated = (n) => [...movies].sort((a, b) => b.rating - a.rating).slice(0, n);
const averageRating = () => movies.reduce((s, m) => s + m.rating, 0) / movies.length;

console.log('Sci-fi:', byGenre('Sci-fi').map((m) => m.title));
console.log('Top 3:', topRated(3).map((m) => `${m.title} (${m.rating})`));
console.log(`Average rating: ${averageRating().toFixed(2)}`);
