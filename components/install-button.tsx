"use client";

import { useEffect, useState } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export function InstallButton({ className, children }: { className: string; children: React.ReactNode }) {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setMessage("Buck is installed on this device.");
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    if ("serviceWorker" in navigator && process.env.NODE_ENV !== "development") {
      void navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .catch((reason: unknown) => {
          if (active) {
            console.error("Buck's offline app shell could not be registered.", reason);
            setMessage("Buck's offline copy could not be prepared. Use the app while online.");
          }
        });
    }

    return () => {
      active = false;
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function install() {
    if (!installPrompt) {
      const isAppleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent);
      setMessage(
        isAppleMobile
          ? "To install on iPhone or iPad, open Share and choose Add to Home Screen."
          : "Choose Install app in your browser menu to add Buck to this device.",
      );
      return;
    }

    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    setMessage(
      choice.outcome === "accepted"
        ? "Buck is being installed on this device."
        : "Buck was not installed. You can keep using it in your browser.",
    );
  }

  return (
    <>
      <button className={className} onClick={() => void install()} type="button">
        {children}
      </button>
      {message ? (
        <span aria-live="polite" className="install-toast" role="status">
          {message}
        </span>
      ) : null}
    </>
  );
}
