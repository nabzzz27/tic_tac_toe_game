# Tic-Tac-Toe Game

A modern, browser-based Tic-Tac-Toe game with AI opponents, stunning visual effects, and immersive audio experience. Built with Vue.js 3 frontend and Python Flask backend.

> **Note**: This is a pure vibecode project - built live through pair programming with AI assistance. While functional and feature-complete, there are some known bugs and areas for improvement documented below.

## Features

### Game Modes
- **Local Multiplayer**: Two players on the same device
- **Single Player vs AI**: Challenge computer opponents with three difficulty levels

### AI Opponents
- **Easy**: Random move selection - perfect for beginners
- **Medium**: Strategic play with winning/blocking logic - good challenge
- **Hard**: Unbeatable Minimax algorithm - ultimate challenge

### User Experience
- Beautiful, responsive interface with gradient backgrounds
- Stunning glass-morphism design effects
- Smooth X/O placement animations with rotation effects
- Move highlighting and visual feedback
- Immersive background music and sound effects
- Independent volume controls for music and sound effects
- Settings panel with mute functionality
- High-contrast symbols with text shadows for visibility
- Mobile-friendly responsive design

## Getting Started

### Prerequisites
- Python 3.x
- Node.js and npm
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tic_tac_toe
   ```

2. **Set up the backend**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate  # Windows
   # source .venv/bin/activate  # Mac/Linux
   pip install -r requirements.txt
   ```

3. **Set up the frontend**
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   .venv\Scripts\activate  # Windows
   # source .venv/bin/activate  # Mac/Linux
   python src/main.py
   ```
   Backend will run on `http://localhost:5000`

2. **Start the frontend server** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

3. **Open your browser** and navigate to `http://localhost:5173`

**Note**: Due to browser autoplay policies, audio will not work until you click anywhere on the page after loading.

## Architecture

### Tech Stack
- **Frontend**: Vue.js 3, Vite, Web Audio API
- **Backend**: Python Flask, Flask-SocketIO
- **Database**: SQLite (prepared for future online multiplayer)
- **Communication**: REST API for AI moves, WebSocket ready
- **Audio**: Procedural sound generation using Web Audio API
- **Styling**: CSS3 with advanced animations and glass-morphism effects

### Project Structure
```
tic_tac_toe/
├── backend/                          # Python Flask backend
│   ├── src/
│   │   ├── main.py                   # Flask app with AI API endpoint
│   │   └── ai_service.py             # AI algorithms (Easy/Medium/Hard)
│   └── requirements.txt              # Python dependencies
├── frontend/                         # Vue.js 3 frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── GameModeSelector.vue  # Animated mode selection screen
│   │   │   ├── SettingsModal.vue     # Audio settings with volume controls
│   │   │   └── TicTacToeBoard.vue    # Main game board with animations
│   │   ├── utils/
│   │   │   └── soundManager.js       # Web Audio API sound system
│   │   ├── App.vue                   # Root component with gradient background
│   │   └── main.js                   # Vue application entry point
│   ├── public/
│   │   └── favicon.ico               # Game icon
│   ├── package.json                  # Node.js dependencies & scripts
│   ├── vite.config.js                # Vite build configuration
│   ├── eslint.config.js              # Code linting rules
│   └── jsconfig.json                 # JavaScript project configuration
└── README.md                         # Project documentation
```

## AI Implementation

### Easy AI
- Random move selection from available positions
- No strategic thinking
- Great for beginners learning the game

### Medium AI
- Immediate win detection and execution
- Blocks opponent's winning moves
- Prefers center and corner positions
- Falls back to random moves for other situations

### Hard AI
- Implements Minimax algorithm with alpha-beta optimization
- Plays perfectly - will never lose
- Always aims for win or draw
- Provides the ultimate challenge

## Development Status

### Completed Features
- [x] Game board with glass-morphism effects
- [x] Local multiplayer mode
- [x] AI opponent with three difficulty levels (Easy/Medium/Hard)
- [x] Beautiful animated game mode selector
- [x] Stunning visual effects and animations
- [x] Smooth X/O placement animations with rotation
- [x] High-contrast symbols with white outlines
- [x] Background music with chord progressions
- [x] Sound effects for all interactions
- [x] Settings panel with volume controls
- [x] Independent music and sound effect volume sliders
- [x] Mute functionality with visual feedback
- [x] Winning line highlighting with golden glow
- [x] Modern reset button with rotation animation
- [x] Responsive design for all screen sizes
- [x] Error handling and audio fallbacks

### Planned Features (Phase 2)
- [ ] Online multiplayer with real-time synchronization
- [ ] Game room creation with shareable links
- [ ] WebSocket communication for live updates
- [ ] Player lobby system
- [ ] Game history and statistics
- [ ] Player profiles and achievements
- [ ] Tournament mode
- [ ] Custom themes and color schemes

## API Endpoints

### POST `/api/ai-move`
Get AI move for current board state.

**Request:**
```json
{
  "board": [null, "X", null, null, "O", null, null, null, null],
  "difficulty": "medium",
  "aiSymbol": "O"
}
```

**Response:**
```json
{
  "move": 6,
  "difficulty": "medium",
  "aiSymbol": "O"
}
```

## Known Issues & Improvements

### Bugs
- **Audio Initialization**: Audio will not play when first launching or refreshing the site until the user clicks anywhere on the screen (browser autoplay policy limitation)
- **Volume Control Sync**: Occasional desync between UI volume sliders and actual audio levels requiring page refresh

### Potential Improvements
- **AI Difficulty Algorithms**: 
  - Medium AI could be more strategic with corner and edge prioritization
  - Hard AI minimax could be optimized with alpha-beta pruning for better performance
  - Add adaptive difficulty that learns from player patterns
- **Audio System**: 
  - Add more varied sound effects and musical themes
  - Implement audio context persistence across page refreshes
  - Add sound effect previews in settings
- **Visual Enhancements**:
  - Add particle effects for winning combinations
  - Implement smooth theme transitions
  - Add celebration animations for victories
- **Accessibility**: 
  - Add keyboard navigation support
  - Implement screen reader compatibility
  - Add colorblind-friendly symbol options

## Development Notes

This project was built as a **pure vibecode experience** - developed live through iterative pair programming with AI assistance. The development process focused on:

- **Rapid prototyping** and immediate visual feedback
- **Feature-driven development** with real-time testing
- **Aesthetic-first approach** prioritizing user experience
- **Problem-solving in real-time** as issues arose

## Design Principles

- **Iterative Development**: Build function by function, working incrementally
- **Clean Code**: Modular, maintainable, and well-documented
- **User Experience**: Smooth animations, clear feedback, intuitive interface
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Error Resilience**: Graceful handling of network issues and edge cases
- **Audio-Visual Polish**: Immersive experience with professional sound design

## License

This project is open source and available under the [MIT License](LICENSE).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

*Built with love using Vue.js and Python Flask | A Pure Vibecode Project 🎮*

---

## Vibecode Development

This project represents the power of **live collaborative coding** between human creativity and AI assistance. Every feature, animation, and interaction was crafted in real-time, showcasing how modern development can be both rapid and polished.

**Key Development Highlights:**
- ⚡ Real-time problem solving and feature implementation
- 🎨 Aesthetic-driven development with immediate visual feedback  
- 🎵 Custom audio system built from scratch using Web Audio API
- ✨ Advanced CSS animations and glass-morphism effects
- 🤖 Three-tier AI system with different strategic approaches
- 📱 Responsive design tested across multiple devices
- 🔧 Iterative debugging and enhancement process

The result is a fully functional, visually stunning tic-tac-toe game that demonstrates what's possible when combining human insight with AI capabilities in a vibecode environment.
