// Sound Manager for Tic-Tac-Toe Game
class SoundManager {
  constructor() {
    this.audioContext = null;
    this.sounds = {};
    this.bgMusicInterval = null;
    this.volume = 0.3;
    this.musicVolume = 0.1;
    this.isMuted = false;
    this.lastHoverTime = 0;
    this.hoverCooldown = 100; // Minimum 100ms between hover sounds
    
    this.initializeAudio();
  }
  
  async initializeAudio() {
    try {
      // Create a single audio context for all sounds
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Initialize sound effects
      this.initializeSounds();
      
      // Start background music immediately
      this.startBackgroundMusic();
    } catch (error) {
      console.log('Audio initialization failed:', error);
    }
  }
  
  initializeSounds() {
    // Pre-define sound configurations
    this.soundConfigs = {
      click: { frequency: 800, duration: 0.1, type: 'sine' },
      place: { frequency: 600, duration: 0.2, type: 'square' },
      draw: { frequency: 300, duration: 0.5, type: 'sawtooth' },
      hover: { frequency: 1000, duration: 0.05, type: 'sine' },
      reset: { frequency: 400, duration: 0.3, type: 'triangle' },
      aiMove: { frequency: 500, duration: 0.15, type: 'sawtooth' }
    };
  }
  
  playTone(frequency, duration, type = 'sine') {
    if (this.isMuted || !this.audioContext) return;
    
    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      
      oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
      oscillator.type = type;
      
      const effectiveVolume = this.volume;
      console.log('Playing tone with volume:', effectiveVolume);
      
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(effectiveVolume, this.audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
      
      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + duration);
    } catch (error) {
      console.log('Tone playback failed:', error);
    }
  }
  
  playWinSound() {
    if (this.isMuted || !this.audioContext) return;
    
    try {
      const frequencies = [523.25, 659.25, 783.99, 1046.5]; // C, E, G, C (major chord)
      
      frequencies.forEach((freq, index) => {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        const startTime = this.audioContext.currentTime + (index * 0.1);
        const duration = 0.6;
        
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(this.volume * 0.5, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
      });
    } catch (error) {
      console.log('Win sound playback failed:', error);
    }
  }
  
  playBackgroundChord() {
    if (this.isMuted || !this.audioContext) return;
    
    try {
      const chords = [
        [261.63, 329.63, 392.00], // C major
        [293.66, 369.99, 440.00], // D minor
        [329.63, 415.30, 493.88], // E minor
        [349.23, 440.00, 523.25]  // F major
      ];
      
      const chordIndex = Math.floor(Date.now() / 2000) % chords.length;
      const chord = chords[chordIndex];
      
      chord.forEach((freq, noteIndex) => {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
        oscillator.type = 'sine';
        
        const volume = this.musicVolume * (0.3 + (noteIndex * 0.1));
        console.log('Playing background chord with music volume:', this.musicVolume, 'effective volume:', volume);
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(volume * 0.7, this.audioContext.currentTime + 1.5);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 2);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 2);
      });
    } catch (error) {
      console.log('Background music playback failed:', error);
    }
  }
  
  play(soundName) {
    if (this.isMuted || !this.audioContext) return;
    
    // Special handling for hover sounds to prevent spam
    if (soundName === 'hover') {
      const now = Date.now();
      if (now - this.lastHoverTime < this.hoverCooldown) {
        return; // Skip if too soon after last hover sound
      }
      this.lastHoverTime = now;
    }
    
    // Special handling for win sound
    if (soundName === 'win') {
      this.playWinSound();
      return;
    }
    
    // Play regular tones
    const config = this.soundConfigs[soundName];
    if (config) {
      this.playTone(config.frequency, config.duration, config.type);
    }
  }
  
  startBackgroundMusic() {
    if (this.bgMusicInterval) return; // Already started
    
    // Play immediately, then set up interval
    this.playBackgroundChord();
    
    this.bgMusicInterval = setInterval(() => {
      this.playBackgroundChord();
    }, 2000);
  }
  
  stopBackgroundMusic() {
    if (this.bgMusicInterval) {
      clearInterval(this.bgMusicInterval);
      this.bgMusicInterval = null;
    }
  }
  
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
    console.log('Sound manager: Set volume to', this.volume);
  }
  
  setMusicVolume(volume) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    console.log('Sound manager: Set music volume to', this.musicVolume);
  }
  
  toggleMute() {
    this.isMuted = !this.isMuted;
    
    if (this.isMuted) {
      this.stopBackgroundMusic();
    } else {
      this.startBackgroundMusic();
    }
    
    return this.isMuted;
  }
  
  mute() {
    this.isMuted = true;
    this.stopBackgroundMusic();
  }
  
  unmute() {
    this.isMuted = false;
    this.startBackgroundMusic();
  }
  
  // Resume audio context if suspended (required for some browsers)
  async resumeAudio() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
      } catch (error) {
        console.log('Failed to resume audio context:', error);
      }
    }
  }
  
  // Get current volume levels
  getVolumes() {
    return {
      volume: this.volume,
      musicVolume: this.musicVolume,
      isMuted: this.isMuted
    };
  }
}

// Create singleton instance
const soundManager = new SoundManager();

export default soundManager;
