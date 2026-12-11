# Week 86: Regression - predicting a number with a line of best fit
# (scikit-learn: LinearRegression().fit(X_train, y_train); mean_absolute_error(y_test, pred))
import random
import statistics

# SAMPLE DATA: invented flats (area in square metres -> price in thousands). Not real prices.
rng = random.Random(86)
homes = []
for _ in range(40):
    area = rng.randint(35, 140)
    rooms = 1 + area // 30
    price = round(40 + 2.1 * area + 8 * rooms + rng.gauss(0, 18))
    homes.append({"area": area, "rooms": rooms, "price": price})

train, test = homes[:32], homes[32:]


def fit_line(xs, ys):
    """Least squares: the m and c that make the squared errors as small as possible."""
    mx, my = statistics.mean(xs), statistics.mean(ys)
    m = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return m, my - m * mx


m, c = fit_line([h["area"] for h in train], [h["price"] for h in train])
print(f"Line of best fit: price = {m:.2f} x area + {c:.1f}")
print(f"Meaning: each extra square metre adds about {m:.2f} thousand to the price.")

print("\nTest homes (never used to fit the line):")
errors = []
for h in test:
    pred = m * h["area"] + c
    residual = h["price"] - pred
    errors.append(abs(residual))
    print(f"  {h['area']:>3} m2  actual {h['price']:>4}  predicted {pred:6.1f}  residual {residual:+6.1f}")
mae = statistics.mean(errors)
print(f"Mean absolute error (MAE): {mae:.1f} thousand")
print(f"In plain words: predictions are typically about {mae:.0f} thousand away from the real price.")

# Text plot of the data and the line
print("\nprice ^   (* = home, o = the line)")
for level in range(400, 100, -40):
    line = ""
    for area in range(35, 141, 5):
        homes_here = any(abs(h["price"] - level) < 20 and abs(h["area"] - area) < 3 for h in homes)
        on_line = abs(m * area + c - level) < 20
        line += "*" if homes_here else "o" if on_line else " "
    print(f"{level:>5} |{line}")
print("      +" + "-" * 22 + "> area 35..140 m2")

print("\nWarning about extrapolation:")
print(f"  A 400 m2 home -> {m * 400 + c:.0f} thousand? We never saw homes that big, so do not trust this.")
