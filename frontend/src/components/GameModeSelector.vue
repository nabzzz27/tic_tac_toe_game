<!-- frontend/src/components/GameModeSelector.vue -->
<template>
  <div class="game-mode-selector">
    <h2>Select Game Mode</h2>
    
    <div class="mode-options">
      <div class="mode-card" @click="selectMode('local')" :class="{ active: selectedMode === 'local' }">
        <h3>Local Multiplayer</h3>
        <p>Two players on the same device</p>
      </div>
      
      <div class="mode-card" @click="selectMode('ai')" :class="{ active: selectedMode === 'ai' }">
        <h3>Single Player vs AI</h3>
        <p>Play against computer opponent</p>
      </div>
    </div>
    
    <!-- AI Difficulty Selection (only shown when AI mode is selected) -->
    <div v-if="selectedMode === 'ai'" class="difficulty-selector">
      <h3>Select Difficulty</h3>
      <div class="difficulty-options">
        <button 
          v-for="difficulty in difficulties" 
          :key="difficulty.value"
          @click="selectDifficulty(difficulty.value)"
          :class="{ active: selectedDifficulty === difficulty.value }"
          class="difficulty-btn"
        >
          <strong>{{ difficulty.name }}</strong>
          <span class="difficulty-description">{{ difficulty.description }}</span>
        </button>
      </div>
    </div>
    
    <!-- Start Game Button -->
    <button 
      v-if="canStartGame" 
      @click="startGame"
      class="start-game-btn"
    >
      Start Game
    </button>
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import soundManager from '../utils/soundManager.js';

export default {
  emits: ['game-mode-selected'],
  
  setup(props, { emit }) {
    const selectedMode = ref(null);
    const selectedDifficulty = ref(null);
    
    const difficulties = [
      {
        value: 'easy',
        name: 'Easy',
        description: 'AI makes random moves'
      },
      {
        value: 'medium',
        name: 'Medium',
        description: 'AI tries to win and block you'
      },
      {
        value: 'hard',
        name: 'Hard',
        description: 'AI plays perfectly using Minimax'
      }
    ];
    
    const canStartGame = computed(() => {
      if (selectedMode.value === 'local') {
        return true;
      }
      if (selectedMode.value === 'ai' && selectedDifficulty.value) {
        return true;
      }
      return false;
    });
    
    const selectMode = async (mode) => {
      await soundManager.resumeAudio();
      soundManager.play('click');
      selectedMode.value = mode;
      selectedDifficulty.value = null; // Reset difficulty when changing mode
    };
    
    const selectDifficulty = async (difficulty) => {
      await soundManager.resumeAudio();
      soundManager.play('click');
      selectedDifficulty.value = difficulty;
    };
    
    const startGame = () => {
      // Don't play sound here - let App.vue handle it
      const gameConfig = {
        mode: selectedMode.value,
        difficulty: selectedDifficulty.value
      };
      
      emit('game-mode-selected', gameConfig);
    };
    
    return {
      selectedMode,
      selectedDifficulty,
      difficulties,
      canStartGame,
      selectMode,
      selectDifficulty,
      startGame
    };
  }
};
</script>

<style scoped>
.game-mode-selector {
  max-width: 700px;
  margin: 0 auto;
  padding: 30px;
  animation: fadeInScale 0.6s ease-out;
}

.game-mode-selector h2 {
  color: white;
  font-size: 2.5rem;
  margin-bottom: 2rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  font-weight: 300;
  letter-spacing: 1px;
}

.mode-options {
  display: flex;
  gap: 25px;
  margin: 30px 0;
  justify-content: center;
  flex-wrap: wrap;
}

.mode-card {
  background: rgba(255, 255, 255, 0.95);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  padding: 30px 25px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  min-width: 220px;
  text-align: center;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
  animation: slideInUp 0.6s ease-out;
}

.mode-card:nth-child(2) {
  animation-delay: 0.1s;
}

.mode-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.mode-card:hover::before {
  left: 100%;
}

.mode-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.2);
  border-color: rgba(102, 126, 234, 0.5);
}

.mode-card.active {
  transform: translateY(-5px) scale(1.05);
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  box-shadow: 0 12px 40px rgba(102, 126, 234, 0.3);
}

.mode-card h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-size: 1.4em;
  font-weight: 600;
}

.mode-card p {
  margin: 0;
  color: #5a6c7d;
  font-size: 0.95em;
  line-height: 1.4;
}

.difficulty-selector {
  margin: 40px 0;
  padding: 30px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: slideInUp 0.6s ease-out 0.2s both;
}

.difficulty-selector h3 {
  margin-top: 0;
  text-align: center;
  color: #2c3e50;
  font-size: 1.6em;
  font-weight: 500;
  margin-bottom: 25px;
}

.difficulty-options {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.difficulty-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 25px;
  border: 2px solid rgba(102, 126, 234, 0.2);
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  min-width: 160px;
  position: relative;
  overflow: hidden;
}

.difficulty-btn::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 3px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transform: scaleX(0);
  transition: transform 0.3s ease;
}

.difficulty-btn:hover::after {
  transform: scaleX(1);
}

.difficulty-btn:hover {
  transform: translateY(-3px);
  border-color: #667eea;
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
  background: rgba(255, 255, 255, 1);
}

.difficulty-btn.active {
  transform: translateY(-3px);
  border-color: #667eea;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
}

.difficulty-btn.active::after {
  transform: scaleX(1);
}

.difficulty-btn strong {
  margin-bottom: 8px;
  color: #2c3e50;
  font-size: 1.1em;
}

.difficulty-description {
  font-size: 0.88em;
  color: #5a6c7d;
  text-align: center;
  line-height: 1.4;
}

.start-game-btn {
  display: block;
  margin: 40px auto 0;
  padding: 18px 50px;
  font-size: 1.3em;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 30px;
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
  text-transform: uppercase;
  letter-spacing: 2px;
  position: relative;
  overflow: hidden;
  animation: bounceIn 0.6s ease-out 0.4s both;
}

.start-game-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: left 0.5s;
}

.start-game-btn:hover::before {
  left: 100%;
}

.start-game-btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
  filter: brightness(1.1);
}

.start-game-btn:active {
  transform: translateY(-1px) scale(1.02);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bounceIn {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  50% {
    opacity: 1;
    transform: scale(1.05);
  }
  70% {
    transform: scale(0.9);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
