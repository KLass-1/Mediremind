import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import authService from "../services/authService";
import notificationService from "../services/notificationService";

const NotificationManager = () => {
  const location = useLocation();
  const user = authService.getUser();

  useEffect(() => {
    if (!user) return;

    const setupNotifications = async () => {
      // 1. Register Service Worker
      await notificationService.registerServiceWorker();

      // 2. Request permission and subscribe if granted
      const permission = notificationService.checkPermission();
      
      if (permission === 'default') {
        // If not asked yet, we'll wait for a user interaction ideally, 
        // but for now we'll try to request it here.
        await notificationService.requestPermission();
      } else if (permission === 'granted') {
        // Already granted, just ensure we are subscribed
        await notificationService.subscribeToPush();
      }
    };

    setupNotifications();
  }, [user]);

  // This is a logic-only component, it renders nothing
  return null;
};

export default NotificationManager;
 