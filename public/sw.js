/* Caravamo Web-Push-Grundgerüst. Registrierung erfolgt erst nach Einwilligung. */
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  const payload = event.data ? event.data.json() : { title: "Caravamo", body: "Neue Nachricht" };
  event.waitUntil(
    self.registration.showNotification(payload.title || "Caravamo", {
      body: payload.body || "",
      data: payload.url || "/",
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data || "/";
  event.waitUntil(self.clients.openWindow(url));
});
