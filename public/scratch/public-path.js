// Where the copied Scratch GUI build lives, relative to editor.html (whose <base> is gui/).
// Used by the patched webpack public path in gui/scratch-gui-standalone.js.
window.GIAST_SCRATCH_PUBLIC_PATH = new URL('./', document.baseURI).pathname;
