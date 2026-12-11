import { useTitle } from '../hooks/useTitle';

export function PrivacyPage() {
  useTitle('Privacy');
  return (
    <div className="page prose">
      <h1>Privacy</h1>
      <p>GIAST CodeLab is built for children, so it collects nothing.</p>
      <ul>
        <li>No accounts, no logins, no names or email addresses.</li>
        <li>No analytics, no tracking, no cookies, no adverts.</li>
        <li>No backend server stores anything. The web server only sends the app’s files.</li>
        <li>Projects, answers, notes and progress are saved in your browser’s own storage (IndexedDB) on this device. They never leave the device unless you download a file yourself.</li>
        <li>The AI lessons use small, made-up example data built into the app. No camera, no microphone and no online AI service is used.</li>
        <li>
          The Foundation Program’s image converter, cartoonifier and duplicate file finder work on files you choose, <strong>on this device only</strong>. Nothing is uploaded, the original files are never changed, and the duplicate finder never deletes anything. Results are only saved if you download them.
        </li>
        <li>The Git/GitHub lesson is a simulation inside this browser: nothing is sent to GitHub.</li>
      </ul>
      <h2>Things that do connect to other services</h2>
      <ul>
        <li>
          <strong>Scratch costume, sound and sprite libraries:</strong> when you open a library in the Scratch editor, the pictures and sounds are loaded from the Scratch Foundation’s asset server (cdn.assets.scratch.mit.edu). The school or deployer can change or switch this off (see the deployment guide). Starter projects, the editor itself and the default cat work without it.
        </li>
        <li>
          <strong>Python Lab:</strong> Python code runs inside your browser (Pyodide, Python compiled to WebAssembly, in a separate Web Worker). Your code is never sent to a server. It is saved in this browser under its own key, separate from Scratch projects.
        </li>
        <li>
          <strong>Internet Connection Check (Foundation Week 61):</strong> when you press the button, your browser asks this same CodeLab website for a tiny text file (<code>/connectivity.txt</code>). No other website is contacted and no data is sent with the request.
        </li>
        <li>
          <strong>Google Colab (optional, Young Innovators Weeks 58–63):</strong> if you choose to download a notebook and open it in Google Colab, Google’s own terms and privacy policy apply. GIAST CodeLab sends nothing to Google.
        </li>
      </ul>
      <h2>Deleting your data</h2>
      <p>Go to “My work” and press “Clear all my data”, or clear this site’s data in your browser settings.</p>
    </div>
  );
}
