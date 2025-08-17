<!-- frontend/src/components/TicTacToeBoard.vue -->
<template>
  <div class="game-board-container">
    <!-- Game Board -->
    <div class="tic-tac-toe-board" :class="{ disabled: aiThinking || gameEnded }">
      <!-- Render 9 cells here -->
      <div
        v-for="(cell, index) in board"
        :key="index"
        class="cell"
        :class="{ 
          'recent-move': recentMoveIndex === index,
          'ai-move': lastMoveWasAI && recentMoveIndex === index,
          'has-content': cell !== null,
          'winning-cell': winningCells.includes(index)
        }"
        @click="handleCellClick(index)"
        @mouseenter="handleCellHover(index)"
      >
        <div 
          v-if="cell" 
          class="cell-content"
          :class="{
            'animate-in': recentMoveIndex === index,
            'is-x': cell === 'X',
            'is-o': cell === 'O'
          }"
        >
          {{ cell }}
        </div>
      </div>
    </div>
    
    <!-- Game Status -->
    <p class="status">{{ statusMessage }}</p>
    
    <!-- Game Controls -->
    <div class="game-controls">
      <button @click="resetGame" class="control-btn reset-btn">
        <span class="reset-icon">🔄</span>
        <span class="reset-text">New Game</span>
      </button>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, nextTick, onMounted } from 'vue';
import soundManager from '../utils/soundManager.js';

export default {
  props: {
    gameConfig: {
      type: Object,
      required: true
    }
  },
  
  emits: ['game-reset'],
  
  setup(props, { emit }) {
    // Reactive state for the board (e.g., an array of 9 empty strings)
    const board = ref(Array(9).fill(null)); // null, 'X', or 'O'
    const currentPlayer = ref('X');
    const gameEnded = ref(false);
    const winner = ref(null);
    
    // AI-related state
    const aiThinking = ref(false);
    const recentMoveIndex = ref(null);
    const lastMoveWasAI = ref(false);
    const winningCells = ref([]);
    
    // Game configuration
    const isAIMode = computed(() => props.gameConfig?.mode === 'ai');
    const aiDifficulty = computed(() => props.gameConfig?.difficulty || 'medium');
    const humanPlayer = ref('X'); // Human is always X
    const aiPlayer = ref('O');    // AI is always O

    // Computed property for status message
    const statusMessage = computed(() => {
      if (aiThinking.value) {
        return `AI is thinking...`;
      } else if (winner.value) {
        if (isAIMode.value) {
          return winner.value === humanPlayer.value ? 'You Win!' : 'AI Wins!';
        } else {
          return `${winner.value} wins!`;
        }
      } else if (gameEnded.value) {
        return 'It\'s a Draw!';
      } else {
        if (isAIMode.value) {
          return currentPlayer.value === humanPlayer.value ? 'Your turn' : `AI's turn`;
        } else {
          return `Current Player: ${currentPlayer.value}`;
        }
      }
    });
    
    // Computed property for AI thinking message
    const thinkingMessage = computed(() => {
      const messages = {
        easy: 'AI is choosing randomly...',
        medium: 'AI is planning strategy...',
        hard: 'AI is calculating optimal move...'
      };
      return messages[aiDifficulty.value] || 'AI is thinking...';
    });

    // Function to handle cell clicks
    const handleCellClick = (index) => {
      // Prevent clicks during AI thinking, game ended, or not human's turn in AI mode
      if (aiThinking.value || gameEnded.value || board.value[index] !== null) {
        soundManager.play('click'); // Play click sound even for invalid moves
        return;
      }
      
      // In AI mode, only allow human player moves
      if (isAIMode.value && currentPlayer.value !== humanPlayer.value) {
        soundManager.play('click');
        return;
      }
      
      soundManager.play('place'); // Play place sound for valid moves
      makeMove(index, currentPlayer.value, false);
    };
    
    // Function to handle cell hover
    const handleCellHover = (index) => {
      if (!aiThinking.value && !gameEnded.value && board.value[index] === null) {
        soundManager.play('hover');
      }
    };
    
    // Function to make a move (used by both human and AI)
    const makeMove = (index, player, isAIMove = false) => {
      board.value[index] = player;
      recentMoveIndex.value = index;
      lastMoveWasAI.value = isAIMove;
      
      // Clear recent move highlight after 1 second
      setTimeout(() => {
        if (recentMoveIndex.value === index) {
          recentMoveIndex.value = null;
        }
      }, 1000);
      
      checkGameStatus(); // Check for win/draw after each move
      
      if (!gameEnded.value) {
        // Switch player
        currentPlayer.value = currentPlayer.value === 'X' ? 'O' : 'X';
        
        // If it's AI mode and now it's AI's turn, trigger AI move
        if (isAIMode.value && currentPlayer.value === aiPlayer.value) {
          triggerAIMove();
        }
      }
    };

    // Function to check for win or draw
    const checkGameStatus = () => {
      const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]            // Diagonals
      ];

            for (let i = 0; i < lines.length; i++) {
        const [a, b, c] = lines[i];
        if (board.value[a] && board.value[a] === board.value[b] && board.value[a] === board.value[c]) {
          winner.value = board.value[a];
          gameEnded.value = true;
          winningCells.value = [a, b, c];
          soundManager.play('win');
          return;
        }
      }
      
      // Check for draw
      if (board.value.every(cell => cell !== null)) {
        gameEnded.value = true;
        soundManager.play('draw');
      }
    };

    // Function to trigger AI move
    const triggerAIMove = async () => {
      if (!isAIMode.value || gameEnded.value || currentPlayer.value !== aiPlayer.value) {
        return;
      }
      
      aiThinking.value = true;
      
      try {
        // Add a small delay for better UX (AI appears to be "thinking")
        const thinkingDelay = aiDifficulty.value === 'hard' ? 1000 : aiDifficulty.value === 'medium' ? 600 : 300;
        await new Promise(resolve => setTimeout(resolve, thinkingDelay));
        
        // Make API call to backend
        const response = await fetch('http://localhost:5000/api/ai-move', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            board: board.value,
            difficulty: aiDifficulty.value,
            aiSymbol: aiPlayer.value
          })
        });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Make the AI move
        soundManager.play('aiMove');
        makeMove(data.move, aiPlayer.value, true);
        
      } catch (error) {
        console.error('Error getting AI move:', error);
        // Fallback to random move if API fails
        const availableMoves = board.value
          .map((cell, index) => cell === null ? index : null)
          .filter(index => index !== null);
        
        if (availableMoves.length > 0) {
          const randomMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
          soundManager.play('aiMove');
          makeMove(randomMove, aiPlayer.value, true);
        }
      } finally {
        aiThinking.value = false;
      }
    };
    
    // Function to reset the game
    const resetGame = () => {
      soundManager.play('reset');
      board.value = Array(9).fill(null);
      currentPlayer.value = 'X';
      gameEnded.value = false;
      winner.value = null;
      aiThinking.value = false;
      recentMoveIndex.value = null;
      lastMoveWasAI.value = false;
      winningCells.value = [];
      
      emit('game-reset');
    };
    
    // Ensure audio context is resumed when component mounts
    onMounted(async () => {
      await soundManager.resumeAudio();
    });

    return {
      board,
      statusMessage,
      thinkingMessage,
      handleCellClick,
      handleCellHover,
      resetGame,
      aiThinking,
      recentMoveIndex,
      lastMoveWasAI,
      gameEnded,
      winningCells
    };
  }
};
</script>

<style scoped>
.game-board-container {
  max-width: 450px;
  margin: 0 auto;
  position: relative;
  animation: fadeInUp 0.6s ease-out;
}



.tic-tac-toe-board {
  display: grid;
  grid-template-columns: repeat(3, 120px);
  grid-template-rows: repeat(3, 120px);
  gap: 8px;
  width: 376px;
  height: 376px;
  margin: 30px auto;
  padding: 20px;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  animation: boardSlideIn 0.8s ease-out 0.2s both;
}

.tic-tac-toe-board.disabled {
  pointer-events: none;
  opacity: 0.6;
  transform: scale(0.98);
}

.cell {
  width: 120px;
  height: 120px;
  background: rgba(255, 255, 255, 0.15);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 15px;
  backdrop-filter: blur(10px);
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  position: relative;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  overflow: hidden;
  backdrop-filter: blur(5px);
}

.cell::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.cell:hover::before {
  opacity: 1;
}

.cell:hover {
  transform: translateY(-3px) scale(1.02);
  border-color: rgba(102, 126, 234, 0.4);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.2);
}

.cell.has-content:hover {
  transform: none;
  box-shadow: none;
}

.cell.recent-move {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  animation: cellHighlight 0.8s ease-out;
}

.cell.ai-move {
  border-color: #764ba2;
  background: rgba(118, 75, 162, 0.1);
}

.cell-content {
  font-size: 3.5em;
  font-weight: 700;
  position: relative;
  z-index: 2;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.cell-content.is-x {
  color: #2563eb;
  text-shadow: 
    2px 2px 0px #ffffff,
    -2px -2px 0px #ffffff,
    2px -2px 0px #ffffff,
    -2px 2px 0px #ffffff,
    0px 2px 0px #ffffff,
    2px 0px 0px #ffffff,
    0px -2px 0px #ffffff,
    -2px 0px 0px #ffffff,
    3px 3px 4px rgba(0, 0, 0, 0.3);
  transform: scale(0);
  animation: bounceInX 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
}

.cell-content.is-o {
  color: #dc2626;
  text-shadow: 
    2px 2px 0px #ffffff,
    -2px -2px 0px #ffffff,
    2px -2px 0px #ffffff,
    -2px 2px 0px #ffffff,
    0px 2px 0px #ffffff,
    2px 0px 0px #ffffff,
    0px -2px 0px #ffffff,
    -2px 0px 0px #ffffff,
    3px 3px 4px rgba(0, 0, 0, 0.3);
  transform: scale(0) rotate(180deg);
  animation: bounceInO 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
}

.status {
  font-size: 1.8em;
  margin: 30px 0;
  text-align: center;
  min-height: 2em;
  font-weight: 600;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  animation: statusPulse 0.5s ease-out;
}

.game-controls {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 30px;
}

.control-btn {
  padding: 15px 30px;
  font-size: 1.1em;
  font-weight: 600;
  cursor: pointer;
  border: none;
  border-radius: 25px;
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
  text-transform: uppercase;
  letter-spacing: 1px;
  position: relative;
  overflow: hidden;
}

.reset-btn {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
  border: 2px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 50px;
  min-width: 160px;
  justify-content: center;
}

.reset-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.6s ease;
}

.reset-btn:hover::before {
  left: 100%;
}

.reset-btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 10px 30px rgba(16, 185, 129, 0.4);
  filter: brightness(1.15);
  border-color: rgba(255, 255, 255, 0.4);
}

.reset-btn:hover .reset-icon {
  animation: rotateReset 0.6s ease-in-out;
}

.reset-btn:active {
  transform: translateY(-1px) scale(1.02);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.3);
}

.reset-icon {
  font-size: 1.2em;
  transition: transform 0.3s ease;
}

.reset-text {
  font-weight: 600;
  font-size: 1em;
  letter-spacing: 0.5px;
}

@keyframes rotateReset {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes boardSlideIn {
  from {
    opacity: 0;
    transform: scale(0.8) rotateX(10deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotateX(0deg);
  }
}

@keyframes cellHighlight {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 rgba(102, 126, 234, 0.5);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 0 20px rgba(102, 126, 234, 0.5);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 rgba(102, 126, 234, 0.5);
  }
}

@keyframes bounceInX {
  0% {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2) rotate(-90deg);
    opacity: 1;
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

@keyframes bounceInO {
  0% {
    transform: scale(0) rotate(180deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.2) rotate(90deg);
    opacity: 1;
  }
  100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
}

@keyframes statusPulse {
  0% {
    transform: scale(0.95);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

/* Winning line animation */
.cell.winning-cell {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%) !important;
  border-color: #ffd700 !important;
  animation: winningGlow 1s ease-in-out infinite alternate;
}

@keyframes winningGlow {
  from {
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.5);
  }
  to {
    box-shadow: 0 0 30px rgba(255, 215, 0, 0.8);
  }
}

/* Responsive design */
@media (max-width: 480px) {
  .tic-tac-toe-board {
    grid-template-columns: repeat(3, 90px);
    grid-template-rows: repeat(3, 90px);
    width: 290px;
    height: 290px;
    gap: 6px;
  }
  
  .cell {
    width: 90px;
    height: 90px;
  }
  
  .cell-content {
    font-size: 2.5em;
  }
  
  .status {
    font-size: 1.4em;
  }
}
</style>