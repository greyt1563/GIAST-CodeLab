# Run GIAST CodeLab on Windows

This copy includes the UI refresh, the new GIAST logo and the Taste review round 2 changes (branch `ui-preview`, on top of `main`).

## Run it on your PC
1. Unzip this folder, for example to `C:\Users\guddu\Codes\Giast Codelab UI preview`.
2. Open PowerShell in that folder and run:

```powershell
npm ci
npm run dev -- --port 5174
```

3. Open http://localhost:5174. Press Ctrl+C in PowerShell to stop.
   (Port 5174 keeps it apart from your usual copy on 5173.)

The first `npm run dev` copies the Scratch editor and Python (Pyodide) files into `public/`, which takes a minute.

## Put it live (only when you are happy with it)
Push from your usual `Giast Codelab` folder, because that copy already pushes to GitHub as greyt1563:

```powershell
cd "C:\Users\guddu\Codes\Giast Codelab"
git pull
git pull "C:\Users\guddu\Codes\Giast Codelab UI preview" ui-preview
git push origin main
```

Vercel then updates giast-codelab.vercel.app automatically.
