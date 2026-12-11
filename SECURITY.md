# Security Policy

GIAST CodeLab is a static, browser-only learning site: it has no accounts, no backend and no server-side database. Student work is stored only in the student's own browser. Security reports are still very welcome, especially about the code sandboxes (Python Lab, Web Lab and the embedded Scratch editor), the deployment headers, and anything that could expose a student's data or let one page affect another.

## Supported versions

| Version | Supported |
|---|---|
| Latest release on `main` (currently 1.3.x), as deployed at https://giast-codelab.vercel.app/ | Yes |
| Older versions | No |

Fixes are made on `main` and deployed to the live site.

## Reporting a vulnerability

Please **do not** open a public issue, pull request or discussion that describes a vulnerability.

1. Use GitHub's private vulnerability reporting for this repository if it is available: open the **Security** tab and choose **Report a vulnerability**.
2. If that option is not shown, open a public issue titled "Request for a private security contact" **with no technical details**, and the maintainers will arrange a private channel.

### What to include

- A short description of the problem and its impact (for example: what an attacker could read, change or run).
- The affected page, URL path or file, and the version or commit.
- Steps to reproduce, and a minimal proof of concept if you have one.
- The browser and operating system you used.
- Whether you believe the issue is already being exploited.

Never include real personal data, real student work, passwords or access tokens in a report. Use synthetic data.

## Responsible disclosure

- Give the maintainers a reasonable time to investigate and fix the issue before any public disclosure. We aim to acknowledge reports within 7 days.
- Test only against your own local copy or with minimal, non-destructive requests. Do not attempt denial of service, spam, social engineering, or access to anyone else's data.
- Act in good faith; we will credit reporters who wish to be named once a fix is released.

## Scope notes

- Code that students write runs in isolated browser contexts (a Web Worker for Python, an opaque-origin sandboxed iframe for Web Lab). Known isolation limits are described in [`docs/PRIVACY_AND_SECURITY.md`](docs/PRIVACY_AND_SECURITY.md) and [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md).
- Vulnerabilities in third-party packages (for example the Scratch editor and its dependencies) are best reported upstream as well; please tell us if they are reachable through GIAST CodeLab.
