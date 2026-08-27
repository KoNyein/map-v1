import { watchLocation } from '../utils/permissions';

class LocationTracker {
  constructor() {
    this.subscription = null;
    this.currentLocation = null;
    this.callbacks = [];
  }

  async startTracking(callback) {
    if (callback) this.callbacks.push(callback);
    this.subscription = await watchLocation((location) => {
      this.currentLocation = location;
      this.callbacks.forEach(cb => cb(location));
    });
    return this.currentLocation;
  }

  stopTracking() {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
  }

  getCurrentLocation() {
    return this.currentLocation;
  }

  onLocationUpdate(callback) {
    this.callbacks.push(callback);
    return () => {
      this.callbacks = this.callbacks.filter(cb => cb !== callback);
    };
  }
}

export default new LocationTracker();
