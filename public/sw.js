// public/sw.js

// 1. Listen for the incoming Push Event from the server
self.addEventListener("push", function (event) {
  if (event.data) {
    const data = event.data.json();
    console.log("🔔 [Service Worker] Push Received:", data);

    const options = {
      body: data.body,
      icon: "/icon-192x192.png", // We will add a basic icon later!
      badge: "/icon-192x192.png",
      vibrate: [200, 100, 200], // Vibrate pattern for Android
      data: {
        url: data.url, // Where should we take them when they click it?
      },
    };

    // Tell the phone's OS to show the notification
    event.waitUntil(self.registration.showNotification(data.title, options));
  }
});

// 2. Listen for the user clicking the notification!
self.addEventListener("notificationclick", function (event) {
  console.log("👆 [Service Worker] Notification Clicked!");
  
  event.notification.close(); // Close the notification popup

  // Open the Vintro app to the specific URL we passed in (e.g., /chat)
  if (event.notification.data && event.notification.data.url) {
    event.waitUntil(clients.openWindow(event.notification.data.url));
  }
});