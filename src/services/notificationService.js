import API from './api';

// VAPID Public Key from environment or hardcoded for demo
const VAPID_PUBLIC_KEY = 'BGuF-a5IOLsdYVTHTi_ClMIRpx5zrRXIkY2YOyG5x7jXuKJyvX_u0yp934iUsCgln0-i25G6ebK2FNe0tTGAQ_I';

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

const notificationService = {
  registerServiceWorker: async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered:', registration);
        return registration;
      } catch (err) {
        console.error('Service Worker registration failed:', err);
      }
    }
    return null;
  },

  subscribeToPush: async () => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Push notifications not supported');
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      
      // Check for existing subscription
      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        const convertedVapidKey = urlBase64ToUint8Array(VAPID_PUBLIC_KEY);
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: convertedVapidKey
        });
      }

      // Send subscription to backend
      const subscriptionData = subscription.toJSON ? subscription.toJSON() : subscription;
      await API.post('/notifications/subscribe', subscriptionData);

      return true;
    } catch (err) {
      console.error('Push subscription failed:', err);
      return false;
    }
  },

  checkPermission: () => {
    return Notification.permission;
  },

  requestPermission: async () => {
    const result = await Notification.requestPermission();
    if (result === 'granted') {
      return await notificationService.subscribeToPush();
    }
    return false;
  }
};

export default notificationService;
