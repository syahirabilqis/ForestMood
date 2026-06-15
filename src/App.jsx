import React, { useState, useEffect, useRef } from 'react';

function App() {
  // Main states
  const [mood, setMood] = useState('calm');
  const [condition, setCondition] = useState(80);
  const [energy, setEnergy] = useState(60);
  const [timeOfDay, setTimeOfDay] = useState('siang'); // pagi, siang, sore, malam
  const [actionCount, setActionCount] = useState(0);
  const [calmMode, setCalmMode] = useState(false);
  const [logs, setLogs] = useState([
    { text: 'Hutan berada dalam kondisi awal yang seimbang.', time: 'Sekarang', type: 'calm' }
  ]);

  // Sprite display states (shows items on forest card)
  const [activeSprite, setActiveSprite] = useState(null); // 'deer', 'apple', 'mushrooms', 'rainbow'

  // Exploration checklist discoveries
  const [discoveries, setDiscoveries] = useState({
    deer: false,
    owl: false,
    leaf: false,
    apple: false,
    mushrooms: false,
    rainbow: false,
    spirit: false,
    lantern: false
  });

  // Keep track of user activity for idle detection
  const [lastActivity, setLastActivity] = useState(Date.now());
  const idleTimerRef = useRef(null);

  const moods = [
    { id: 'sunny', label: 'Sunny', emoji: '☀️' },
    { id: 'rainy', label: 'Rainy', emoji: '🌧️' },
    { id: 'cloudy', label: 'Cloudy', emoji: '☁️' },
    { id: 'windy', label: 'Windy', emoji: '💨' },
    { id: 'night', label: 'Night', emoji: '🌙' }
  ];

  const moodDetails = {
    calm: {
      emoji: '🌲',
      status: 'Calm Forest',
      text: 'Hutan beristirahat dalam keheningan alaminya. Angin sepoi-sepoi bertiup di sela pepohonan.',
      treeColors: { back: '#2d5e39', mid: '#1f4427', front: '#132c18' }
    },
    sunny: {
      emoji: '☀️',
      status: 'Bright & Warm',
      text: 'Hutan terasa cerah dan hangat. Sinar matahari menyinari kanopi dan memulihkan stamina pohon.',
      treeColors: { back: '#5a6825', mid: '#3c4a14', front: '#223005' }
    },
    rainy: {
      emoji: '🌧️',
      status: 'Quiet Rain',
      text: 'Rintik hujan menenangkan seisi hutan. Tanah basah menyerap kelembapan dan memulihkan cadangan air.',
      treeColors: { back: '#2b3d4f', mid: '#1d2c3c', front: '#0f1b29' }
    },
    cloudy: {
      emoji: '☁️',
      status: 'Misty Fog',
      text: 'Kabut tebal menyelimuti puncak pohon pinus. Hutan terasa sunyi, sejuk, dan misterius.',
      treeColors: { back: '#47565c', mid: '#323e43', front: '#1e262a' }
    },
    windy: {
      emoji: '💨',
      status: 'Swirling Winds',
      text: 'Angin kencang berembus menggoyangkan dahan. Daun bergesekan menciptakan suara gemuruh.',
      treeColors: { back: '#214342', mid: '#142d2c', front: '#081615' }
    },
    night: {
      emoji: '🌙',
      status: 'Starry Night',
      text: 'Kanopi malam dihiasi bintang-bintang. Hutan beristirahat dan memulihkan energi dalam kegelapan.',
      treeColors: { back: '#122646', mid: '#08162e', front: '#030a1c' }
    }
  };

  const activeDetails = moodDetails[mood] || moodDetails.calm;

  // Day progression cycle translations
  const dayLabels = {
    pagi: 'Pagi 🌅',
    siang: 'Siang ☀️',
    sore: 'Sore 🌇',
    malam: 'Malam 🌙'
  };

  // Helper to append log entries
  const addLog = (text, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    setLogs((prev) => [{ text, time: timestamp, type }, ...prev].slice(0, 15));
  };

  // Progress day and count actions
  const registerAction = () => {
    setLastActivity(Date.now()); // Reset idle state on action
    setActionCount((prev) => {
      const next = prev + 1;
      if (next >= 3) {
        cycleTimeOfDay();
        return 0;
      }
      return next;
    });
  };

  const cycleTimeOfDay = () => {
    const cycles = ['pagi', 'siang', 'sore', 'malam'];
    setTimeOfDay((current) => {
      const index = cycles.indexOf(current);
      const nextIndex = (index + 1) % cycles.length;
      const nextTime = cycles[nextIndex];
      addLog(`Waktu berjalan... Hutan memasuki kondisi ${dayLabels[nextTime]}`, 'info');
      return nextTime;
    });
  };

  // Adjust stats with safety caps
  const updateStats = (condDelta, energyDelta) => {
    setCondition((c) => Math.max(0, Math.min(100, c + condDelta)));
    setEnergy((e) => Math.max(0, Math.min(100, e + energyDelta)));
  };

  // Trigger weather mood switch
  const handleMoodSelect = (moodId) => {
    setMood(moodId);
    registerAction();

    // Weather impact formulas
    switch (moodId) {
      case 'sunny':
        updateStats(6, -4);
        addLog('Cuaca berubah cerah. Stamina hutan meningkat, energi menguap sedikit.', 'sunny');
        break;
      case 'rainy':
        updateStats(-3, 8);
        addLog('Hujan mulai turun. Kelembapan tinggi memulihkan energi air tanah.', 'rainy');
        break;
      case 'cloudy':
        updateStats(2, 2);
        addLog('Awan mendung menyelimuti hutan secara tenang dan merata.', 'cloudy');
        break;
      case 'windy':
        // Fluctuation effect: randomized value
        const fluctuation = Math.floor(Math.random() * 9) - 4; // -4 to +4
        updateStats(fluctuation, -5);
        addLog(`Angin bertiup kencang. Kondisi berfluktuasi (${fluctuation > 0 ? '+' : ''}${fluctuation}), energi menurun.`, 'windy');
        break;
      case 'night':
        updateStats(-1, 7);
        addLog('Malam tiba. Hutan memulihkan energinya dalam kesunyian.', 'night');
        break;
      default:
        break;
    }
  };

  // Reset to default Calm Forest
  const handleReset = () => {
    setMood('calm');
    setCondition(80);
    setEnergy(60);
    setActiveSprite(null);
    setLastActivity(Date.now());
    addLog('Hutan dikembalikan ke kondisi seimbang dan tenang.', 'calm');
  };

  // Explore Forest Trigger
  const handleExplore = () => {
    registerAction();

    const events = [
      {
        text: 'Seekor Rusa (🦌) muncul melompat di sela pepohonan!',
        condition: 8, energy: -4, sprite: 'deer', key: 'deer', name: 'Rusa Hutan 🦌'
      },
      {
        text: 'Sebuah Apel merah manis (🍎) jatuh dari dahan pohon!',
        condition: 4, energy: 10, sprite: 'apple', key: 'apple', name: 'Apel Hutan 🍎'
      },
      {
        text: 'Jamur bersinar ajaib (🍄) tumbuh subur di bawah lumut basah!',
        condition: 6, energy: 6, sprite: 'mushrooms', key: 'mushrooms', name: 'Jamur Ajaib 🍄'
      },
      {
        text: 'Pelangi ganda (🌈) yang indah melengkung di atas langit hutan!',
        condition: 12, energy: 12, sprite: 'rainbow', key: 'rainbow', name: 'Pelangi Ganda 🌈'
      },
      {
        text: 'Kamu menemukan sehelai Daun Emas (🍁) yang sangat langka berguguran!',
        condition: 5, energy: 2, key: 'leaf', name: 'Daun Emas 🍁'
      },
      {
        text: 'Seekor Burung Hantu bijak (🦉) hinggap memandangmu dari pohon.',
        condition: 8, energy: 0, key: 'owl', name: 'Burung Hantu Bijak 🦉'
      },
      {
        text: 'Roh Pelindung Hutan (👻) menampakkan diri membawa berkat kedamaian!',
        condition: 18, energy: 15, key: 'spirit', name: 'Roh Hutan 👻'
      },
      {
        text: 'Kamu menemukan Lentera Kunang-kunang (🏮) antik yang bersinar redup.',
        condition: 2, energy: 14, key: 'lantern', name: 'Lentera Kuno 🏮'
      }
    ];

    const randomEvent = events[Math.floor(Math.random() * events.length)];
    updateStats(randomEvent.condition, randomEvent.energy);
    addLog(randomEvent.text, 'event');

    // Spawn visual sprite on canvas for 5 seconds
    if (randomEvent.sprite) {
      setActiveSprite(randomEvent.sprite);
      setTimeout(() => {
        setActiveSprite((current) => current === randomEvent.sprite ? null : current);
      }, 5000);
    }

    // Add to discovered collections
    setDiscoveries((prev) => ({
      ...prev,
      [randomEvent.key]: true
    }));
  };

  // Ambient automatic events when user is idle
  useEffect(() => {
    if (calmMode) return; // Disable idle auto-events in calm mode

    const interval = setInterval(() => {
      const timeSinceLastAction = Date.now() - lastActivity;
      if (timeSinceLastAction >= 8000) {
        const ambientMessages = [
          'Angin sepoi-sepoi menyapa ranting-ranting pohon pinus.',
          'Kicauan burung nuri terdengar merdu dari kejauhan.',
          'Daun kering melayang turun ke tanah hutan secara lembut.',
          'Keheningan meredakan ketegangan di seluruh ekosistem.',
          'Seekor tupai kecil melintas cepat melompati semak belukar.'
        ];
        const randomMsg = ambientMessages[Math.floor(Math.random() * ambientMessages.length)];
        addLog(`[Ambient] ${randomMsg}`, 'ambient');
        updateStats(1, 1);
        setLastActivity(Date.now()); // Reset activity timer
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [lastActivity, calmMode]);

  // Set up rain drops structure
  const [rainDrops, setRainDrops] = useState([]);
  // Set up fireflies structure
  const [fireflies, setFireflies] = useState([]);

  useEffect(() => {
    // Generate rain particles
    const drops = Array.from({ length: 35 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 0.8}s`,
      duration: `${0.6 + Math.random() * 0.4}s`
    }));
    setRainDrops(drops);

    // Generate firefly particles
    const flies = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      left: `${5 + Math.random() * 90}%`,
      top: `${20 + Math.random() * 60}%`,
      delay: `${Math.random() * 5}s`,
      duration: `${4 + Math.random() * 4}s`
    }));
    setFireflies(flies);
  }, []);

  return (
    <div className="app-container">
      {/* Background atmosphere transition wrapper */}
      <div className={`forest-bg bg-${mood}`} />

      <header className="app-header">
        <h1 className="app-title">Forest Weather Mood</h1>
        <p className="app-subtitle">Ekosistem hutan digital interaktif yang merespon suasana hatimu</p>
      </header>

      {/* Stats HUD & Toggle Panel */}
      <div className="dashboard-panel">
        <div className="stats-container">
          <div className="stat-bar-group">
            <div className="stat-label-row">
              <span>Stamina Hutan</span>
              <span className="stat-value">{condition}%</span>
            </div>
            <div className="stat-track">
              <div className="stat-fill fill-condition" style={{ width: `${condition}%` }} />
            </div>
          </div>

          <div className="stat-bar-group">
            <div className="stat-label-row">
              <span>Cadangan Energi</span>
              <span className="stat-value">{energy}%</span>
            </div>
            <div className="stat-track">
              <div className="stat-fill fill-energy" style={{ width: `${energy}%` }} />
            </div>
          </div>
        </div>

        <div className="day-badge" title="Waktu saat ini di dalam hutan">
          {dayLabels[timeOfDay]}
        </div>

        <div className="controls-toggle">
          <button
            onClick={() => setCalmMode(!calmMode)}
            className={`toggle-btn ${calmMode ? 'active-calm' : ''}`}
            title="Reduksi animasi berat dan matikan event otomatis"
          >
            {calmMode ? '🌸 Calm Mode: ON' : '✨ Calm Mode: OFF'}
          </button>
        </div>
      </div>

      {/* Main Forest Card Container */}
      <div className={`forest-card theme-${mood} ${calmMode ? 'calm-mode' : ''}`}>
        
        {/* Day Progression Color Overlay filter */}
        <div className={`day-overlay overlay-${timeOfDay}`} />

        {/* Weather Emoji */}
        <div className="forest-emoji">
          {activeDetails.emoji}
        </div>

        {/* Dynamic weather effects overlays */}
        {mood === 'sunny' && <div className="sunbeam-overlay" />}

        {mood === 'rainy' && (
          <div className="rain-container">
            {rainDrops.map((drop) => (
              <div
                key={drop.id}
                className="rain-drop"
                style={{
                  left: drop.left,
                  animationDelay: drop.delay,
                  animationDuration: drop.duration
                }}
              />
            ))}
          </div>
        )}

        {mood === 'cloudy' && (
          <div className="fog-container">
            <div className="fog-layer fog1" />
            <div className="fog-layer fog2" />
          </div>
        )}

        {mood === 'windy' && (
          <div className="wind-container">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="wind-streak"
                style={{
                  top: `${15 + i * 10}%`,
                  animationDelay: `${i * 0.25}s`,
                  animationDuration: `${1 + Math.random() * 1}s`,
                  width: `${100 + Math.random() * 150}px`
                }}
              />
            ))}
          </div>
        )}

        {mood === 'night' && (
          <div className="firefly-container">
            {fireflies.map((fly) => (
              <div
                key={fly.id}
                className="firefly"
                style={{
                  left: fly.left,
                  top: fly.top,
                  animationDelay: fly.delay,
                  animationDuration: fly.duration
                }}
              />
            ))}
          </div>
        )}

        {/* Interactive Event Sprite Overlays (Visible inside the forest card) */}
        {activeSprite === 'deer' && (
          <div className="sprite-deer" title="Seekor rusa liar sedang merumput!">🦌</div>
        )}

        {activeSprite === 'apple' && (
          <div className="sprite-apple" title="Sebuah apel jatuh dari pohon!">🍎</div>
        )}

        {activeSprite === 'mushrooms' && (
          <div className="sprite-mushrooms">
            <div className="sprite-mushroom" style={{ animationDelay: '0s' }}>🍄</div>
            <div className="sprite-mushroom" style={{ animationDelay: '0.15s' }}>🍄</div>
          </div>
        )}

        {activeSprite === 'rainbow' && (
          <div className="sprite-rainbow" />
        )}

        {/* Dynamic Color-Shifting Layered Vector Pine Trees */}
        <div className="forest-layers">
          {/* Back Trees SVG Layer */}
          <svg className="forest-svg tree-layer-back" viewBox="0 0 500 200" preserveAspectRatio="none" style={{ fill: activeDetails.treeColors.back }}>
            <polygon points="10,200 40,80 70,200" />
            <polygon points="50,200 85,90 120,200" />
            <polygon points="100,200 130,110 160,200" />
            <polygon points="140,200 180,70 220,200" />
            <polygon points="200,200 235,95 270,200" />
            <polygon points="250,200 290,65 330,200" />
            <polygon points="310,200 345,105 380,200" />
            <polygon points="360,200 395,85 430,200" />
            <polygon points="410,200 450,115 490,200" />
            <polygon points="460,200 485,90 510,200" />
          </svg>

          {/* Midground Trees SVG Layer */}
          <svg className="forest-svg tree-layer-mid" viewBox="0 0 500 200" preserveAspectRatio="none" style={{ fill: activeDetails.treeColors.mid, opacity: 0.9 }}>
            <polygon points="-20,200 20,110 60,200" />
            <polygon points="30,200 70,120 110,200" />
            <polygon points="80,200 125,100 170,200" />
            <polygon points="150,200 195,125 240,200" />
            <polygon points="220,200 265,110 310,200" />
            <polygon points="290,200 335,130 380,200" />
            <polygon points="350,200 390,105 430,200" />
            <polygon points="410,200 455,125 500,200" />
          </svg>

          {/* Foreground Trees SVG Layer */}
          <svg className="forest-svg tree-layer-front" viewBox="0 0 500 200" preserveAspectRatio="none" style={{ fill: activeDetails.treeColors.front }}>
            <polygon points="-50,200 10,140 70,200" />
            <polygon points="45,200 95,135 145,200" />
            <polygon points="120,200 175,150 230,200" />
            <polygon points="200,200 260,130 320,200" />
            <polygon points="290,200 350,145 410,200" />
            <polygon points="380,200 440,135 500,200" />
            <polygon points="470,200 520,150 570,200" />
          </svg>
        </div>

        {/* Forest Status Box overlay */}
        <div className="forest-description-container">
          <h2 className={`forest-status status-${mood}`}>
            {activeDetails.status}
          </h2>
          <p className="forest-text">
            {activeDetails.text}
          </p>
        </div>
      </div>

      {/* Control Panel: Buttons & Exploration */}
      <div className="control-panel">
        {/* Weather mood selectors */}
        <div className="mood-buttons">
          {moods.map((m) => (
            <button
              key={m.id}
              onClick={() => handleMoodSelect(m.id)}
              className={`mood-btn ${mood === m.id ? `active-${m.id}` : ''}`}
            >
              <span>{m.emoji}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Interaction row */}
        <div className="explore-row">
          <button onClick={handleExplore} className="explore-btn" title="Jelajahi hutan untuk menemukan kejadian acak!">
            🔍 Jelajahi Hutan (Explore)
          </button>

          {(mood !== 'calm' || condition !== 80 || energy !== 60) && (
            <button onClick={handleReset} className="calm-btn" title="Kembalikan kondisi awal hutan">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 3v5h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Tenangkan Hutan
            </button>
          )}
        </div>
      </div>

      {/* Discovery Collections Shelf */}
      <div className="discoveries-shelf">
        <div className="discoveries-title">Koleksi Penemuan Hutan</div>
        <div className="discoveries-grid">
          <div className={`discovery-chip ${discoveries.deer ? 'discovered' : ''}`}>
            {discoveries.deer ? '🦌 Rusa Hutan' : '❓ Terkunci'}
          </div>
          <div className={`discovery-chip ${discoveries.apple ? 'discovered' : ''}`}>
            {discoveries.apple ? '🍎 Apel Merah' : '❓ Terkunci'}
          </div>
          <div className={`discovery-chip ${discoveries.mushrooms ? 'discovered' : ''}`}>
            {discoveries.mushrooms ? '🍄 Jamur Ajaib' : '❓ Terkunci'}
          </div>
          <div className={`discovery-chip ${discoveries.rainbow ? 'discovered' : ''}`}>
            {discoveries.rainbow ? '🌈 Pelangi Ganda' : '❓ Terkunci'}
          </div>
          <div className={`discovery-chip ${discoveries.leaf ? 'discovered' : ''}`}>
            {discoveries.leaf ? '🍁 Daun Emas' : '❓ Terkunci'}
          </div>
          <div className={`discovery-chip ${discoveries.owl ? 'discovered' : ''}`}>
            {discoveries.owl ? '🦉 Burung Hantu' : '❓ Terkunci'}
          </div>
          <div className={`discovery-chip ${discoveries.spirit ? 'discovered' : ''}`}>
            {discoveries.spirit ? '👻 Roh Hutan' : '❓ Terkunci'}
          </div>
          <div className={`discovery-chip ${discoveries.lantern ? 'discovered' : ''}`}>
            {discoveries.lantern ? '🏮 Lentera Kuno' : '❓ Terkunci'}
          </div>
        </div>
      </div>

      {/* Event Logs Box */}
      <div className="event-log-container">
        <div className="event-log-header">
          <span>Log Aktivitas Hutan</span>
          <span style={{ fontSize: '0.72rem', opacity: 0.6 }}>Catatan kejadian aktual</span>
        </div>
        <div className="event-log-list">
          {logs.map((log, index) => (
            <div key={index} className={`event-log-item log-${log.type}`}>
              <span>{log.text}</span>
              <span className="event-log-time">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
