# ClickBattle

ClickBattle is a fast browser PvP game where teams pull a shared balance bar by pressing A/D in sequence. It runs fully in the browser and uses peer-to-peer networking via WebRTC (PeerJS).

## Features

- 2v2 (or 1v1) tug-of-war gameplay with live balance bar
- Lobby with invite link, team selection, spectators
- Team colors, streaks, CPS stats, and per-player roster
- Nickname storage in localStorage and live sync to all players
- Dark mode toggle and language switch (EN/UA)

## How to Run

1. Open index.html in a modern browser.
2. Click "Create lobby" to host.
3. Share the link with other players.
4. Join teams, press "Start", and play.

> Note: WebRTC requires HTTPS or localhost for reliable connections.

## Controls

- Desktop: A / D keys (press in order)
- Mobile: On-screen A / D buttons

## Gameplay

- Press the highlighted key in sequence.
- Correct inputs build streak and power.
- Team power moves the balance bar; first to reach the threshold wins.
- If no one clicks, the bar returns to center quickly.

## Configuration

Edit game tuning in app.js:

- sequence: key order (default ["A", "D"])
- maxThreshold: win threshold
- sensitivity: balance speed
- idleReturnRate: return-to-center speed
- streakMultiplier: streak bonus
- maxCps: click rate cap

## Tech Stack

- Vanilla HTML/CSS/JS
- PeerJS (WebRTC)

## Local Storage

- clickbattle:nick: your nickname
- clickbattle:theme: dark/light mode
- clickbattle:lang: language
