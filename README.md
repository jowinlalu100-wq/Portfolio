# Jowin Lalu

**Full-stack developer and UI designer** · [Explore my portfolio](https://jowin.me/)

I build web applications for real-time communication, accessibility and machine learning. My portfolio brings those projects together in a scroll-driven site built with HTML, CSS, JavaScript and Three.js.

## Explore the site

- [Selected work](https://jowin.me/#work) includes VimoDesk, a video calling project with sign recognition and live captions, and VulnEx, a dashboard for reviewing web security findings.
- [About me](https://jowin.me/#about) features an interactive 3D portrait. Drag to rotate it and select a sticker to explore my education and experience.
- [Get in touch](https://jowin.me/#contact) to discuss a project or collaboration.

## Run locally

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). No build step is required. Check the navigation, project links and portrait on both narrow and wide screens.

## Deployment notes

The site runs on Azure Static Web Apps. The local Python server serves files without applying the security headers in `staticwebapp.config.json`. If you change the inline JavaScript in `index.html`, update its SHA-256 hash in the Content Security Policy before deploying. Otherwise browsers may block the script.

The portrait uses [Three.js](https://threejs.org/). See the [included license](assets/three-license.txt).
