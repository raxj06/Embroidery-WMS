import { useState, useEffect } from "react";

export function useSpeechSynthesis() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const updateVoices = () => setVoices(window.speechSynthesis.getVoices());
    window.speechSynthesis.addEventListener("voiceschanged", updateVoices);
    updateVoices();
    return () => window.speechSynthesis.removeEventListener("voiceschanged", updateVoices);
  }, []);

  const speak = (text: string, voice?: SpeechSynthesisVoice) => {
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  return { voices, speak };
}
