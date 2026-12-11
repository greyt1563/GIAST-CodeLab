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

# TODO 1: predict each TEST home, print the residual (actual - predicted).
# TODO 2: mean absolute error (MAE) and its meaning in plain words.
# TODO 3: a text plot of the homes and the line.   TODO 4: why not trust a 400 m2 prediction?
