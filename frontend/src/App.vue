<!-- frontend/src/App.vue -->
<template>
  <div id="app">
    <div class="header">
      <h1>Tic-Tac-Toe Game</h1>
      <div class="header-controls">
        <button @click="openSettings" class="control-btn settings-btn" title="Settings">
          ⚙️
        </button>
        <button @click="toggleSound" class="control-btn sound-toggle" :class="{ muted: isSoundMuted }" :title="isSoundMuted ? 'Unmute' : 'Mute'">
          {{ isSoundMuted ? '🔇' : '🔊' }}
        </button>
      </div>
    </div>
    
    <!-- Settings Modal -->
    <SettingsModal 
      v-if="showSettings"
      @close="closeSettings"
    />
    
    <!-- Game Mode Selection -->
    <GameModeSelector 
      v-if="!gameStarted && !showSettings" 
      @game-mode-selected="startGame"
    />
    
    <!-- Game Board -->
    <div v-if="gameStarted && !showSettings" class="game-container">
      <div class="game-info">
        <p class="game-mode">
          <strong>Mode:</strong> 
          {{ gameConfig.mode === 'ai' ? `Single Player vs AI (${gameConfig.difficulty})` : 'Local Multiplayer' }}
        </p>
        <button @click="backToMenu" class="back-btn">Back to Menu</button>
      </div>
      
      <TicTacToeBoard 
        :game-config="gameConfig"
        @game-reset="handleGameReset"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import TicTacToeBoard from './components/TicTacToeBoard.vue';
import GameModeSelector from './components/GameModeSelector.vue';
import SettingsModal from './components/SettingsModal.vue';
import soundManager from './utils/soundManager.js';

const gameStarted = ref(false);
const gameConfig = ref(null);
const isSoundMuted = ref(false);
const showSettings = ref(false);

const startGame = async (config) => {
  await soundManager.resumeAudio();
  soundManager.play('place');
  gameConfig.value = config;
  gameStarted.value = true;
};

const backToMenu = () => {
  soundManager.play('reset');
  gameStarted.value = false;
  gameConfig.value = null;
};

const handleGameReset = () => {
  // Game was reset but stay in same mode
  // The TicTacToeBoard component handles its own reset
};

const openSettings = async () => {
  await soundManager.resumeAudio();
  soundManager.play('click');
  showSettings.value = true;
};

const closeSettings = () => {
  soundManager.play('reset');
  showSettings.value = false;
};

const toggleSound = async () => {
  await soundManager.resumeAudio();
  const wasMuted = soundManager.isMuted;
  isSoundMuted.value = soundManager.toggleMute();
  
  // Force UI update if the mute state didn't change as expected
  if (isSoundMuted.value === wasMuted) {
    isSoundMuted.value = !wasMuted;
  }
};

// Initialize audio when app mounts
onMounted(async () => {
  // Initialize mute state from sound manager
  isSoundMuted.value = soundManager.isMuted;
  
  // Wait for user interaction before starting audio (browser requirement)
  const startAudio = async () => {
    await soundManager.resumeAudio();
    document.removeEventListener('click', startAudio);
    document.removeEventListener('keydown', startAudio);
  };
  
  document.addEventListener('click', startAudio);
  document.addEventListener('keydown', startAudio);
});
</script>

<style>
/* Modern global styles with animations */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

#app {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  padding: 20px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30px;
  margin-bottom: 2rem;
}

#app h1 {
  color: white;
  font-size: 3rem;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  animation: fadeInDown 0.8s ease-out;
  font-weight: 300;
  letter-spacing: 2px;
}

.header-controls {
  display: flex;
  gap: 15px;
  align-items: center;
}

.control-btn {
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  width: 50px;
  height: 50px;
  font-size: 1.5em;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  animation: fadeInDown 0.8s ease-out 0.2s both;
  display: flex;
  align-items: center;
  justify-content: center;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.sound-toggle.muted {
  background: rgba(255, 0, 0, 0.2);
  border-color: rgba(255, 0, 0, 0.3);
}

.settings-btn:hover {
  background: rgba(102, 126, 234, 0.3);
  border-color: rgba(102, 126, 234, 0.5);
}

.game-container {
  max-width: 800px;
  margin: 0 auto;
  animation: fadeInUp 0.6s ease-out 0.2s both;
}

.game-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  flex-wrap: wrap;
  gap: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
}

.game-info:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.game-mode {
  margin: 0;
  font-size: 1.2em;
  color: #2c3e50;
  font-weight: 500;
}

.back-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 25px;
  cursor: pointer;
  font-size: 0.95em;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.back-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  filter: brightness(1.1);
}

.back-btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 10px rgba(102, 126, 234, 0.3);
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translate3d(0, -50px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translate3d(0, 50px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}
</style>