import { Link } from 'react-router-dom';
import { useTitle } from '../hooks/useTitle';

export function AboutPage() {
  useTitle('About');
  return (
    <div className="page prose">
      <h1>About GIAST CodeLab</h1>
      <p className="lead">GIAST CodeLab is made by GIAST — Global Institute for Advanced Science and Technology.</p>
      <p>
        GIAST CodeLab is the online practice space for four GIAST courses: <Link to="/courses/logic-bloom">Logic Bloom</Link> (age 7, 39 weeks),{' '}
        <Link to="/courses/young-innovators">Young Innovators</Link> (ages 8–9, 69 weeks), the <Link to="/courses/foundation">GIAST Foundation Program</Link> (ages 10–12, 64 weeks of Python in 4 grades) and the{' '}
        <Link to="/courses/advanced">NextGen Coders Lab</Link> (the Advanced Program, ages 13–14, 96 weeks: Python, web, apps and AI). Every week of each course has its own lesson page in four steps: Learn, Try, Make and Quiz, with the teacher’s session plan in a “For Teachers” section.
      </p>
      <h2>How to use it</h2>
      <ol>
        <li>Choose your course and the week your class is on.</li>
        <li>Read the hook and the “Learn it” section.</li>
        <li>Do the hands-on activity, then build in Scratch, Python Lab or Web Lab.</li>
        <li>Try the challenge, fix the bug, and check your understanding.</li>
        <li>Download your Scratch projects (.sb3), Python programs (.py) and web projects (.zip) to keep them safe.</li>
      </ol>
      <h2>Saving your work</h2>
      <p>
        Your work saves automatically in this browser. It is not uploaded. If browser data is cleared, it is gone, so download projects you care about. See <Link to="/my-work">My work</Link>.
      </p>
      <h2>Scratch</h2>
      <p>
        The coding workspace in lessons and in <Link to="/scratch-lab">Scratch Lab</Link> is the Scratch 3.0 editor, made by the Scratch Foundation and released under the AGPL-3.0 licence. Scratch is a project of the Scratch Foundation, in collaboration with the Lifelong Kindergarten Group at the MIT Media Lab. It is available for free at{' '}
        <a href="https://scratch.mit.edu" rel="noopener noreferrer">
          https://scratch.mit.edu
        </a>
        . GIAST CodeLab is an independent project and is not endorsed by the Scratch Foundation or MIT. The Scratch name and Scratch Cat are trademarks of the Scratch Foundation.
      </p>
      <h2 id="python-lab">Python Lab</h2>
      <p>
        <Link to="/python-lab">Python Lab</Link> is a Python editor and runner. It is really an interpreter, not a compiler: real Python 3.14 (Pyodide 314.0.8, CPython compiled to WebAssembly) runs in a separate Web Worker inside your browser. No install, account or server is involved, and your code is never uploaded.
      </p>
      <ul>
        <li>The whole Python standard library is there (math, random, and more). Extra packages from the internet (PyPI) cannot be installed.</li>
        <li>
          <code>import turtle</code> uses a GIAST CodeLab browser turtle with the normal commands (forward, left, circle, begin_fill, pencolor, write…). Keyboard and mouse events, timers, input dialogs, background pictures, custom shapes and undo are not
          available.
        </li>
        <li>
          <code>input()</code> works: the question appears under the output with a box to type your answer and press Enter. Empty answers are allowed, ■ Stop cancels, and each answer is shown in the output. (In browsers without cross-origin isolation, such as some Safari versions, CodeLab replays the program with your answers so far; <code>random</code> is kept the same between replays.)
        </li>
        <li>
          <code>import tkinter</code> opens the <strong>CodeLab Browser GUI (Tkinter-style compatibility)</strong>: a window drawn on the page with Label, Button, Entry, Text, Listbox, Frame, Canvas, StringVar/IntVar, pack/grid/place, bind (keys and clicks), after() timers and messagebox.showinfo. It is not real Tkinter: anything outside this subset stops with a clear “not supported in the CodeLab Browser GUI” error.
        </li>
        <li>Python has no network access, so modules such as <code>requests</code> cannot download anything.</li>
        <li>Programs stop after 5 seconds of running (time spent waiting for your answer does not count), or when they print too much, so a loop that never ends cannot freeze the page.</li>
        <li>The first start downloads about 13 MB (then your browser caches it).</li>
      </ul>
      <h2 id="web-lab">Web Lab</h2>
      <p>
        <Link to="/web-lab">Web Lab</Link> is where NextGen Coders Lab students build web pages and apps with HTML, CSS and JavaScript. Your files are shown in tabs, the preview updates as you type, and the console shows your <code>console.log()</code> messages and errors.
      </p>
      <ul>
        <li>The preview runs in a locked-down frame (a sandbox): your page cannot see GIAST CodeLab, your other lessons or anything else on this device, and it cannot open pop-ups or downloads.</li>
        <li>
          The preview has no internet. Requests to <code>https://api.example.com/…</code> are answered by CodeLab’s <strong>mock API</strong>: made-up practice data that lives inside the sandbox, labelled as such. It behaves like a real API (delays, status codes,
          errors), so the code you write is the code you would use with a real one.
        </li>
        <li>What your page saves with <code>localStorage</code> is kept for that lesson in this browser; “Clear saved page data” removes it.</li>
        <li>⬇ Download .zip gives you the real files to open in VS Code or publish with an adult.</li>
      </ul>
      <h2>Licences and source code</h2>
      <p>
        See <Link to="/source">Source code</Link> for the AGPL-3.0 source offer and the list of open-source components.
      </p>
    </div>
  );
}
