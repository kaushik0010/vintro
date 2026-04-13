"use client";

import { useState, useEffect } from "react";
import { BellRing, X, CalendarCheck, Loader2 } from "lucide-react";

// The required cryptographic helper function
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

interface PushPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PushPermissionModal({ isOpen, onClose }: PushPermissionModalProps) {
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    // Hide modal if the browser doesn't support push, or if they already granted/denied it at the browser level
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setIsSupported(false);
    } else if (Notification.permission === "granted" || Notification.permission === "denied") {
      // If they already made a choice in the past, don't show the modal
      setIsSupported(false); 
    }
  }, []);

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicVapidKey) throw new Error("Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY");

      // This triggers the browser's native "Allow/Block" prompt
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
      });

      // Save to database
      const res = await fetch("/api/user/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub),
      });

      if (res.ok) {
        console.log("✅ Subscription saved!");
        onClose(); // Close the modal on success
      } else {
        throw new Error("Failed to save to DB");
      }
    } catch (error) {
      console.error("Failed to subscribe:", error);
      alert("Notification permission was denied or failed to save.");
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleDismiss = () => {
    // Remember that they dismissed it so we don't spam them next time they log in
    localStorage.setItem("vintro_push_dismissed", "true");
    onClose();
  };

  if (!isOpen || !isSupported) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 relative">
        
        {/* Close Button (Top Right) */}
        <button 
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header Illustration */}
        <div className="bg-blue-50 p-6 flex flex-col items-center justify-center border-b border-blue-100">
          <div className="relative">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center shadow-inner">
              <CalendarCheck className="w-8 h-8" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm animate-bounce">
              <BellRing className="w-3.5 h-3.5 text-white" />
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 text-center space-y-3">
          <h3 className="text-xl font-bold text-gray-900">Calendar Linked!</h3>
          <p className="text-gray-500 text-sm leading-relaxed px-2">
            Want us to ping your device the exact second your AI sales briefings are ready? Never walk into a meeting unprepared again.
          </p>
        </div>

        {/* Actions */}
        <div className="p-6 pt-2 space-y-3">
          <button
            onClick={handleSubscribe}
            disabled={isSubscribing}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition shadow-md disabled:opacity-70"
          >
            {isSubscribing ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Securing connection...</>
            ) : (
              <><BellRing className="w-5 h-5" /> Turn on Notifications</>
            )}
          </button>
          
          <button
            onClick={handleDismiss}
            disabled={isSubscribing}
            className="w-full py-3 px-4 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition"
          >
            Not right now
          </button>
        </div>

      </div>
    </div>
  );
}