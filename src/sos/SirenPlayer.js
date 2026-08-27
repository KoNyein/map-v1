import { Audio } from 'expo-av';

class SirenPlayer {
  constructor() {
    this.sound = null;
    this.isPlaying = false;
  }

  async playSiren() {
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true });
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://www.soundjay.com/transport/sounds/siren-01.mp3' },
        { shouldPlay: true, isLooping: true }
      );
      this.sound = sound;
      this.isPlaying = true;
    } catch (e) {}
  }

  async stopSiren() {
    if (this.sound) {
      await this.sound.stopAsync();
      await this.sound.unloadAsync();
      this.sound = null;
      this.isPlaying = false;
    }
  }

  async toggle() {
    if (this.isPlaying) {
      await this.stopSiren();
    } else {
      await this.playSiren();
    }
  }
}

export default new SirenPlayer();
