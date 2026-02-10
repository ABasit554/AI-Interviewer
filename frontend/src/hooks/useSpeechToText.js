import { useState, useEffect, useRef, useCallback } from 'react';

const useSpeechToText = (onFinalTranscript) => {
    const [isListening, setIsListening] = useState(false);
    const [currentResult, setCurrentResult] = useState("");
    const recognitionRef = useRef(null);
    const silenceTimerRef = useRef(null);

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        }
    }, []);

    const startListening = useCallback(() => {
        try {
            if (recognitionRef.current) {
                recognitionRef.current.start();
                setIsListening(true);
            }
        } catch (err) {
            console.error("Speech recognition already started or failed:", err);
        }
    }, []);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) return;

        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event) => {
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

            let interimTranscript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                interimTranscript += event.results[i][0].transcript;
            }
            setCurrentResult(interimTranscript);

             
            silenceTimerRef.current = setTimeout(() => {
                if (interimTranscript.trim()) {
                    onFinalTranscript(interimTranscript);
                    setCurrentResult("");
                    stopListening();  
                }
            }, 2500);
        };

        recognitionRef.current.onend = () => setIsListening(false);

        return () => {
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            recognitionRef.current.stop();
        };
    }, [onFinalTranscript, stopListening]);

    return { isListening, startListening, stopListening, currentResult };
};

export default useSpeechToText;