"use client";

import { useState, useEffect } from "react";
import { Bell, BellOff, Loader2 } from "lucide-react";

// The cryptographic helper
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export default function NotificationToggle() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Check if the browser supports push notifications
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setIsSupported(false);
      setIsLoading(false);
      return;
    }

    // THE FIX: Use getRegistration() instead of .ready so it doesn't hang if missing
    navigator.serviceWorker.getRegistration().then((registration) => {
      if (!registration) {
        setIsLoading(false);
        return;
      }
      registration.pushManager.getSubscription().then((sub) => {
        setIsSubscribed(!!sub); 
        setIsLoading(false);
      }).catch(() => setIsLoading(false));
    }).catch(() => setIsLoading(false));
  }, []);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      // THE FIX: Ensure it is registered before waiting for .ready
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;

      if (isSubscribed) {
        // --- TURN OFF NOTIFICATIONS ---
        const sub = await registration.pushManager.getSubscription();
        if (sub) {
          await fetch("/api/user/push", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ endpoint: sub.endpoint }),
          });
          await sub.unsubscribe();
        }
        setIsSubscribed(false);
      } else {
        // --- TURN ON NOTIFICATIONS ---
        const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!publicVapidKey) throw new Error("Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY");

        const sub = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
        });

        await fetch("/api/user/push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sub),
        });
        
        localStorage.removeItem("vintro_push_dismissed");
        setIsSubscribed(true);
      }
    } catch (error) {
      console.error("Toggle failed:", error);
      if (Notification.permission === "denied") {
        alert("Notifications are blocked by your browser settings. Please allow them in your address bar to turn this on.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isSupported) return null;

  return (
    <div 
      className="flex items-center justify-between w-full py-2 px-2 rounded-sm hover:bg-gray-800 transition cursor-pointer" 
      onClick={handleToggle}
    >
      <div className="flex items-center gap-2">
        {isSubscribed ? (
          <Bell className="w-4 h-4 text-emerald-400" />
        ) : (
          <BellOff className="w-4 h-4 text-gray-400" />
        )}
        <span className="text-sm font-medium text-gray-200">
          Push Notifications
        </span>
      </div>
      
      <button
        disabled={isLoading}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none disabled:opacity-50 cursor-pointer ${
          isSubscribed ? "bg-emerald-500" : "bg-gray-700"
        }`}
      >
        {isLoading ? (
          <Loader2 className="w-3 h-3 text-white animate-spin absolute left-1" />
        ) : (
          <span
            className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
              isSubscribed ? "translate-x-5" : "translate-x-1"
            }`}
          />
        )}
      </button>
    </div>
  );
}