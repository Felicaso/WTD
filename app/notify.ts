// Small helpers for browser notifications.

export function notifySupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

// true only when the browser allows it AND the user turned the bell on
export function notifyEnabled(): boolean {
  if (!notifySupported() || Notification.permission !== "granted") return false;
  try {
    return localStorage.getItem("verity-notify") === "on";
  } catch {
    return false;
  }
}

export function sendNotification(title: string, body: string) {
  if (!notifyEnabled()) return;
  try {
    new Notification(title, { body });
  } catch {
    // some phone browsers don't allow this, so just skip
  }
}