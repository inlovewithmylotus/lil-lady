# A Little Christmas Note

Personal Christmas website.

## Add your music

Put your chosen MP3 in `public/music/` and name it exactly `background.mp3`.
The complete path must be `public/music/background.mp3`. The song starts when the visitor clicks **Open**, loops through all five scenes, and fades in gently. There is no sound button. Browsers require that first click before they allow audio playback.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Deploy (Vercel)

```bash
npm i -g vercel
vercel
```

Or push to GitHub and import in Vercel. No env vars needed.
