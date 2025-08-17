<!-- frontend/src/components/SettingsModal.vue -->
<template>
  <div class="settings-overlay" @click.self="closeSettings">
    <div class="settings-modal">
      <div class="settings-header">
        <h2>Settings</h2>
        <button @click="closeSettings" class="close-btn" title="Close">✕</button>
      </div>
      
      <div class="settings-content">
        <!-- Master Mute Toggle -->
        <div class="setting-group">
          <h3>Audio</h3>
          <div class="setting-item">
            <label class="setting-label">
              <input 
                type="checkbox" 
                v-model="isMuted" 
                @change="toggleMasterMute"
                class="setting-checkbox"
              >
              <span class="checkbox-custom"></span>
              <span class="setting-text">Mute All Audio</span>
            </label>
          </div>
        </div>
        
        <!-- Volume Controls -->
        <div class="setting-group" :class="{ disabled: isMuted }">
          <h3>Volume Levels</h3>
          
          <!-- Music Volume -->
          <div class="setting-item">
            <label class="setting-label">
              <span class="setting-text">Background Music</span>
              <div class="volume-control">
                <span class="volume-label">{{ Math.round(musicVolume * 100) }}%</span>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.05"
                  v-model.number="musicVolume"
                  @input="updateMusicVolume"
                  @change="updateMusicVolume"
                  :disabled="isMuted"
                  class="volume-slider"
                >
              </div>
            </label>
          </div>
          
          <!-- Sound Effects Volume -->
          <div class="setting-item">
            <label class="setting-label">
              <span class="setting-text">Sound Effects</span>
              <div class="volume-control">
                <span class="volume-label">{{ Math.round(soundVolume * 100) }}%</span>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.05"
                  v-model.number="soundVolume"
                  @input="updateSoundVolume"
                  @change="updateSoundVolume"
                  :disabled="isMuted"
                  class="volume-slider"
                >
              </div>
            </label>
          </div>
        </div>
        
        <!-- Test Buttons -->
        <div class="setting-group" :class="{ disabled: isMuted }">
          <h3>Test Audio</h3>
          <div class="test-buttons">
            <button 
              @click="testSound" 
              :disabled="isMuted"
              class="test-btn"
            >
              Test Sound Effect
            </button>
          </div>
        </div>
      </div>
      
      <div class="settings-footer">
        <button @click="resetToDefaults" class="reset-btn">Reset to Defaults</button>
        <button @click="closeSettings" class="done-btn">Done</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import soundManager from '../utils/soundManager.js';

export default {
  emits: ['close'],
  
  setup(props, { emit }) {
    const isMuted = ref(false);
    const musicVolume = ref(0.1);
    const soundVolume = ref(0.3);
    
    // Initialize values from sound manager
    onMounted(async () => {
      await soundManager.resumeAudio();
      const volumes = soundManager.getVolumes();
      isMuted.value = volumes.isMuted;
      musicVolume.value = volumes.musicVolume;
      soundVolume.value = volumes.volume;
      
      console.log('Initialized volumes:', volumes); // Debug log
    });
    
    const closeSettings = () => {
      emit('close');
    };
    
    const toggleMasterMute = async () => {
      await soundManager.resumeAudio();
      soundManager.isMuted = isMuted.value;
      if (isMuted.value) {
        soundManager.mute();
      } else {
        soundManager.unmute();
      }
      console.log('Toggled mute to:', isMuted.value); // Debug log
    };
    
    const updateMusicVolume = async () => {
      await soundManager.resumeAudio();
      soundManager.setMusicVolume(musicVolume.value);
      console.log('Updated music volume to:', musicVolume.value); // Debug log
      
      // Restart background music to apply new volume immediately
      if (!soundManager.isMuted) {
        soundManager.stopBackgroundMusic();
        setTimeout(() => {
          soundManager.startBackgroundMusic();
        }, 100);
      }
    };
    
    const updateSoundVolume = async () => {
      await soundManager.resumeAudio();
      soundManager.setVolume(soundVolume.value);
      console.log('Updated sound volume to:', soundVolume.value); // Debug log
    };
    
    const testSound = async () => {
      await soundManager.resumeAudio();
      soundManager.play('place');
      console.log('Testing sound with volume:', soundVolume.value); // Debug log
    };
    
    const resetToDefaults = async () => {
      await soundManager.resumeAudio();
      musicVolume.value = 0.1;
      soundVolume.value = 0.3;
      isMuted.value = false;
      
      soundManager.setMusicVolume(0.1);
      soundManager.setVolume(0.3);
      soundManager.unmute();
      
      soundManager.play('reset');
      console.log('Reset to defaults'); // Debug log
    };
    
    return {
      isMuted,
      musicVolume,
      soundVolume,
      closeSettings,
      toggleMasterMute,
      updateMusicVolume,
      updateSoundVolume,
      testSound,
      resetToDefaults
    };
  }
};
</script>

<style scoped>
.settings-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(5px);
  animation: fadeIn 0.3s ease-out;
}

.settings-modal {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 30px;
  min-width: 400px;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
  backdrop-filter: blur(10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.3);
  animation: slideInScale 0.4s ease-out;
}

.settings-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 2px solid rgba(102, 126, 234, 0.2);
}

.settings-header h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.8em;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5em;
  cursor: pointer;
  color: #666;
  transition: all 0.3s ease;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: rgba(255, 0, 0, 0.1);
  color: #ff4444;
  transform: scale(1.1);
}

.setting-group {
  margin-bottom: 25px;
  transition: opacity 0.3s ease;
}

.setting-group.disabled {
  opacity: 0.5;
  pointer-events: none;
}

.setting-group h3 {
  margin: 0 0 15px 0;
  color: #2c3e50;
  font-size: 1.3em;
  font-weight: 500;
}

.setting-item {
  margin-bottom: 15px;
}

.setting-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  padding: 10px 0;
}

.setting-text {
  font-size: 1.1em;
  color: #2c3e50;
  font-weight: 500;
}

/* Custom Checkbox */
.setting-checkbox {
  display: none;
}

.checkbox-custom {
  width: 20px;
  height: 20px;
  border: 2px solid #667eea;
  border-radius: 4px;
  position: relative;
  transition: all 0.3s ease;
  margin-right: 15px;
  flex-shrink: 0;
}

.setting-checkbox:checked + .checkbox-custom {
  background: #667eea;
  border-color: #667eea;
}

.setting-checkbox:checked + .checkbox-custom::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-weight: bold;
  font-size: 0.9em;
}

/* Volume Controls */
.volume-control {
  display: flex;
  align-items: center;
  gap: 15px;
  min-width: 200px;
}

.volume-label {
  font-size: 0.9em;
  color: #666;
  min-width: 40px;
  text-align: right;
}

.volume-slider {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: #ddd;
  outline: none;
  cursor: pointer;
  transition: all 0.3s ease;
}

.volume-slider::-webkit-slider-thumb {
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #667eea;
  cursor: pointer;
  transition: all 0.3s ease;
}

.volume-slider::-webkit-slider-thumb:hover {
  background: #5a6fd8;
  transform: scale(1.2);
}

.volume-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #667eea;
  cursor: pointer;
  border: none;
  transition: all 0.3s ease;
}

/* Test Buttons */
.test-buttons {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.test-btn {
  padding: 10px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.test-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.test-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* Footer */
.settings-footer {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 2px solid rgba(102, 126, 234, 0.2);
}

.reset-btn {
  padding: 12px 24px;
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  border: 2px solid #ff6b6b;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.reset-btn:hover {
  background: #ff6b6b;
  color: white;
  transform: translateY(-2px);
}

.done-btn {
  padding: 12px 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.done-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  filter: brightness(1.1);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideInScale {
  from {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* Mobile responsiveness */
@media (max-width: 480px) {
  .settings-modal {
    min-width: 90vw;
    margin: 20px;
    padding: 20px;
  }
  
  .setting-label {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .volume-control {
    width: 100%;
  }
  
  .settings-footer {
    flex-direction: column;
  }
}
</style>
