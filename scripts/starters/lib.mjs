/**
 * A tiny builder for Scratch 3 (.sb3) projects, used to generate the lesson
 * starter projects from code. All art is original simple SVG made here and all
 * sounds are synthesised WAV tones, so the starters contain no third-party assets.
 */
import { createHash } from 'node:crypto';
import JSZip from 'jszip';

let uid = 0;
const nextId = () => `g${(++uid).toString(36)}`;
export const resetIds = () => (uid = 0);

// ---------- Input helpers ----------
export const N = (n) => ({ kind: 'prim', value: [1, [4, String(n)]] });
export const POS = (n) => ({ kind: 'prim', value: [1, [5, String(n)]] });
export const INT = (n) => ({ kind: 'prim', value: [1, [7, String(n)]] });
export const ANGLE = (n) => ({ kind: 'prim', value: [1, [8, String(n)]] });
export const T = (s) => ({ kind: 'prim', value: [1, [10, String(s)]] });
export const COLOR = (c) => ({ kind: 'prim', value: [1, [9, c]] });
/** A reporter placed in a slot, with a default shadow value. */
export const R = (node, def = [10, '']) => ({ kind: 'reporter', node, def });
export const BOOL = (node) => ({ kind: 'bool', node });
export const SUB = (stack) => ({ kind: 'sub', stack });
export const MENU = (opcode, field, value) => ({ kind: 'menu', opcode, field, value });

/** Block node. inputs: {NAME: helper}, fields: {NAME: [value, id|null]} */
export const b = (opcode, inputs = {}, fields = {}, extra = {}) => ({ opcode, inputs, fields, ...extra });

// Common blocks
export const flag = () => b('event_whenflagclicked');
export const whenKey = (key) => b('event_whenkeypressed', {}, { KEY_OPTION: [key, null] });
export const whenClicked = () => b('event_whenthisspriteclicked');
export const whenStageClicked = () => b('event_whenstageclicked');
export const whenReceive = (msg) => b('event_whenbroadcastreceived', {}, { BROADCAST_OPTION: [msg, `bc-${msg}`] });
export const broadcast = (msg, wait = false) => b(wait ? 'event_broadcastandwait' : 'event_broadcast', { BROADCAST_INPUT: { kind: 'prim', value: [1, [11, msg, `bc-${msg}`]] } });
export const whenClone = () => b('control_start_as_clone');
const num = (x) => (typeof x === 'number' ? N(x) : slot(x, [4, '']));
export const move = (n) => b('motion_movesteps', { STEPS: num(n) });
export const turnR = (n) => b('motion_turnright', { DEGREES: num(n) });
export const turnL = (n) => b('motion_turnleft', { DEGREES: num(n) });
export const goXY = (x, y) => b('motion_gotoxy', { X: num(x), Y: num(y) });
export const glide = (s, x, y) => b('motion_glidesecstoxy', { SECS: N(s), X: N(x), Y: N(y) });
export const point = (d) => b('motion_pointindirection', { DIRECTION: ANGLE(d) });
export const changeX = (n) => b('motion_changexby', { DX: num(n) });
export const changeY = (n) => b('motion_changeyby', { DY: num(n) });
export const setX = (n) => b('motion_setx', { X: num(n) });
export const setY = (n) => b('motion_sety', { Y: num(n) });
export const bounce = () => b('motion_ifonedgebounce');
export const rotStyle = (s) => b('motion_setrotationstyle', {}, { STYLE: [s, null] });
export const pointTowards = (what = '_mouse_') => b('motion_pointtowards', { TOWARDS: MENU('motion_pointtowards_menu', 'TOWARDS', what) });
export const goTo = (what = '_random_') => b('motion_goto', { TO: MENU('motion_goto_menu', 'TO', what) });
export const xPos = () => b('motion_xposition');
export const yPos = () => b('motion_yposition');
export const say = (t, secs) => (secs ? b('looks_sayforsecs', { MESSAGE: slot(t), SECS: N(secs) }) : b('looks_say', { MESSAGE: slot(t) }));
export const think = (t, secs) => b('looks_thinkforsecs', { MESSAGE: T(t), SECS: N(secs) });
export const costume = (name) => b('looks_switchcostumeto', { COSTUME: MENU('looks_costume', 'COSTUME', name) });
export const nextCostume = () => b('looks_nextcostume');
export const backdrop = (name) => b('looks_switchbackdropto', { BACKDROP: MENU('looks_backdrops', 'BACKDROP', name) });
export const show = () => b('looks_show');
export const hide = () => b('looks_hide');
export const setSize = (n) => b('looks_setsizeto', { SIZE: N(n) });
export const changeSize = (n) => b('looks_changesizeby', { CHANGE: N(n) });
export const changeEffect = (e, n) => b('looks_changeeffectby', { CHANGE: N(n) }, { EFFECT: [e, null] });
export const setEffect = (e, n) => b('looks_seteffectto', { VALUE: N(n) }, { EFFECT: [e, null] });
export const clearEffects = () => b('looks_cleargraphiceffects');
export const front = (fb = 'front') => b('looks_gotofrontback', {}, { FRONT_BACK: [fb, null] });
export const layers = (dir, n) => b('looks_goforwardbackwardlayers', { NUM: INT(n) }, { FORWARD_BACKWARD: [dir, null] });
export const playSound = (name, until = false) => b(until ? 'sound_playuntildone' : 'sound_play', { SOUND_MENU: MENU('sound_sounds_menu', 'SOUND_MENU', name) });
export const wait = (s) => b('control_wait', { DURATION: typeof s === 'number' ? POS(s) : slot(s, [5, '']) });
export const repeat = (n, stack) => b('control_repeat', { TIMES: typeof n === 'number' ? INT(n) : slot(n, [6, '']), SUBSTACK: SUB(stack) });
export const forever = (stack) => b('control_forever', { SUBSTACK: SUB(stack) });
export const ifThen = (cond, stack) => b('control_if', { CONDITION: BOOL(cond), SUBSTACK: SUB(stack) });
export const ifElse = (cond, a, c) => b('control_if_else', { CONDITION: BOOL(cond), SUBSTACK: SUB(a), SUBSTACK2: SUB(c) });
export const waitUntil = (cond) => b('control_wait_until', { CONDITION: BOOL(cond) });
export const stop = (opt = 'all') => b('control_stop', {}, { STOP_OPTION: [opt, null] }, { mutation: { tagName: 'mutation', children: [], hasnext: opt === 'other scripts in sprite' ? 'true' : 'false' } });
export const clone = (what = '_myself_') => b('control_create_clone_of', { CLONE_OPTION: MENU('control_create_clone_of_menu', 'CLONE_OPTION', what) });
export const deleteClone = () => b('control_delete_this_clone');
export const touching = (what) => b('sensing_touchingobject', { TOUCHINGOBJECTMENU: MENU('sensing_touchingobjectmenu', 'TOUCHINGOBJECTMENU', what) });
export const touchingColor = (c) => b('sensing_touchingcolor', { COLOR: COLOR(c) });
export const keyPressed = (k) => b('sensing_keypressed', { KEY_OPTION: MENU('sensing_keyoptions', 'KEY_OPTION', k) });
export const ask = (q) => b('sensing_askandwait', { QUESTION: T(q) });
export const answer = () => b('sensing_answer');
export const mouseX = () => b('sensing_mousex');
export const mouseY = () => b('sensing_mousey');
export const timer = () => b('sensing_timer');
export const resetTimer = () => b('sensing_resettimer');
export const distanceTo = (what = '_mouse_') => b('sensing_distanceto', { DISTANCETOMENU: MENU('sensing_distancetomenu', 'DISTANCETOMENU', what) });
const slot = (v, def = [10, '']) => (typeof v === 'object' && v.kind ? v : typeof v === 'object' ? R(v, def) : typeof v === 'number' ? N(v) : T(v));
export const eq = (a, c) => b('operator_equals', { OPERAND1: slot(a), OPERAND2: slot(c) });
export const gt = (a, c) => b('operator_gt', { OPERAND1: slot(a), OPERAND2: slot(c) });
export const lt = (a, c) => b('operator_lt', { OPERAND1: slot(a), OPERAND2: slot(c) });
export const and = (a, c) => b('operator_and', { OPERAND1: BOOL(a), OPERAND2: BOOL(c) });
export const or = (a, c) => b('operator_or', { OPERAND1: BOOL(a), OPERAND2: BOOL(c) });
export const not = (a) => b('operator_not', { OPERAND: BOOL(a) });
export const add = (a, c) => b('operator_add', { NUM1: slot(a, [4, '']), NUM2: slot(c, [4, '']) });
export const sub = (a, c) => b('operator_subtract', { NUM1: slot(a, [4, '']), NUM2: slot(c, [4, '']) });
export const mul = (a, c) => b('operator_multiply', { NUM1: slot(a, [4, '']), NUM2: slot(c, [4, '']) });
export const div = (a, c) => b('operator_divide', { NUM1: slot(a, [4, '']), NUM2: slot(c, [4, '']) });
export const random = (a, c) => b('operator_random', { FROM: slot(a, [4, '']), TO: slot(c, [4, '']) });
export const join = (a, c) => b('operator_join', { STRING1: slot(a), STRING2: slot(c) });
/** Variable reporter (as a primitive input). */
export const v = (name) => ({ kind: 'var', name });
export const setVar = (name, val) => b('data_setvariableto', { VALUE: slot(val) }, { VARIABLE: [name, `var-${name}`] });
export const changeVar = (name, val) => b('data_changevariableby', { VALUE: typeof val === 'object' ? slot(val, [4, '']) : N(val) }, { VARIABLE: [name, `var-${name}`] });
export const showVar = (name) => b('data_showvariable', {}, { VARIABLE: [name, `var-${name}`] });
export const hideVar = (name) => b('data_hidevariable', {}, { VARIABLE: [name, `var-${name}`] });
// Pen
export const penClear = () => b('pen_clear');
export const penDown = () => b('pen_penDown');
export const penUp = () => b('pen_penUp');
export const stamp = () => b('pen_stamp');
export const penColor = (c) => b('pen_setPenColorToColor', { COLOR: COLOR(c) });
export const penSize = (n) => b('pen_setPenSizeTo', { SIZE: N(n) });
export const changePenColor = (n) => b('pen_changePenColorParamBy', { COLOR_PARAM: MENU('pen_menu_colorParam', 'colorParam', 'color'), VALUE: N(n) });
// Music
export const drum = (d, beats) => b('music_playDrumForBeats', { DRUM: MENU('music_menu_DRUM', 'DRUM', String(d)), BEATS: N(beats) });
export const rest = (beats) => b('music_restForBeats', { BEATS: N(beats) });
export const tempo = (t) => b('music_setTempo', { TEMPO: N(t) });
export const note = (n, beats) => b('music_playNoteForBeats', { NOTE: MENU('note', 'NOTE', String(n)), BEATS: N(beats) });
// Custom blocks (no arguments)
export const define = (name, warp = false) => ({ opcode: 'procedures_definition', proc: name, warp });
export const call = (name) => ({ opcode: 'procedures_call', proc: name });

// ---------- Serialisation ----------
function addInput(blocks, parentId, name, input) {
  if (input.kind === 'prim') return input.value;
  if (input.kind === 'var') return [3, [12, input.name, `var-${input.name}`], [10, '']];
  if (input.kind === 'menu') {
    const id = nextId();
    blocks[id] = { opcode: input.opcode, next: null, parent: parentId, inputs: {}, fields: { [input.field]: [input.value, null] }, shadow: true, topLevel: false };
    return [1, id];
  }
  if (input.kind === 'reporter') {
    if (input.node.kind === 'var') return [3, [12, input.node.name, `var-${input.node.name}`], input.def];
    const id = addBlock(blocks, input.node, parentId);
    return [3, id, input.def];
  }
  if (input.kind === 'bool') return [2, addBlock(blocks, input.node, parentId)];
  if (input.kind === 'sub') return input.stack.length ? [2, addStack(blocks, input.stack, parentId)] : null;
  throw new Error(`Unknown input kind for ${name}`);
}

function addBlock(blocks, node, parentId, top) {
  const id = nextId();
  const blk = { opcode: node.opcode, next: null, parent: parentId ?? null, inputs: {}, fields: { ...(node.fields ?? {}) }, shadow: false, topLevel: !!top };
  if (top) Object.assign(blk, { x: top.x, y: top.y });
  if (node.mutation) blk.mutation = node.mutation;
  blocks[id] = blk;
  if (node.opcode === 'procedures_definition') {
    const pid = nextId();
    blocks[pid] = { opcode: 'procedures_prototype', next: null, parent: id, inputs: {}, fields: {}, shadow: true, topLevel: false, mutation: { tagName: 'mutation', children: [], proccode: node.proc, argumentids: '[]', argumentnames: '[]', argumentdefaults: '[]', warp: String(!!node.warp) } };
    blk.inputs.custom_block = [1, pid];
    return id;
  }
  if (node.opcode === 'procedures_call') {
    blk.mutation = { tagName: 'mutation', children: [], proccode: node.proc, argumentids: '[]', warp: 'false' };
    return id;
  }
  for (const [name, input] of Object.entries(node.inputs ?? {})) {
    if (input.kind === 'var') {
      blk.inputs[name] = [3, [12, input.name, `var-${input.name}`], [10, '']];
      continue;
    }
    const val = addInput(blocks, id, name, input);
    if (val) blk.inputs[name] = val;
  }
  return id;
}

function addStack(blocks, stack, parentId, top) {
  let firstId = null;
  let prevId = null;
  stack.forEach((node, i) => {
    const id = addBlock(blocks, node, prevId ?? parentId, i === 0 ? top : undefined);
    if (prevId) blocks[prevId].next = id;
    if (i > 0) blocks[id].parent = prevId;
    firstId = firstId ?? id;
    prevId = id;
  });
  return firstId;
}

export function scriptsToBlocks(scripts) {
  const blocks = {};
  scripts.forEach((s, i) => addStack(blocks, s.blocks ?? s, null, { x: s.x ?? 40 + (i % 2) * 360, y: s.y ?? 40 + Math.floor(i / 2) * 260 }));
  return blocks;
}

// ---------- Assets ----------
const md5 = (buf) => createHash('md5').update(buf).digest('hex');

export function svgAsset(name, svg, cx, cy) {
  const data = Buffer.from(svg, 'utf8');
  const id = md5(data);
  return { costume: { name, bitmapResolution: 1, dataFormat: 'svg', assetId: id, md5ext: `${id}.svg`, rotationCenterX: cx, rotationCenterY: cy }, file: [`${id}.svg`, data] };
}

/** Synthesise a short WAV: a list of [frequencyHz, seconds] notes with a soft envelope. */
export function wavAsset(name, notes, rate = 22050) {
  const samples = [];
  for (const [f, dur] of notes) {
    const n = Math.floor(rate * dur);
    for (let i = 0; i < n; i++) {
      const t = i / rate;
      const env = Math.min(1, i / (rate * 0.01)) * Math.exp((-3 * i) / n);
      const val = f > 0 ? Math.sin(2 * Math.PI * f * t) * 0.6 + Math.sin(4 * Math.PI * f * t) * 0.15 : 0;
      samples.push(Math.round(val * env * 32767 * 0.7));
    }
  }
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write('WAVE', 8);
  data.write('fmt ', 12);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => data.writeInt16LE(Math.max(-32768, Math.min(32767, s)), 44 + i * 2));
  const id = md5(data);
  return { sound: { name, assetId: id, dataFormat: 'wav', format: '', rate, sampleCount: samples.length, md5ext: `${id}.wav` }, file: [`${id}.wav`, data] };
}

// ---------- Project ----------
export function sprite(name, opts) {
  return { name, isStage: false, ...opts };
}

export async function buildProject({ stage, sprites, variables = {}, extensions = [] }) {
  resetIds();
  const files = new Map();
  const bcNames = new Set();
  const collectBroadcasts = (blocks) => {
    for (const blk of Object.values(blocks)) {
      if (blk.fields?.BROADCAST_OPTION) bcNames.add(blk.fields.BROADCAST_OPTION[0]);
      for (const inp of Object.values(blk.inputs)) if (Array.isArray(inp[1]) && inp[1][0] === 11) bcNames.add(inp[1][1]);
    }
  };
  const mkTarget = (t, isStage, layerOrder) => {
    const costumes = t.costumes.map((c) => {
      files.set(c.file[0], c.file[1]);
      return c.costume;
    });
    const sounds = (t.sounds ?? []).map((s) => {
      files.set(s.file[0], s.file[1]);
      return s.sound;
    });
    const blocks = scriptsToBlocks(t.scripts ?? []);
    collectBroadcasts(blocks);
    const base = {
      isStage,
      name: isStage ? 'Stage' : t.name,
      variables: {},
      lists: {},
      broadcasts: {},
      blocks,
      comments: {},
      currentCostume: t.currentCostume ?? 0,
      costumes,
      sounds,
      volume: 100,
      layerOrder,
    };
    if (isStage) return { ...base, tempo: 60, videoTransparency: 50, videoState: 'on', textToSpeechLanguage: null };
    return { ...base, visible: t.visible ?? true, x: t.x ?? 0, y: t.y ?? 0, size: t.size ?? 100, direction: t.direction ?? 90, draggable: false, rotationStyle: t.rotationStyle ?? 'all around' };
  };
  const stageT = mkTarget(stage, true, 0);
  for (const [name, value] of Object.entries(variables)) stageT.variables[`var-${name}`] = [name, value];
  const spriteTs = sprites.map((s, i) => mkTarget(s, false, i + 1));
  for (const name of bcNames) stageT.broadcasts[`bc-${name}`] = name;
  const monitors = Object.keys(variables).map((name, i) => ({
    id: `var-${name}`, mode: 'default', opcode: 'data_variable', params: { VARIABLE: name }, spriteName: null, value: variables[name], width: 0, height: 0, x: 5, y: 5 + i * 27, visible: true, sliderMin: 0, sliderMax: 100, isDiscrete: true,
  }));
  const project = { targets: [stageT, ...spriteTs], monitors, extensions, meta: { semver: '3.0.0', vm: '0.2.0', agent: 'Giast CodeLab starter builder' } };
  const zip = new JSZip();
  zip.file('project.json', JSON.stringify(project));
  for (const [name, data] of files) zip.file(name, data);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
