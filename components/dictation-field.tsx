"use client";

import { Mic } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

interface Recognition {
  processLocally: boolean;
  lang: string;
  continuous: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: {
    resultIndex: number;
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type LocalOptions = { langs: string[]; processLocally: true };
type RecognitionConstructor = {
  new (): Recognition;
  available?: (options: LocalOptions) => Promise<"available" | "downloadable" | "downloading" | "unavailable">;
  install?: (options: LocalOptions) => Promise<boolean>;
};
type SpeechWindow = Window & {
  SpeechRecognition?: RecognitionConstructor;
  webkitSpeechRecognition?: RecognitionConstructor;
};
let cancelActive: (() => void) | undefined;
type Phase = "idle" | "preparing" | "listening" | "stopping";

const failureMessages: Record<string, string> = {
  "not-allowed": "Allow microphone access in your browser to use dictation.",
  "service-not-allowed": "This browser has blocked on-device dictation.",
  "audio-capture": "No microphone is available. Check your device settings.",
  "no-speech": "No speech detected. Select Dictation to try again.",
  "language-not-supported": "On-device English dictation is unavailable.",
  "language-unavailable": "On-device English dictation is unavailable."
};
const unsupported = "On-device dictation is unavailable in this browser. You can type in this field.";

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
  const current = useRef<{ recognition: Recognition; cancel: () => void }>(null);

  useLayoutEffect(() => {
    target.current = { value, onChange };
  }, [value, onChange]);
  useEffect(() => () => current.current?.cancel(), []);

  async function dictate() {
    if (phase === "listening" && current.current) {
      setPhase("stopping");
      setStatus("Finishing dictation…");
      current.current.recognition.stop();
      return;
    }
    if (current.current) return;

    const speech = window as SpeechWindow;
    const SpeechRecognition = speech.SpeechRecognition ?? speech.webkitSpeechRecognition;
    if (!SpeechRecognition?.available) {
      setStatus(unsupported);
      return;
    }
    const recognition = new SpeechRecognition();
    if (!("processLocally" in recognition)) {
      setStatus(unsupported);
      return;
    }

    cancelActive?.();
    function finish(message: string) {
      if (current.current?.recognition !== recognition) return;
      current.current = null;
      if (cancelActive === cancel) cancelActive = undefined;
      setPhase("idle");
      setStatus(message);
    }
    function cancel() {
      finish("");
      recognition.abort();
    }
    current.current = { recognition, cancel };
    cancelActive = cancel;
    setPhase("preparing");
    setStatus("Preparing on-device dictation…");

    try {
      let language = "en-GB";
      let localOptions: LocalOptions = { langs: [language], processLocally: true };
      let available = await SpeechRecognition.available(localOptions);
      if (available === "unavailable" && current.current?.recognition === recognition) {
        language = "en-US";
        localOptions = { langs: [language], processLocally: true };
        available = await SpeechRecognition.available(localOptions);
      }
      if (current.current?.recognition !== recognition) return;
      if (available !== "available") {
        if ((available === "downloadable" || available === "downloading") && SpeechRecognition.install) {
          setStatus("Preparing the browser’s English language pack…");
          const installed = await SpeechRecognition.install(localOptions);
          finish(installed ? "Language pack ready. Select Dictation to start." : "Language pack unavailable. You can type in this field.");
        } else {
          finish(unsupported);
        }
        return;
      }
      recognition.lang = language;
      recognition.processLocally = true;
      recognition.continuous = true;
      recognition.onstart = () => {
        if (current.current?.recognition !== recognition) return;
        setPhase("listening");
        setStatus("Listening on this device. Select Dictation again to stop.");
      };
      recognition.onresult = event => {
        if (current.current?.recognition !== recognition) return;
        const phrases: string[] = [];
        for (let index = event.resultIndex; index < event.results.length; index++) {
          const result = event.results[index];
          if (result.isFinal) phrases.push(result[0].transcript.trim());
        }
        const spoken = phrases.filter(Boolean).join(" ");
        if (!spoken) return;
        const { value: previous, onChange: update } = target.current;
        const separator = previous && !/\s$/.test(previous) ? " " : "";
        const appended = previous + separator + spoken;
        const text = maxLength === undefined ? appended : appended.slice(0, maxLength);
        target.current.value = text;
        update(text);
        if (maxLength !== undefined && text.length >= maxLength) {
          finish("Field character limit reached.");
          recognition.abort();
        }
      };
      recognition.onerror = event => finish(failureMessages[event.error] ?? "Dictation ended. You can type or try again.");
      recognition.onend = () => finish("Dictation ended. Review the text before continuing.");
      recognition.start();
    } catch {
      finish("On-device dictation could not start. Check your browser and microphone settings.");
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
  </div>;
}
