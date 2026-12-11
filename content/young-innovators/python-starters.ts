/**
 * Runnable Python starter and solution programs for Young Innovators
 * Module 8 (Weeks 58–63), used by the in-browser Python Lab.
 * Source: Young Innovators curriculum PDF, slides 78–83.
 * Every program here is run by tests/python/starters.test.ts.
 */

export interface PythonStarter {
  week: number;
  file: string;
  starter: string;
  solution: string;
}

const w58Starter = `# Week 58: Meet Python Through Pictures
# Your first real Python! Press Run (or Ctrl+Enter) to see the turtle draw.

import turtle            # bring in the turtle drawing library

t = turtle.Turtle()      # make a turtle called t
t.shape("turtle")        # make it look like a turtle
t.pencolor("blue")

# A zig-zag line pattern: forward, then turn
t.forward(100)           # move 100 steps
t.left(90)               # turn left 90 degrees
t.forward(50)
t.right(90)              # turn right 90 degrees
t.forward(100)
t.backward(50)           # move backwards (the turtle still faces the same way)

# YOUR TURN: add more lines below.
# Try: t.left(45)  t.forward(80)  t.penup()  t.pendown()

turtle.done()
`;

const w58Solution = `# Week 58 solution idea: the letter "L" and a small labyrinth (12+ lines)
import turtle

t = turtle.Turtle()
t.shape("turtle")
t.pensize(4)
t.pencolor("purple")

# Letter L
t.penup()
t.goto(-200, 100)
t.pendown()
t.right(90)          # face down
t.forward(150)
t.left(90)           # face right
t.forward(80)

# A small labyrinth made only of forward and turns
t.penup()
t.goto(0, 100)
t.pendown()
t.pencolor("#ff6600")
t.forward(120)
t.right(90)
t.forward(120)
t.right(90)
t.forward(90)
t.right(90)
t.forward(90)
t.right(90)
t.forward(60)
t.right(90)
t.forward(60)
t.right(90)
t.forward(30)

turtle.done()
`;

const w59Starter = `# Week 59: Turtle Shapes and Angles
# The turtle turns by the EXTERIOR angle: 360 / number of sides.

import turtle

t = turtle.Turtle()
t.speed(6)

# A filled square
t.pensize(3)
t.pencolor("navy")
t.fillcolor("cyan")
t.begin_fill()
for i in range(4):
    t.forward(100)
    t.right(90)              # 360 / 4 = 90
t.end_fill()                 # after the loop: the shape is closed

# A triangle (not filled yet)
t.penup()
t.goto(-250, 0)
t.pendown()
t.pencolor("red")
for i in range(3):
    t.forward(100)
    t.left(120)              # 360 / 3 = 120

# YOUR TURN: draw a pentagon (5 sides) and a hexagon (6 sides).
# What angle does each need? Fill at least one of them!

turtle.done()
`;

const w59Solution = `# Week 59 solution idea: a Geometric Shape Gallery of 4 filled polygons
import turtle

t = turtle.Turtle()
t.speed(0)

def polygon(sides, size, pen, fill, thickness, x, y):
    t.penup()
    t.goto(x, y)
    t.setheading(0)
    t.pendown()
    t.pensize(thickness)
    t.pencolor(pen)
    t.fillcolor(fill)
    t.begin_fill()
    for i in range(sides):
        t.forward(size)
        t.left(360 / sides)      # exterior angle
    t.end_fill()

polygon(3, 110, "darkred", "tomato", 2, -330, 40)       # triangle: 120 degrees
polygon(5, 80, "darkgreen", "lightgreen", 4, -150, 30)  # pentagon: 72 degrees
polygon(6, 65, "navy", "skyblue", 6, 60, 30)            # hexagon: 60 degrees
polygon(8, 50, "indigo", "plum", 8, 230, 20)            # octagon: 45 degrees

t.hideturtle()
turtle.done()
`;

const w60Starter = `# Week 60: Reusable Instructions
# def teaches Python a new word. It does nothing until you CALL it!

import turtle

t = turtle.Turtle()
t.speed(0)

def draw_square():
    for i in range(4):
        t.forward(50)
        t.right(90)

def jump_to(x, y):
    t.penup()
    t.goto(x, y)
    t.pendown()

# Call draw_square three times in different places
jump_to(-200, 0)
draw_square()
jump_to(-100, 0)
draw_square()
jump_to(0, 0)
draw_square()

# YOUR TURN: write a draw_star() function and call it at least twice.
# Remember: the lines inside a def are indented by 4 spaces.

turtle.done()
`;

const w60Solution = `# Week 60 solution idea: a city skyline at night built from 2 functions
import turtle

screen = turtle.Screen()
screen.bgcolor("midnightblue")
t = turtle.Turtle()
t.speed(0)
t.hideturtle()

def jump_to(x, y):
    t.penup()
    t.goto(x, y)
    t.setheading(0)
    t.pendown()

def draw_building(x, width, height):
    jump_to(x, -250)
    t.color("black", "dimgray")
    t.begin_fill()
    for side in [width, height, width, height]:
        t.forward(side)
        t.left(90)
    t.end_fill()

def draw_star(x, y):
    jump_to(x, y)
    t.color("gold", "yellow")
    t.begin_fill()
    for i in range(5):
        t.forward(20)
        t.right(144)
    t.end_fill()

draw_building(-350, 80, 200)
draw_building(-260, 100, 320)
draw_building(-150, 70, 150)
draw_building(-70, 120, 260)
draw_building(60, 90, 380)
draw_building(160, 110, 220)
draw_building(280, 70, 300)

draw_star(-300, 200)
draw_star(-120, 250)
draw_star(20, 180)
draw_star(220, 260)
draw_star(330, 150)

turtle.done()
`;

const w61Starter = `# Week 61: Variables Through Visual Experiments
# A parameter is a mailbox: draw_star(size) waits for a number.

import turtle

t = turtle.Turtle()
t.speed(0)

def draw_star(size):
    for i in range(5):
        t.forward(size)
        t.right(144)

draw_star(50)       # small star
t.penup()
t.goto(-250, 100)
t.pendown()
draw_star(150)      # same code, bigger star!

# Spiral Lab: the line gets longer every time round the loop
t.penup()
t.goto(150, -100)
t.pendown()
t.pencolor("teal")
for x in range(60):
    t.forward(x * 2)
    t.right(91)     # try 90, 91, 121 or 144

# YOUR TURN: give draw_star a second parameter, color_name,
# and draw three stars in different sizes and colours.

turtle.done()
`;

const w61Solution = `# Week 61 solution idea: a parameterised mandala visualiser
import turtle

t = turtle.Turtle()
t.speed(0)
t.hideturtle()

def draw_shape(size, color_name, sides):
    t.pencolor(color_name)
    for i in range(sides):
        t.forward(size)
        t.right(360 / sides)

def mandala(x, y, size, color_name, sides, copies):
    t.penup()
    t.goto(x, y)
    t.pendown()
    for i in range(copies):
        draw_shape(size, color_name, sides)
        t.right(360 / copies)

mandala(-230, 60, 40, "crimson", 6, 12)
mandala(0, 60, 70, "darkorange", 5, 18)
mandala(240, 60, 30, "purple", 4, 24)

# Expanding spiral underneath
t.penup()
t.goto(0, -170)
t.pendown()
t.pencolor("teal")
for x in range(50):
    t.forward(x * 2)
    t.right(91)

turtle.done()
`;

const w62Starter = `# Week 62: Python Mini Challenge
# Pick ONE challenge and build it:
#   Tier 1  The Hypnotic Tunnel   (squares that grow and turn)
#   Tier 2  The Fractal Snowflake (a pattern repeated 6 times)
#   Tier 3  The Retro Arcade Logo (shapes + write() text)
#
# BUG HUNT FIRST: this program should draw a square spiral with a
# slight twist, but it turns into a tight blob. Run it, trace it in
# your head, and fix the ONE wrong number.

import turtle

t = turtle.Turtle()
t.speed(0)
t.pencolor("darkviolet")

for x in range(100):
    t.forward(x * 2)
    t.right(9)          # <- the turning angle is wrong. What should it be?

# Tier 1 helper to get you started:
def draw_square(size):
    for i in range(4):
        t.forward(size)
        t.right(90)

# Write your challenge code below.

turtle.done()
`;

const w62Solution = `# Week 62 solution idea: the bug fix plus Tier 1, the Hypnotic Tunnel
import turtle

t = turtle.Turtle()
t.speed(0)
t.hideturtle()

# Fixed: 90 gives a square spiral, 91 adds the twist
t.penup()
t.goto(-230, 0)
t.pendown()
t.pencolor("darkviolet")
for x in range(60):
    t.forward(x * 2)
    t.right(91)

# The Hypnotic Tunnel: squares that grow and rotate
def draw_square(size):
    for i in range(4):
        t.forward(size)
        t.right(90)

t.penup()
t.goto(180, 0)
t.pendown()
colors = ["black", "red"]
for i in range(36):
    t.pencolor(colors[i % 2])
    draw_square(5 + i * 5)
    t.right(10)

turtle.done()
`;

const w63Starter = `# Week 63: Creative Programming Gallery
# Title:   Galaxy Mandala
# Author:  (your first name)
# Purpose: Draws a mandala of petals using a petal function and a loop.
#          Finish the comments, then prepare your 90-second walkthrough.

import turtle

screen = turtle.Screen()
screen.bgcolor("black")
t = turtle.Turtle()
t.speed(0)
t.hideturtle()

def petal(size, color_name):
    # draws one petal: two arcs that meet at the tips
    t.color(color_name, color_name)
    t.begin_fill()
    t.circle(size, 60)
    t.left(120)
    t.circle(size, 60)
    t.left(120)
    t.end_fill()

# 12 petals x 30 degrees = 360 degrees, a full circle
colors = ["violet", "deepskyblue", "gold"]
for i in range(12):
    petal(120, colors[i % 3])
    t.right(30)

# Sign your artwork
t.penup()
t.goto(0, -260)
t.color("white")
t.write("Galaxy Mandala", align="center", font=("Arial", 18, "bold"))

turtle.done()   # keep the drawing on screen cleanly
`;

const w63Solution = `# Week 63: Creative Programming Gallery
# Title:   Galaxy Mandala (gallery version)
# Author:  Asha
# Purpose: A mandala of coloured petals with a starry border.
#          Shows functions with parameters, loops and the maths of angles.

import turtle

screen = turtle.Screen()
screen.bgcolor("black")
t = turtle.Turtle()
t.speed(0)
t.hideturtle()

def petal(size, color_name):
    """Draw one filled petal made of two 60-degree arcs."""
    t.color(color_name, color_name)
    t.begin_fill()
    t.circle(size, 60)
    t.left(120)
    t.circle(size, 60)
    t.left(120)
    t.end_fill()

def ring_of_dots(radius, count, color_name):
    """Place count dots evenly around a circle of the given radius."""
    for i in range(count):
        t.penup()
        t.home()
        t.left(i * 360 / count)        # spread the dots evenly
        t.forward(radius)
        t.dot(8, color_name)

# Mandala: 12 petals x 30 degrees = 360 degrees
colors = ["violet", "deepskyblue", "gold"]
for i in range(12):
    petal(120, colors[i % 3])
    t.right(30)

# Starry border: 36 dots, 10 degrees apart
ring_of_dots(200, 36, "white")

# Title card
t.penup()
t.goto(0, -260)
t.color("white")
t.write("Galaxy Mandala by Asha", align="center", font=("Arial", 18, "bold"))

turtle.done()
`;

export const PYTHON_STARTERS: PythonStarter[] = [
  { week: 58, file: 'yi-58-meet-python.py', starter: w58Starter, solution: w58Solution },
  { week: 59, file: 'yi-59-shapes-and-angles.py', starter: w59Starter, solution: w59Solution },
  { week: 60, file: 'yi-60-reusable-functions.py', starter: w60Starter, solution: w60Solution },
  { week: 61, file: 'yi-61-parameters-and-spirals.py', starter: w61Starter, solution: w61Solution },
  { week: 62, file: 'yi-62-python-mini-challenge.py', starter: w62Starter, solution: w62Solution },
  { week: 63, file: 'yi-63-creative-gallery.py', starter: w63Starter, solution: w63Solution },
];

export const starterFor = (week: number) => {
  const s = PYTHON_STARTERS.find((p) => p.week === week);
  if (!s) throw new Error(`No Python starter for week ${week}`);
  return s;
};

/** The general Python Lab playground starter (not a curriculum lesson). */
export const PLAYGROUND_STARTER = `# Python Lab playground
# Write any Python here. It runs in your browser: nothing is uploaded.

import turtle
import random

print("Hello, GIAST!")

t = turtle.Turtle()
t.speed(0)
colors = ["red", "orange", "gold", "green", "blue", "purple"]
for i in range(36):
    t.pencolor(random.choice(colors))
    t.circle(80)
    t.right(10)

turtle.done()
`;
