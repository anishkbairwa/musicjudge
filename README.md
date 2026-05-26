# 🎵 Music Taste Judge

A brutally honest music taste judge that analyzes your Spotify top 50 tracks and tells you exactly what kind of listener you are - with zero sugar coating.

## Features

✨ **Brutally Honest Judgments** - We don't hold back. Your taste is either good, bad, or somewhere in between, and we'll tell you straight up.

📊 **Detailed Analysis**
- Mainstream vs Underground balance
- Artist diversity and obsession detection
- Pop star concentration
- Genre diversity
- Popularity metrics

🎧 **Real Spotify Data** - Analyzes your actual top 50 most-played tracks from Spotify.

🔐 **100% Private** - Zero data storage. We don't save, track, or store any user data. Pure judgment and that's it.

🎨 **Beautiful UI** - Spotify-themed dark mode with smooth animations and detailed breakdowns.

## Judgment Tiers

- **ABSOLUTELY TERRIBLE (0-30)** - "You're basically listening to the Spotify algorithm's playlist"
- **BASIC (30-50)** - "Your taste is as bold as vanilla ice cream"
- **MEH (50-60)** - "Aggressively average"
- **AGGRESSIVELY AVERAGE (60-70)** - "Fine, but forgettable"
- **DECENT BALANCE (70-80)** - "You've found the sweet spot"
- **PRETTY GOOD (80-90)** - "Actually exploring beyond the mainstream"
- **EXCEPTIONAL (90-100)** - "Okay, I'm impressed"

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Spotify App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Copy your **Client ID** and **Client Secret**
4. Set Redirect URI to: `http://localhost:3000/callback`

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
REDIRECT_URI=http://localhost:3000/callback
PORT=3000
```

### 4. Run the Application

**Development Mode (with auto-reload):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

Visit `http://localhost:3000` in your browser.

## How It Works

1. **Authentication**: User connects their Spotify account via OAuth
2. **Data Fetch**: App retrieves user's top 50 most-played tracks
3. **Analysis**: Evaluates multiple factors:
   - Average popularity score
   - Artist diversity
   - Mainstream vs indie balance
   - Pop star concentration
   - Unique artist count
4. **Judgment**: Generates a score (0-100) with verdict and detailed feedback
5. **Results**: Displays score, verdict, stats, and top 10 tracks with popularity metrics

## What We Analyze

### Popularity Score
- If average popularity > 75: -20 points ("You follow the algorithm")
- If average popularity > 60: -10 points ("Pretty mainstream")
- If average popularity < 30: +15 points ("Nice underground taste")

### Artist Diversity
- One artist with > 15 tracks: -15 points ("Obsessed")
- Unique artists > 60% of total: +10 points ("Great diversity")

### Pop Star Concentration
- Pop stars in > 30 tracks: -15 points ("Radio playlist vibes")
- Pop stars in > 15 tracks: -5 points ("Chart influence")

### Verdict Tiers
Score is calculated based on all factors and mapped to one of seven verdict tiers.

## File Structure

```
.
├── server.js              # Main Express server
├── package.json           # Dependencies
├── .env.example           # Environment template
├── README.md              # This file
├── views/
│   ├── index.ejs          # Landing page
│   └── judge.ejs          # Results page
└── public/
    └── styles.css         # All styling
```

## API Endpoints

- `GET /` - Landing page
- `GET /login` - Spotify OAuth login
- `GET /callback` - Spotify OAuth callback
- `GET /judge` - Analyze and judge
- `GET /logout` - Logout

## Technologies

- **Backend**: Node.js + Express
- **Frontend**: EJS templates + CSS
- **API**: Spotify Web API
- **Authentication**: OAuth 2.0

## Disclaimer

This app is for entertainment purposes. We judge music taste, not people. Your musical preferences are valid, even if our algorithm says otherwise. 😄

Music taste is subjective. Our judgments are meant to be fun and sometimes harsh, but remember - listen to what makes you happy!

## License

MIT

## Made with 🎵
