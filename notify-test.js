// Temporary: one test notification. Delete this file and its script tag afterwards.
{
  const b = document.createElement("button"), note = document.createElement("p");
  b.type = "button"; b.textContent = "Send test notification"; b.style.cssText = "display:block;margin:14px auto"; note.style.textAlign = "center";
  b.onclick = async () => {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) return void (note.textContent = "Notifications are not available here. Open the app from thy Home Screen icon.");
    try {
      if (await Notification.requestPermission() !== "granted") return void (note.textContent = "Permission was not granted.");
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification("The Oracle speaketh", { body: "This is a test. Thy notifications work.", icon: "icons/icon-192.png" });
      note.textContent = "Sent. Check thy Notification Centre.";
    } catch (e) { note.textContent = "It failed: " + e.message; }
  };
  document.querySelector(".credit").before(b, note);
}
