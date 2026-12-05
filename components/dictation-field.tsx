"use client";

import { Mic } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

interface Recognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
let cancelActive: (() => void) | undefined;
let dictationApproved = false;
type Phase = "idle" | "consent" | "preparing" | "listening" | "stopping";

const failureMessages: Record<string, string> = {
  "not-allowed": "Allow microphone access in your browser to use dictation.",
  "service-not-allowed": "This browser has blocked speech recognition.",
  "audio-capture": "No microphone is available. Check your device settings.",
  "no-speech": "No speech detected. Select Dictation to try again.",
  network: "The speech service lost its connection. Try again or type in this field.",
  "language-not-supported": "English (UK) dictation is unavailable."
};
const unsupported = "Dictation is unavailable in this browser. Use your keyboard’s Dictation shortcut with the cursor in this field.";
const disclosure = "Your browser may send microphone audio to its speech provider. Dictate sample details only.";

export function DictationField({ label, labelText, value, onChange, maxLength, rows, placeholder, icon }: {
  label: string;
  labelText?: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  rows?: number;
  placeholder?: string;
  icon?: React.ReactNode;
}) {
  const id = useId();
  const [phase, setPhase] = useState<Phase>("idle");
  const [status, setStatus] = useState("");
  const target = useRef({ value, onChange });
  const current = useRef<{ stop: () => void; cancel: () => void }>(null);

  useLayoutEffect(() => {
    target.current = { value, onChange };
  }, [value, onChange]);
  useEffect(() => {
    function cancel() { current.current?.cancel(); }
    function cancelWhenHidden() { if (document.hidden) cancel(); }
    window.addEventListener("pagehide", cancel);
    document.addEventListener("visibilitychange", cancelWhenHidden);
    return () => {
      window.removeEventListener("pagehide", cancel);
      document.removeEventListener("visibilitychange", cancelWhenHidden);
      cancel();
    };
  }, []);

  function dictate() {
    if (current.current) {
      if (phase === "listening") current.current.stop();
      return;
    }
    if (phase === "consent") {
      setPhase("idle");
      setStatus("");
      return;
    }
    const speech = window as SpeechWindow;
    const SpeechRecognition = speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
    if (!window.isSecureContext || !SpeechRecognition) {
      setStatus(unsupported);
      document.getElementById(id)?.focus();
      return;
    }
    if (!dictationApproved) {
      setPhase("consent");
      setStatus(disclosure);
      return;
    }
    start();
  }

  function start() {
    const speech = window as SpeechWindow;
    const SpeechRecognition = speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    let recognition: Recognition;
    try {
      recognition = new SpeechRecognition();
    } catch {
      setPhase("idle");
      setStatus(unsupported);
      document.getElementById(id)?.focus();
      return;
    }
    cancelActive?.();
    let transcript = "";
    const listeners: [string, EventListener][] = [
      ["start", () => {
        if (current.current !== session) return;
        setPhase("listening");
        setStatus("Listening… Select Dictation again to stop.");
      }],
      ["result", event => {
        if (current.current !== session) return;
        const results = Array.from((event as Event & { results: ArrayLike<RecognitionResult> }).results);
        transcript = results.filter(result => result.isFinal)
          .map(result => result[0].transcript.trim()).filter(Boolean).join(" ");
      }],
      ["end", () => {
        if (current.current !== session) return;
        if (!transcript) {
          finish("No speech was recognised. Select Dictation to try again.");
          return;
        }
        const { value: previous, onChange: update } = target.current;
        const separator = previous && !/\s$/.test(previous) ? " " : "";
        const spoken = rows ? transcript : transcript.replace(/[\r\n]+/g, " ");
        const text = previous + separator + spoken;
        if (maxLength !== undefined && text.length > maxLength) {
          finish("Dictation would exceed the field’s character limit. Try a shorter passage.");
          return;
        }
        target.current.value = text;
        update(text);
        finish("Dictation added. Review the text before continuing.");
      }],
      ["nomatch", () => finish("No speech was recognised. Select Dictation to try again.", true)],
      ["error", event => {
        const { error } = event as Event & { error: string };
        finish(failureMessages[error] ?? "Dictation was interrupted. You can type or try again.", true);
      }]
    ];

    function finish(message: string, abort = false) {
      if (current.current !== session) return;
      current.current = null;
      if (cancelActive === session.cancel) cancelActive = undefined;
      clearTimeout(timeout);
      for (const [name, listener] of listeners) recognition.removeEventListener(name, listener);
      if (abort) {
        try { recognition.abort(); } catch { /* The microphone may already be released. */ }
      }
      setPhase("idle");
      setStatus(message);
    }

    const session = {
      stop() {
        setPhase("stopping");
        setStatus("Finishing dictation…");
        clearTimeout(timeout);
        timeout = setTimeout(() => finish("Dictation could not finish. Try again or type in the field.", true), 5000);
        try {
          recognition.stop();
        } catch {
          finish("Dictation could not finish. Try again or type in the field.", true);
        }
      },
      cancel() { finish("", true); }
    };
    let timeout = setTimeout(() => finish("Dictation timed out. Try again or type in the field.", true), 60_000);
    current.current = session;
    cancelActive = session.cancel;
    try {
      recognition.lang = "en-GB";
      recognition.continuous = false;
      recognition.interimResults = false;
      for (const [name, listener] of listeners) recognition.addEventListener(name, listener);
      setPhase("preparing");
      setStatus("Requesting microphone access…");
      recognition.start();
    } catch {
      finish("Dictation could not start. Check your browser and microphone settings.", true);
    }
  }

  const field = {
    id, value, maxLength, placeholder, "aria-label": label,
    "aria-describedby": status ? `${id}-status` : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      target.current.value = event.target.value;
      onChange(event.target.value);
    }
  };
  return <div className="dictation-field">
    <div className="dictation-header">
      <label htmlFor={id}>{labelText ?? label}</label>
      <button type="button" className="button dictation-button"
        aria-label={`Dictation for ${label}`} aria-pressed={phase === "listening"}
        disabled={phase === "preparing" || phase === "stopping"} onClick={dictate}>
        <Mic size={14} aria-hidden="true" />
        Dictation
      </button>
    </div>
    {rows ? <textarea {...field} rows={rows} /> : icon ? <div className="search">{icon}<input {...field} /></div> : <input {...field} />}
    <small id={`${id}-status`} role="status">{status}</small>
    {phase === "consent" && <div className="button-row">
      <button type="button" className="button dictation-button" aria-describedby={`${id}-status`} onClick={() => {
        dictationApproved = true;
        start();
      }}>Start dictation</button>
      <button type="button" className="text-link" onClick={() => {
        setPhase("idle");
        setStatus("");
        document.getElementById(id)?.focus();
      }}>Cancel</button>
    </div>}
  </div>;
}
