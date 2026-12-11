/** Child-friendly explanations for Python errors. The real traceback is always shown too. */
import type { RunError } from './protocol';
import type { StopReason } from './controller';

const at = (line: number | null) => (line ? ` on line ${line}` : '');

export function explainError(err: Pick<RunError, 'type' | 'message' | 'line'>): string {
  const { type, message, line } = err;
  const name = /name '([^']+)'/.exec(message)?.[1];
  const attr = /has no attribute '([^']+)'/.exec(message)?.[1];
  switch (type) {
    case 'IndentationError':
    case 'TabError':
      return `The spaces at the start of the line are not right${at(line)}. Lines inside a for, if or def must be indented by 4 spaces, and lines that are not inside must start at the left edge.`;
    case 'SyntaxError':
      if (/was never closed|unexpected EOF|'\(' was never closed/.test(message)) return `A bracket or quote mark was opened but never closed${at(line)}. Every ( needs a ) and every " needs another ".`;
      if (/expected ':'/.test(message)) return `Python expected a colon :${at(line)}. Lines that start with for, if, while or def end with a colon.`;
      return `Python could not read your code${at(line)}. It is a spelling-and-punctuation problem: look for a missing bracket ), colon : or quote mark ". That is an easy fix!`;
    case 'NameError':
      return `Python does not know the name ${name ? `"${name}"` : 'you used'}${at(line)}. Check the spelling and capital letters (Python is case-sensitive), or make sure you created it (with = or def) before using it.${name === 'turtle' ? ' Did you forget "import turtle" at the top?' : ''}`;
    case 'AttributeError':
      return `${attr ? `"${attr}" is` : 'That is'} not a command Python knows here${at(line)}. Check the spelling: turtle commands are lowercase, like forward, right and pencolor.`;
    case 'TypeError':
      if (/missing \d+ required positional argument/.test(message)) return `A function needs a value that was not given${at(line)}. Put a value in the brackets, e.g. draw(50) instead of draw().`;
      if (/takes \d+ positional arguments? but \d+ (were|was) given/.test(message)) return `A function was given too many (or too few) values${at(line)}. Count the values in the brackets and compare them with the def line.`;
      if (/must be a number/.test(message)) return `That command needs a number${at(line)}, like 100, not text in quotes like "100".`;
      return `A value of the wrong kind was used${at(line)}, for example text where a number is needed. Read the last line of the error for details.`;
    case 'ZeroDivisionError':
      return `Your program divided by zero${at(line)}. Nobody can share something between 0 groups, not even Python!`;
    case 'ValueError':
      return `A value has the right kind but the wrong size or form${at(line)}. Read the last line of the error to see which value.`;
    case 'IndexError':
      return `Your program asked for a list item that does not exist${at(line)}. Remember lists start counting at 0.`;
    case 'KeyError':
      return `Your program looked up a key that is not in the dictionary${at(line)}.`;
    case 'RecursionError':
      return `A function kept calling itself and never stopped${at(line)}. Add a stopping rule (an if that returns).`;
    case 'ModuleNotFoundError':
    case 'ImportError':
      return `That library is not available in Python Lab${at(line)}. You can use turtle, math, random and the rest of the Python standard library.`;
    case 'TurtleGraphicsError':
      return `The turtle could not do that${at(line)}: ${message}`;
    case 'RuntimeError':
      if (/input\(\)/.test(message)) return message;
      return `Something went wrong while the program was running${at(line)}. Read the last line of the error for details.`;
    default:
      return `Python stopped with a ${type}${at(line)}. Read the last line of the error message: it says what went wrong.`;
  }
}

export function explainStop(reason: StopReason, timeoutMs: number): string {
  switch (reason) {
    case 'timeout':
      return `Your program ran for more than ${Math.round(timeoutMs / 1000)} seconds, so Python Lab stopped it. Is there a loop that never ends (like while True without a break)?`;
    case 'stopped':
      return 'You stopped the program.';
    case 'output-limit':
      return 'Your program printed too much text, so Python Lab stopped it. Is a print() inside a loop that runs too many times?';
    case 'crashed':
      return 'Python crashed and has been restarted. Press Run to try again.';
  }
}
