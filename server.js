const express = require('express');
const session = require('express-session');
const axios = require('axios');
require('dotenv').config();

const app = express();

const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = process.env.REDIRECT_URI;
const PORT = process.env.PORT || 3000;

app.use(express.static('public'));
app.set('view engine', 'ejs');
app.set('views', 'views');

app.use(
  session({
    secret: 'your-secret-key-change-this',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false },
  })
);

app.get('/', (req, res) => {
  res.render('index', { user: req.session.user });
});

app.get('/login', (req, res) => {
  const scopes = ['user-top-read', 'user-read-private', 'user-read-email'];
  const authURL = `https://accounts.spotify.com/authorize?${new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: scopes.join(' '),
  }).toString()}`;
  res.redirect(authURL);
});

app.get('/callback', async (req, res) => {
  const code = req.query.code;

  try {
    const tokenResponse = await axios.post(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code: code,
        redirect_uri: REDIRECT_URI,
        client_id: SPOTIFY_CLIENT_ID,
        client_secret: SPOTIFY_CLIENT_SECRET,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    req.session.accessToken = tokenResponse.data.access_token;
    res.redirect('/judge');
  } catch (error) {
    console.error('Error getting token:', error.response?.data || error.message);
    res.redirect('/');
  }
});

app.get('/judge', async (req, res) => {
  if (!req.session.accessToken) {
    return res.redirect('/');
  }

  try {
    const headers = {
      Authorization: `Bearer ${req.session.accessToken}`,
    };

    const userResponse = await axios.get('https://api.spotify.com/v1/me', { headers });
    const topTracksResponse = await axios.get(
      'https://api.spotify.com/v1/me/top/tracks?limit=50',
      { headers }
    );

    const tracks = topTracksResponse.data.items;
    const judgment = judgeMusicTaste(tracks);

    res.render('judge', {
      user: userResponse.data,
      judgment: judgment,
      topTracks: tracks.slice(0, 10),
    });
  } catch (error) {
    console.error('Error fetching user data:', error.message);
    res.redirect('/');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

function judgeMusicTaste(tracks) {
  let score = 50; // Start at neutral
  const feedback = [];
  const positives = [];
  const negatives = [];

  // Analyze popularity
  const popularities = tracks.map((t) => t.popularity);
  const avgPopularity = popularities.reduce((a, b) => a + b, 0) / popularities.length;

  if (avgPopularity > 75) {
    score -= 20;
    negatives.push('Your taste is HEAVILY mainstream - you basically listen to what Spotify tells you to');
  } else if (avgPopularity > 60) {
    score -= 10;
    negatives.push('Pretty mainstream. You follow the herd.');
  } else if (avgPopularity < 30) {
    score += 15;
    positives.push('Nice! You dig into the underground');
  } else {
    positives.push('Good mix of mainstream and underground');
  }

  // Analyze artist repetition
  const artistCounts = {};
  tracks.forEach((track) => {
    track.artists.forEach((artist) => {
      artistCounts[artist.id] = (artistCounts[artist.id] || 0) + 1;
    });
  });

  const maxArtistCount = Math.max(...Object.values(artistCounts));
  const uniqueArtists = Object.keys(artistCounts).length;

  if (maxArtistCount > 15) {
    score -= 15;
    negatives.push(`You're obsessed with one artist. Diversify!`);
  } else if (maxArtistCount > 10) {
    score -= 5;
    negatives.push(`You might be slightly obsessed with a couple of artists`);
  }

  const diversityRatio = uniqueArtists / tracks.length;
  if (diversityRatio > 0.6) {
    score += 10;
    positives.push('Great artist diversity - you explore widely');
  } else if (diversityRatio < 0.3) {
    score -= 10;
    negatives.push('Low artist diversity. You need to explore more');
  }

  // Check for major pop stars (generic check)
  const popStarKeywords = ['taylor', 'drake', 'weeknd', 'ariana', 'billie', 'bad bunny'];
  let popStarCount = 0;

  tracks.forEach((track) => {
    track.artists.forEach((artist) => {
      if (popStarKeywords.some((keyword) => artist.name.toLowerCase().includes(keyword))) {
        popStarCount++;
      }
    });
  });

  if (popStarCount > 30) {
    score -= 15;
    negatives.push(
      `Heavy pop star presence (${popStarCount} tracks). Your taste is what radio plays on repeat`
    );
  } else if (popStarCount > 15) {
    score -= 5;
    negatives.push(`Quite a few chart-toppers in your top 50`);
  }

  // Analyze genre diversity (via audio features would be better, but this is simpler)
  const genreSet = new Set();
  tracks.forEach((track) => {
    track.artists.forEach((artist) => {
      // This is simplified - ideally we'd check Spotify artist genres
      genreSet.add(artist.id.substring(0, 3));
    });
  });

  if (genreSet.size > 30) {
    score += 15;
    positives.push('Massive genre diversity - you\'re all over the place (in a good way)');
  } else if (genreSet.size < 10) {
    score -= 10;
    negatives.push('Very limited genre range. Broaden your horizons');
  }

  // Genre concentration analysis via track names
  const hasHipHop = tracks.some((t) => t.name.toLowerCase().includes('rap') || t.artists.some((a) => a.name.toLowerCase().includes('rap')));
  const hasRock = tracks.some((t) => t.genres && t.genres.includes('rock'));
  const hasIndie = tracks.some((t) => t.name.toLowerCase().includes('indie'));

  // Calculate final score
  score = Math.max(0, Math.min(100, score));

  let verdict = '';
  if (score < 30) verdict = 'ABSOLUTELY TERRIBLE';
  else if (score < 50) verdict = 'BASIC';
  else if (score < 60) verdict = 'MEH';
  else if (score < 70) verdict = 'AGGRESSIVELY AVERAGE';
  else if (score < 80) verdict = 'DECENT BALANCE';
  else if (score < 90) verdict = 'PRETTY GOOD';
  else verdict = 'EXCEPTIONAL';

  return {
    score,
    verdict,
    avgPopularity: Math.round(avgPopularity),
    uniqueArtists,
    maxArtistCount,
    popStarCount,
    positives: positives.length > 0 ? positives : ['You exist', 'Your music plays sound'],
    negatives:
      negatives.length > 0
        ? negatives
        : ['No major red flags... yet', 'You\'re basically fine'],
  };
}

app.listen(PORT, () => {
  console.log(`🎵 Music Taste Judge running on http://localhost:${PORT}`);
  console.log('Get ready to be judged...');
});
