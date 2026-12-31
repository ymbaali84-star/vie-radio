import { useEffect, useState } from "react";

/**
 * Installation de l'application (PWA).
 *
 * Base44 fournit déjà le manifeste web et les icônes de l'application : on ne
 * crée aucun fichier manifest ni service worker ici. Ce module ne gère que
 * l'invitation à installer (Android, iPhone, ordinateur) et le choix du visiteur.
 *
 * Aucun fichier audio n'est mis en cache : la radio en direct a besoin d'Internet.
 */

const CHOICE_KEY = "mvr_install_choice"; // "later" | "installed"
const OPEN_LISTENERS = new Set();
const STATE_LISTENERS = new Set();

let deferredPrompt = null;

function emitState() {
  STATE_LISTENERS.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // On empêche la bannière automatique du navigateur : c'est notre fenêtre
    // qui propose l'installation, au moment choisi par le visiteur.
    event.preventDefault();
    deferredPrompt = event;
    emitState();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    writeChoice("installed");
    emitState();
  });
}

/* ------------------------------- Détections ------------------------------- */

export function isStandalone() {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia?.("(display-mode: standalone)")?.matches;
  return Boolean(media) || window.navigator.standalone === true;
}

export function detectPlatform() {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent || "";
  const isIpad = /iPad/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (/iPhone|iPod/.test(ua) || isIpad) return "ios";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

/** Sur iPhone, seule Safari propose réellement « Sur l'écran d'accueil ». */
export function isIosSafari() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIos = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  return /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua);
}

/* -------------------------------- Mémoire -------------------------------- */

export function readChoice() {
  try {
    return window.localStorage.getItem(CHOICE_KEY);
  } catch {
    return null;
  }
}

export function writeChoice(value) {
  try {
    window.localStorage.setItem(CHOICE_KEY, value);
  } catch {
    /* navigation privée : on continue simplement sans mémoire */
  }
}

/** La fenêtre de première visite ne revient pas après un refus. */
export function shouldOfferInstall() {
  if (typeof window === "undefined") return false;
  if (isStandalone()) return false;
  const choice = readChoice();
  return choice !== "later" && choice !== "installed";
}

/* ---------------------------- Installation native ---------------------------- */

export async function promptInstall() {
  if (!deferredPrompt) return "unavailable";
  const event = deferredPrompt;
  deferredPrompt = null;
  emitState();
  try {
    event.prompt();
    const { outcome } = await event.userChoice;
    return outcome; // "accepted" | "dismissed"
  } catch {
    return "unavailable";
  }
}

/* --------------------------- Ouverture manuelle --------------------------- */

/** Ouvre la fenêtre d'installation. `view: "steps"` l'ouvre directement sur les étapes. */
export function openInstallDialog(options = {}) {
  OPEN_LISTENERS.forEach((listener) => listener(options));
}

export function onOpenInstallDialog(listener) {
  OPEN_LISTENERS.add(listener);
  return () => {
    OPEN_LISTENERS.delete(listener);
  };
}

/* ---------------------------------- Hook ---------------------------------- */

export function useInstallState() {
  const [state, setState] = useState({
    canPrompt: false,
    installed: false,
    platform: "desktop",
  });

  useEffect(() => {
    const sync = () =>
      setState({
        canPrompt: Boolean(deferredPrompt),
        installed: isStandalone() || readChoice() === "installed",
        platform: detectPlatform(),
      });
    sync();
    STATE_LISTENERS.add(sync);
    return () => {
      STATE_LISTENERS.delete(sync);
    };
  }, []);

  return state;
}