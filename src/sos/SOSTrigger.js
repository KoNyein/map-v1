import { Accelerometer } from 'expo-sensors';
import { Vibration } from 'react-native';

class SOSTrigger {
  constructor() {
    this.subscription = null;
    this.shakeCount = 0;
    this.lastShakeTime = 0;
    this.shakeThreshold = 1.5;
    this.onShake = null;
  }

  startListening(callback) {
    this.onShake = callback;
    this.subscription = Accelerometer.addListener((data) => {
      const { x, y, z } = data;
      const acceleration = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();

      if (acceleration > this.shakeThreshold && now - this.lastShakeTime > 1000) {
        this.shakeCount++;
        this.lastShakeTime = now;
        Vibration.vibrate(200);

        if (this.shakeCount >= 3) {
          this.shakeCount = 0;
          if (this.onShake) this.onShake();
        }
      }

      if (now - this.lastShakeTime > 3000) {
        this.shakeCount = 0;
      }
    });
    Accelerometer.setUpdateInterval(100);
  }

  stopListening() {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
    this.shakeCount = 0;
    this.onShake = null;
  }
}

export default new SOSTrigger();
