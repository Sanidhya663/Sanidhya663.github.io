import { useEffect, useRef, useState } from "react"

const useSpeechRecognition = (isActive: boolean) => {
  const recognitionRef = useRef<any>(null);
  const shouldListenRef = useRef<boolean>(false);
  const [transcript, setTranscript] = useState<string>("");
  const [isFinal, setIsFinal] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser");
      return;
    }

    setError("");
    const recognition = new SpeechRecognition();
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognition.continuous = true;

    recognition.onresult = (event: any) => {
      const lastResult = event.results[event.results.length - 1];
      if (lastResult && lastResult[0]) {
        setTranscript(lastResult[0].transcript);
      }
    };

    recognition.onerror = (event: any) => {
      setError(event?.error || "Speech recognition error");
    };

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (shouldListenRef.current) {
        try {
          recognition.start();
        } catch {
          // ignore restart errors
        }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    };
  }, []);

  useEffect(() => {
    shouldListenRef.current = isActive;
    const recognition = recognitionRef.current;
    if (!recognition) {
      return;
    }

    if (isActive) {
      try {
        recognition.start();
      } catch {
        setError("Unable to start speech recognition.");
      }
    } else {
      try {
        recognition.stop();
      } catch {
        // ignore stop errors
      }
    }
  }, [isActive]);

  return { transcript, isFinal, isListening, error };
};

export default useSpeechRecognition;