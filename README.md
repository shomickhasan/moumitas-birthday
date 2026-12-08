# Moumita — A White Rose, An Untold Story

A static, seven-chapter birthday experience for Moumita, dated 22 March 2027 in Asia/Dhaka.

## Local preview

1. Keep the supplied `pic.jpg` in the project root beside `index.html`.
2. With WAMP running, open [the local birthday experience](http://localhost/moumitas-birthday/birthday-surprise/).
3. Use the symbolic passcode in `assets/js/config.js` to unlock the story.

The portrait decodes the supplied 688 × 1532 JPEG and samples it at its original aspect ratio. The reveal and the finished composition are drawn from binary glyphs on canvas. A local Three.js module animates the rose petals while the gate opens on WebGL-capable browsers. The local rose photography provides the fallback. Sound starts off and is synthesized in the browser when enabled.

## Static hosting

The folder is ready to serve as static files with no build command. For a future Netlify setup, publish this directory and make sure the published files include `index.html`, `assets/`, and the supplied root-level `pic.jpg`. The photograph is excluded from Git, so a Git-based deploy will need the file supplied separately in its publish directory. The browser needs direct access to the image and the symbolic passcode.

Three.js and the fonts are vendored locally. Their licenses are under `assets/vendor/` and `assets/fonts/`. The scene artwork is under `assets/images/`.
