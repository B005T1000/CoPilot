# Social Post component

This workspace contains a tiny static example of a social media post component with a like button and a comment input.

Files added:
- `index.html` — the demo page containing the post component
- `styles.css` — component styles
- `app.js` — interaction logic (likes, comments, persistence via localStorage)

How to open

1. Open `index.html` directly in a browser (double-click). Some browsers restrict localStorage for file:// pages, so for best results run a local server.

2. Start a simple local server from the project folder and open http://localhost:8000:

```bash
# using Python 3
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser.

Notes
Notes
- The demo stores all posts, likes and comments in `localStorage` under the key `posts-state`.
- Liked posts show a filled heart and a visual `.liked` style on the like button.