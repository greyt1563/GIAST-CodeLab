/**
 * Generates the lesson starter projects (public/assets/starters/*.sb3).
 * Run: npm run starters
 * Every project is built from code with original art and synthesised sounds.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join as pjoin } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as A from './starters/art.mjs';
import {
  add, and, answer, ask, backdrop, bounce, broadcast, buildProject, call, changeEffect, changePenColor, changeSize, changeVar, changeX, changeY, clearEffects, clone,
  costume, define, deleteClone, distanceTo, div, drum, eq, flag, forever, front, glide, goTo, goXY, gt, hide, ifElse, ifThen, join, keyPressed, layers, lt, mouseX, mouseY,
  move, mul, not, note, penClear, penColor, penDown, penSize, penUp, playSound, point, pointTowards, random, repeat, resetTimer, rest, rotStyle, say, setEffect, setSize,
  setVar, setX, setY, show, stamp, stop, sub, tempo, think, timer, touching, turnL, turnR, v, wait, waitUntil, wavAsset, whenClicked, whenClone, whenKey, whenReceive, xPos, yPos,
} from './starters/lib.mjs';

const OUT = pjoin(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'starters');
mkdirSync(OUT, { recursive: true });

const chime = () => wavAsset('Chime', [[784, 0.18], [1047, 0.18], [1319, 0.35]]);
const pop = () => wavAsset('Pop', [[660, 0.08], [990, 0.1]]);
const boing = () => wavAsset('Boing', [[300, 0.1], [450, 0.1], [600, 0.15]]);
const ding = () => wavAsset('Ding', [[1200, 0.25]]);
const buzz = () => wavAsset('Buzz', [[140, 0.25]]);
const fanfare = () => wavAsset('Fanfare', [[523, 0.15], [659, 0.15], [784, 0.15], [1047, 0.4]]);
const click = () => wavAsset('Click', [[1500, 0.04]]);

const arrowMoves = (step = 10) => [
  [whenKey('right arrow'), point(90), changeX(step)],
  [whenKey('left arrow'), point(-90), changeX(-step)],
  [whenKey('up arrow'), changeY(step)],
  [whenKey('down arrow'), changeY(-step)],
];
const smoothArrows = (speed = 5) => [flag(), forever([ifThen(keyPressed('right arrow'), [changeX(speed)]), ifThen(keyPressed('left arrow'), [changeX(-speed)]), ifThen(keyPressed('up arrow'), [changeY(speed)]), ifThen(keyPressed('down arrow'), [changeY(-speed)])])];

const P = {};

// ---------------- Logic Bloom ----------------
P['lb-07-meet-scratch'] = () => ({
  stage: { costumes: [A.backdrops.playground()] },
  sprites: [{ name: 'Gizmo', costumes: [A.robot('Gizmo')], sounds: [pop()], x: -120, y: -60, scripts: [[flag(), goXY(0, 0), say('Hi! I am Gizmo!', 2)]] }],
});
P['lb-08-magician'] = () => ({
  stage: { costumes: [A.backdrops.room('castle', '#e0c3fc')] },
  sprites: [{ name: 'Wizard', costumes: [A.wizard('Wizard')], sounds: [chime()], x: -150, y: 0, scripts: [[flag(), glide(2, 0, 0)]] }],
});
P['lb-09-puppy-story'] = () => ({
  stage: { costumes: [A.backdrops.garden(), A.backdrops.woods(), A.backdrops.home()] },
  sprites: [{ name: 'Puppy', costumes: [A.puppy('Puppy'), A.puppy('Puppy wag', 1)], sounds: [boing()], x: -140, y: -90, scripts: [[flag(), goXY(-140, -90), say('What a sunny garden!', 2)]] }],
});
P['lb-10-meadow'] = () => ({
  stage: { costumes: [A.backdrops.meadow()] },
  sprites: [
    { name: 'Sun', costumes: [A.sun('Sun')], x: 170, y: 120, scripts: [[whenClicked(), repeat(12, [turnR(30)])]] },
    { name: 'Butterfly', costumes: [A.butterfly('Butterfly open'), A.butterfly('Butterfly closed', false)], x: -120, y: 60 },
    { name: 'Frog', costumes: [A.frog('Frog'), A.frog('Frog jump', true)], sounds: [boing()], x: 60, y: -110 },
  ],
});
P['lb-11-talking-card'] = () => ({
  stage: { costumes: [A.backdrops.plain('party', '#fff0f3')] },
  sprites: [{ name: 'Card', costumes: [A.card('Card')], sounds: [chime()], x: 0, y: 0, scripts: [[whenClicked(), changeSize(10), wait(0.2), changeSize(-10)]] }],
});
P['lb-14-maze'] = () => ({
  stage: { costumes: [A.backdrops.maze()] },
  sprites: [{ name: 'Hero', costumes: [A.blob('Hero', '#ff9f1c')], size: 45, x: -200, y: -150, scripts: [[flag(), goXY(-200, -150), point(90)], [whenKey('right arrow'), point(90), move(10)]] }],
});
P['lb-15-dancer'] = () => ({
  stage: { costumes: [A.backdrops.menu('dance floor', '', '#3c096c')] },
  sprites: [{ name: 'Dancer', costumes: [A.blob('Dancer step 1', '#f72585', 0), A.blob('Dancer step 2', '#f72585', 1)], x: -150, y: -60, rotationStyle: 'left-right' }],
});
P['lb-16-loop-lab'] = () => ({
  stage: { costumes: [A.backdrops.stars('night')] },
  sprites: [{ name: 'Star', costumes: [A.star('Star')], x: 0, y: 0, scripts: [[flag(), ...Array.from({ length: 6 }, () => [turnR(15), changeEffect('color', 25), wait(0.1)]).flat()]] }],
});
P['lb-17-lava-gold'] = () => ({
  stage: { costumes: [A.backdrops.room('cave', '#e9edc9')] },
  sprites: [
    { name: 'Player', costumes: [A.blob('Player', '#4cc9f0')], size: 50, x: -190, y: -130, scripts: [[flag(), goXY(-190, -130)], ...arrowMoves(10)] },
    { name: 'Lava', costumes: [A.lava('Lava')], x: 0, y: -40 },
    { name: 'Gold', costumes: [A.gold('Gold')], x: 190, y: 130 },
  ],
});
P['lb-18-coin-collector'] = () => ({
  stage: { costumes: [A.backdrops.garden()] },
  variables: { score: 0 },
  sprites: [
    { name: 'Player', costumes: [A.blob('Player', '#4cc9f0')], size: 50, x: 0, y: -120, scripts: [[flag(), goXY(0, -120)], ...arrowMoves(10)] },
    { name: 'Coin1', costumes: [A.coin('Coin')], sounds: [ding()], x: -150, y: 80, scripts: [[flag(), show()]] },
    { name: 'Coin2', costumes: [A.coin('Coin')], sounds: [ding()], x: 0, y: 120, scripts: [[flag(), show()]] },
    { name: 'Coin3', costumes: [A.coin('Coin')], sounds: [ding()], x: 160, y: 40, scripts: [[flag(), show()]] },
  ],
});
P['lb-20-rainbow-rocket'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.stars()] },
  sprites: [{ name: 'Rocket', costumes: [A.rocket('Rocket')], size: 60, x: -200, y: -120, scripts: [[flag(), penClear(), penUp(), goXY(-200, -120), point(45), penSize(6), penColor('#ff0000')]] }],
});
P['lb-21-polygons'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.plain('paper', '#fffdf6')] },
  sprites: [{ name: 'Pencil', costumes: [A.pencil('Pencil')], x: 0, y: 0, scripts: [[flag(), penClear(), penUp(), goXY(-50, -50), point(90), penColor('#3a86ff'), penSize(4), penDown(), repeat(4, [move(100), turnL(90)]), penUp()]] }],
});
P['lb-22-drum-machine'] = () => ({
  extensions: ['music'],
  stage: { costumes: [A.backdrops.menu('stage', 'Drum Machine', '#264653')] },
  sprites: [{ name: 'Drummer', costumes: [A.blob('Drummer', '#e9c46a')], x: 0, y: -60, scripts: [[flag(), tempo(90), forever([drum(1, 0.5), rest(0.5), drum(1, 0.5), rest(0.5)])]] }],
});
P['lb-23-greeting-card'] = () => ({
  stage: { costumes: [A.backdrops.plain('party', '#fde2e4')] },
  sprites: [
    { name: 'Envelope', costumes: [A.envelope('Closed'), A.envelope('Open', true)], sounds: [pop()], x: 0, y: -40, scripts: [[flag(), costume('Closed'), show()]] },
    { name: 'Balloon', costumes: [A.balloon('Balloon')], sounds: [fanfare()], x: -120, y: -150, visible: false, scripts: [[flag(), hide(), goXY(-120, -150)]] },
  ],
});
P['lb-24-quiz-host'] = () => ({
  stage: { costumes: [A.backdrops.menu('studio', 'QUIZ TIME', '#5a189a')] },
  variables: { score: 0 },
  sprites: [{ name: 'Host', costumes: [A.robot('Host', '#ffd166')], sounds: [ding(), buzz()], x: 0, y: -60, scripts: [[flag(), say('Welcome to the quiz!', 2), ask('What is 2 + 3?')]] }],
});

// ---------------- Young Innovators ----------------
P['yi-07-harbor-map'] = () => ({
  stage: { costumes: [A.backdrops.map()] },
  sprites: [
    { name: 'Explorer', costumes: [A.magnifier('Explorer')], x: 0, y: 0, scripts: [[flag(), goXY(0, 0), say('Where are the landmarks?', 2)]] },
    { name: 'Boat', costumes: [A.box('Boat', '#bc6c25', 70, 30)], x: -160, y: -150 },
    { name: 'Lighthouse', costumes: [A.box('Lighthouse', '#e63946', 30, 80)], x: 200, y: 40 },
  ],
});
P['yi-08-relay'] = () => ({
  stage: { costumes: [A.backdrops.track()] },
  sprites: [
    { name: 'Runner 1', costumes: [A.blob('Runner 1', '#e63946')], size: 45, x: -210, y: 30, scripts: [[flag(), goXY(-210, 30), glide(2, -70, 30), broadcast('Pass Baton 1')]] },
    { name: 'Runner 2', costumes: [A.blob('Runner 2', '#457b9d')], size: 45, x: -70, y: -10, scripts: [[flag(), goXY(-70, -10)]] },
    { name: 'Runner 3', costumes: [A.blob('Runner 3', '#2a9d8f')], size: 45, x: 70, y: -50, scripts: [[flag(), goXY(70, -50)]] },
  ],
});
P['yi-09-runner'] = () => ({
  stage: { costumes: [A.backdrops.track()] },
  sprites: [{
    name: 'Runner', costumes: [A.blob('walk1', '#f77f00', 0), A.blob('walk2', '#f77f00', 1), A.blob('walk3', '#f77f00', 0), A.blob('walk4', '#f77f00', 1), A.blob('idle', '#fcbf49')], size: 60, x: 0, y: -20, rotationStyle: 'all around',
    scripts: [[flag(), goXY(0, -20), point(90), forever([ifThen(keyPressed('right arrow'), [point(90), move(6), nextCostumeBlock(), wait(0.6)]), ifThen(keyPressed('left arrow'), [point(-90), move(6), nextCostumeBlock(), wait(0.6)])])]],
  }],
});
function nextCostumeBlock() {
  return { opcode: 'looks_nextcostume', inputs: {}, fields: {} };
}
P['yi-10-loop-lightshow'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.stars('dark')] },
  sprites: [{
    name: 'Painter', costumes: [A.dot('Painter', '#ff70a6', 8)], x: 0, y: 0,
    scripts: [
      [flag(), penClear(), penUp(), goXY(0, 0), point(90), penSize(3), penDown(), ...Array.from({ length: 10 }, (_, i) => [move(80), turnR(90), changePenColor(10), wait(0.05)]).flat(), penUp()],
      [whenKey('1')],
      [whenKey('2')],
      [whenKey('3')],
    ],
  }],
});
P['yi-11-nested-grid'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.plain('canvas', '#ffffff')] },
  sprites: [{
    name: 'Tile', costumes: [A.box('Tile', '#4cc9f0', 40, 40)], x: -200, y: 140,
    scripts: [[flag(), penClear(), goXY(-200, 140), repeat(4, [repeat(6, [stamp(), changeX(60)])]), say('Why do the tiles pile up off the edge?', 3)]],
  }],
});
P['yi-12-smart-door'] = () => ({
  stage: { costumes: [A.backdrops.room('hall', '#dde5b6')] },
  variables: { keys: 0 },
  sprites: [
    { name: 'Hero', costumes: [A.blob('Hero', '#4cc9f0')], size: 50, x: -200, y: -110, scripts: [[flag(), setVar('keys', 0), goXY(-200, -110)], ...arrowMoves(10)] },
    { name: 'Door', costumes: [A.door('Closed'), A.door('Open', true)], x: 200, y: -90, scripts: [[flag(), costume('Closed')]] },
    { name: 'Golden Key', costumes: [A.key('Golden Key')], sounds: [ding()], x: 0, y: 100, scripts: [[flag(), show()]] },
  ],
});
P['yi-13-health-score'] = () => ({
  stage: { costumes: [A.backdrops.stars('sky')] },
  variables: { score: 0, lives: 3 },
  sprites: [
    { name: 'Player', costumes: [A.blob('Player', '#80ffdb')], size: 45, x: 0, y: -140, scripts: [[flag(), goXY(0, -140), forever([ifThen(keyPressed('right arrow'), [changeX(7)]), ifThen(keyPressed('left arrow'), [changeX(-7)])])]] },
    { name: 'Hazard', costumes: [A.rock('Rock')], x: 0, y: 180, scripts: [[flag(), forever([goXY(random(-220, 220), 180), repeat(60, [changeY(-6)])])]] },
    { name: 'Coin', costumes: [A.coin('Coin')], sounds: [ding()], x: 100, y: 180, scripts: [[flag(), forever([goXY(random(-220, 220), 180), repeat(70, [changeY(-5)])])]] },
  ],
});
P['yi-14-raindrops'] = () => ({
  stage: { costumes: [A.backdrops.room('rainy', '#adb5bd')] },
  sprites: [
    { name: 'Raindrop', costumes: [A.drop('Raindrop')], x: 0, y: 200, visible: false, scripts: [[flag(), hide(), forever([clone(), wait(0.2)])], [whenClone(), goXY(random(-230, 230), 190), show(), repeat(50, [changeY(-8)])]] },
    { name: 'Firework', costumes: [A.spark('Firework')], sounds: [pop()], x: 0, y: 0, scripts: [[whenClicked(), say('Make me burst into 20 sparks!', 2)]] },
  ],
});
P['yi-15-bug-hospital'] = () => ({
  stage: { costumes: [A.backdrops.room('ward', '#e9f5db')] },
  variables: { score: 0 },
  sprites: [
    // Bug 1: wrong collision target (checks "Coin" instead of "Germ").
    { name: 'Doctor', costumes: [A.blob('Doctor', '#ffffff')], size: 45, x: 0, y: -130, scripts: [[flag(), goXY(0, -130), forever([ifThen(keyPressed('right arrow'), [changeX(7)]), ifThen(keyPressed('left arrow'), [changeX(-7)]), ifThen(touching('Coin'), [say('Ouch!', 0.5)])])]] },
    // Bug 2: score leak — score keeps increasing while touching.
    { name: 'Pill', costumes: [A.coin('Pill', '#ff70a6')], x: 120, y: -130, scripts: [[flag(), setVar('score', 0), forever([ifThen(touching('Doctor'), [changeVar('score', 1)])])]] },
    // Bug 3: clone leak — germ clones are never deleted.
    { name: 'Germ', costumes: [A.blob('Germ', '#70e000')], size: 30, x: 0, y: 180, visible: false, scripts: [[flag(), hide(), forever([clone(), wait(0.3)])], [whenClone(), goXY(random(-220, 220), 180), show(), forever([changeY(-4)])]] },
  ],
});
P['yi-17-star-catcher'] = () => ({
  stage: { costumes: [A.backdrops.stars()], sounds: [fanfare()], scripts: [[whenReceive('game over'), stop('all')]] },
  variables: { score: 0, time: 30 },
  sprites: [
    { name: 'Catcher', costumes: [A.blob('Catcher', '#ffd166')], size: 55, x: 0, y: -140, scripts: [[flag(), goXY(0, -140), setVar('score', 0), setVar('time', 30), forever([setX(mouseX())])], [flag(), repeat(30, [wait(1), changeVar('time', -1)]), say(join('Time up! Score: ', v('score')), 2), broadcast('game over')]] },
    { name: 'Star', costumes: [A.star('Star', '#ffd60a', 18)], sounds: [ding()], x: 0, y: 180, scripts: [[flag(), forever([goXY(random(-220, 220), 180), repeat(80, [changeY(-5), ifThen(touching('Catcher'), [playSound('Ding'), changeVar('score', 1), goXY(random(-220, 220), 180)])])])]] },
  ],
});
P['yi-18-inertia-rooms'] = () => ({
  stage: { costumes: [A.backdrops.room('Room 1', '#cdb4db'), A.backdrops.room('Room 2', '#bde0fe')] },
  sprites: [{ name: 'Player', costumes: [A.blob('Player', '#ff8fab')], size: 45, x: 0, y: -100, scripts: [[flag(), backdrop('Room 1'), goXY(0, -100)], smoothArrows(5)] }],
});
P['yi-19-hazard-gauntlet'] = () => ({
  stage: { costumes: [A.backdrops.gauntlet()] },
  sprites: [
    { name: 'Player', costumes: [A.blob('Player', '#4cc9f0')], size: 40, x: -210, y: -115, scripts: [[flag(), goXY(-210, -115)], smoothArrows(5)] },
    { name: 'Spikes', costumes: [A.spikes('Spikes')], x: -60, y: -135 },
    { name: 'Drone', costumes: [A.drone('Drone')], x: 80, y: 20 },
    { name: 'Checkpoint 1', costumes: [A.flagSprite('Flag', '#2a9d8f')], x: 10, y: -100 },
    { name: 'Checkpoint 2', costumes: [A.flagSprite('Flag', '#2a9d8f')], x: 180, y: -100 },
  ],
});
P['yi-20-shop'] = () => ({
  stage: { costumes: [A.backdrops.shop()] },
  variables: { coins: 0 },
  sprites: [
    { name: 'Player', costumes: [A.blob('Player', '#90be6d')], size: 45, x: 0, y: -120, scripts: [[flag(), setVar('coins', 0), goXY(0, -120)], ...arrowMoves(10)] },
    { name: 'Bronze', costumes: [A.coin('Bronze', '#cd7f32', '1')], x: -160, y: -60 },
    { name: 'Silver', costumes: [A.coin('Silver', '#c0c0c0', '5')], x: 0, y: 20 },
    { name: 'Gold', costumes: [A.coin('Gold', '#ffd60a', '10')], x: 160, y: -60 },
    // Bug: buys without checking the balance, so coins can go negative.
    { name: 'Buy Button', costumes: [A.box('Buy speed boots (20)', '#e76f51', 200, 44, 'Buy boots: 20')], sounds: [click()], x: 0, y: 130, scripts: [[whenClicked(), playSound('Click'), changeVar('coins', -20), say('Bought speed boots!', 1)]] },
  ],
});
P['yi-21-time-attack'] = () => ({
  stage: { costumes: [A.backdrops.room('arena', '#ffe5d9')] },
  variables: { time: 60, lives: 3, score: 0 },
  sprites: [
    // Bug: the timer waits 0.5 seconds, so it runs twice as fast.
    { name: 'Player', costumes: [A.blob('Player', '#3a86ff')], size: 40, x: 0, y: 0, scripts: [[flag(), setVar('time', 60), setVar('lives', 3), setVar('score', 0), goXY(0, 0), repeat(60, [wait(0.5), changeVar('time', -1)])], smoothArrows(6)] },
    { name: 'Enemy', costumes: [A.blob('Enemy', '#e63946')], size: 35, x: 180, y: 120, scripts: [[flag(), goXY(180, 120), point(135), forever([move(4), bounce()])]] },
    { name: 'Gem', costumes: [A.coin('Gem', '#80ffdb')], x: -150, y: 100 },
  ],
});
P['yi-22-random-spawner'] = () => ({
  stage: { costumes: [A.backdrops.stars('sky')] },
  sprites: [
    { name: 'Player', costumes: [A.blob('Player', '#ffd166')], size: 40, x: 0, y: -140, scripts: [[flag(), goXY(0, -140), forever([ifThen(keyPressed('right arrow'), [changeX(7)]), ifThen(keyPressed('left arrow'), [changeX(-7)])])]] },
    // Not random yet: always drops at x = 0 with the same speed.
    { name: 'Spawner', costumes: [A.rock('Rock')], x: 0, y: 180, visible: false, scripts: [[flag(), hide(), forever([clone(), wait(1)])], [whenClone(), goXY(0, 180), show(), repeat(70, [changeY(-5)]), deleteClone()]] },
  ],
});
P['yi-23-ui-states'] = () => ({
  stage: { costumes: [A.backdrops.menu('Title', 'Star Dodge', '#3a0ca3'), A.backdrops.stars('Play'), A.backdrops.menu('Game Over', 'Game Over', '#6a040f')] },
  variables: { state: 0 },
  sprites: [
    { name: 'Start Button', costumes: [A.box('Start', '#2a9d8f', 160, 50, 'START')], sounds: [click()], x: 0, y: -40 },
    { name: 'Restart Button', costumes: [A.box('Restart', '#e76f51', 160, 50, 'RESTART')], sounds: [click()], x: 0, y: -60, visible: false },
    { name: 'Player', costumes: [A.blob('Player', '#ffd166')], size: 40, x: 0, y: -140, visible: false },
  ],
});
P['yi-24-platform-test'] = () => ({
  stage: { costumes: [A.backdrops.platforms()] },
  variables: { 'y speed': 0 },
  sprites: [
    {
      name: 'Player', costumes: [A.blob('Player', '#ff8fab')], size: 40, x: -200, y: -100,
      scripts: [[flag(), goXY(-200, -100), setVar('y speed', 0), forever([
        ifThen(keyPressed('right arrow'), [changeX(5)]),
        ifThen(keyPressed('left arrow'), [changeX(-5)]),
        changeVar('y speed', -1),
        changeY(v('y speed')),
        ifThen(touchingColorBlock('#6a994e'), [changeY(mul(v('y speed'), -1)), setVar('y speed', 0), ifThen(keyPressed('up arrow'), [setVar('y speed', 8)])]),
        ifThen(touching('Spikes'), [goXY(-200, -100)]),
      ])]],
    },
    // The hitbox is harsh: the spike costume is much wider than the spikes look.
    { name: 'Spikes', costumes: [A.box('Spikes', '#adb5bd', 140, 40)], x: 250, y: -160 },
  ],
});
function touchingColorBlock(c) {
  return { opcode: 'sensing_touchingcolor', inputs: { COLOR: { kind: 'prim', value: [1, [9, c]] } }, fields: {} };
}
P['yi-26-layers'] = () => ({
  stage: { costumes: [A.backdrops.plain('sky', '#a2d2ff')] },
  // Wrong order on purpose: the mountains are drawn on top of the sun, tree and deer.
  sprites: [
    { name: 'Sun', costumes: [A.sun('Sun')], x: 150, y: 110 },
    { name: 'Tree', costumes: [A.tree('Tree')], x: -150, y: -80 },
    { name: 'Deer', costumes: [A.deer('Deer')], x: 40, y: -120 },
    { name: 'Mountains', costumes: [A.mountains('Mountains')], x: 0, y: -40 },
  ],
});
P['yi-27-polygon-architect'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.plain('blueprint', '#e0fbfc')] },
  variables: { sides: 3 },
  sprites: [{
    name: 'Architect', costumes: [A.pencil('Architect')], x: 0, y: 0,
    scripts: [
      [flag(), penClear(), penUp(), goXY(-40, -60), point(90), penSize(3), penColor('#1d3557')],
      [whenKey('3'), setVar('sides', 3), penClear(), goXY(-40, -60), point(90), penDown(), repeat(v('sides'), [move(100), turnL(div(360, v('sides')))]), penUp()],
    ],
  }],
});
P['yi-28-kaleidoscope'] = () => {
  const draw = (sx, sy) => [flag(), penClear(), forever([ifElse(mouseDown(), [penUp(), goXY(mouseX(), mouseY()), penDown()], [penUp()])])];
  return {
    extensions: ['pen'],
    stage: { costumes: [A.backdrops.plain('black', '#111111')] },
    sprites: [
      { name: 'Pen 1', costumes: [A.dot('Pen 1', '#ff006e')], x: 0, y: 0, scripts: [[flag(), penColor('#ff006e'), penSize(4)], draw(1, 1)] },
      { name: 'Pen 2', costumes: [A.dot('Pen 2', '#3a86ff')], x: 0, y: 0, scripts: [[flag(), penColor('#3a86ff'), penSize(4)]] },
      { name: 'Pen 3', costumes: [A.dot('Pen 3', '#ffbe0b')], x: 0, y: 0, scripts: [[flag(), penColor('#ffbe0b'), penSize(4)]] },
      { name: 'Pen 4', costumes: [A.dot('Pen 4', '#8338ec')], x: 0, y: 0, scripts: [[flag(), penColor('#8338ec'), penSize(4)]] },
    ],
  };
};
function mouseDown() {
  return { opcode: 'sensing_mousedown', inputs: {}, fields: {} };
}
P['yi-29-turtle-house'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.plain('blueprint', '#e0fbfc')] },
  sprites: [{ name: 'Turtle', costumes: [A.turtle('Turtle')], size: 60, x: -60, y: -80, scripts: [[flag(), penClear(), penUp(), goXY(-60, -80), point(90), penColor('#1d3557'), penSize(3), penDown(), repeat(4, [move(120), turnL(90)]), penUp()]] }],
});
P['yi-30-sunburst'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.plain('white', '#ffffff')] },
  sprites: [{ name: 'Sunburst', costumes: [A.dot('Pen', '#fb8500', 6)], x: 0, y: 0, scripts: [[flag(), penClear(), penUp(), goXY(0, 0), point(90), penColor('#fb8500'), penSize(2), penDown(), ...Array.from({ length: 12 }, () => [move(40), turnR(30)]).flat(), penUp()]] }],
});
P['yi-31-procedural-tree'] = () => ({
  extensions: ['pen'],
  stage: { costumes: [A.backdrops.plain('sky', '#e0f7fa')] },
  sprites: [{
    name: 'Brush', costumes: [A.dot('Brush', '#6f4518', 4)], x: 0, y: -150,
    scripts: [
      [flag(), penClear(), penUp(), goXY(0, -150), point(0), penColor('#6f4518'), penSize(6), penDown(), move(80), call('branch'), penUp()],
      [define('branch'), turnL(25), move(50), move(-50), turnR(50), move(50), move(-50), turnL(25)],
    ],
  }],
});
P['yi-32-interactive-eye'] = () => ({
  stage: { costumes: [A.backdrops.plain('night', '#14213d')] },
  sprites: [
    { name: 'Eye', costumes: [A.eye('Eye open'), A.box('Eye closed', '#fca311', 80, 14)], x: 0, y: 60 },
    { name: 'Particle', costumes: [A.dot('Particle', '#ff70a6')], x: 0, y: -100, visible: false, scripts: [[flag(), hide()]] },
  ],
});
P['yi-33-beat-box'] = () => ({
  extensions: ['music'],
  stage: { costumes: [A.backdrops.menu('club', 'Beat Box', '#240046')] },
  sprites: [{
    name: 'Speaker', costumes: [A.speaker('Off'), A.speaker('On', true)], x: 0, y: -20,
    scripts: [
      [flag(), tempo(120), forever([drum(1, 0.5), drum(3, 0.5)])],
      // Drifts: "wait 0.45" is not the same as half a beat at 120 bpm (0.25 s), so the light slips out of time.
      [flag(), forever([costume('On'), wait(0.2), costume('Off'), wait(0.45)])],
      [whenKey('a'), note(60, 0.5)],
    ],
  }],
});

// ---------------- Build ----------------
const only = process.argv.slice(2);
let count = 0;
for (const [name, make] of Object.entries(P)) {
  if (only.length && !only.includes(name)) continue;
  const def = make();
  const buf = await buildProject(def);
  writeFileSync(pjoin(OUT, `${name}.sb3`), buf);
  count++;
}
console.log(`Wrote ${count} starter projects to ${OUT}`);
export const STARTER_NAMES = Object.keys(P);
