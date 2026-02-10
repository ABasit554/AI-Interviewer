import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import Header from '../components/Header';
import Button from '../components/Button';
import CameraView from '../components/CameraView';
import AIAvatar from '../components/AIAvatar';
import { interviewService } from '../services/interviewService';
import apiClient from '../services/apiClient';
import useSpeechToText from '../hooks/useSpeechToText';
import styles from './InterviewPage.module.css';

const InterviewPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { candidateId } = useParams();
    const isInitializing = useRef(false);

     
    const mediaRecorderRef = useRef(null);
    const recordedChunks = useRef([]);

    const [isVideoOn, setIsVideoOn] = useState(true);
    const [isThinking, setIsThinking] = useState(false);
    const [isEnding, setIsEnding] = useState(false);
    const [sessionId, setSessionId] = useState(null);
    const [transcript, setTranscript] = useState([]);
    const [statusMessage, setStatusMessage] = useState("Initializing...");

     
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm' });

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    recordedChunks.current.push(event.data);
                }
            };

            mediaRecorderRef.current.start();
            console.log("Recording started...");
        } catch (err) {
            console.error("Error starting video recording:", err);
            setStatusMessage("Camera Error - Audio Only");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
        }
    };

     
    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (transcript.length > 0 && !isEnding) {
                e.preventDefault();
                e.returnValue = '';  
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [transcript, isEnding]);

     
     
    const [questionCount, setQuestionCount] = useState(0);
    const MAX_QUESTIONS = 5;

     

    const speakText = useCallback((text) => {
        if (!text) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();

         
         
        const mayaVoice = voices.find(v =>
            (v.name.includes("Google US English") && v.name.includes("Female")) ||
            v.name.includes("Microsoft Aria") ||  
            v.name.includes("Samantha") ||        
            v.name.includes("Zira") ||
            v.name.includes("Female")
        ) || voices[0];

        utterance.voice = mayaVoice;
        utterance.rate = 0.95;  
        utterance.pitch = 1.0;

        utterance.onend = () => {
            if (!isThinking && !isEnding) startListening();
        };

        window.speechSynthesis.speak(utterance);
    }, [isThinking, isEnding]);

    const handleAISubmission = useCallback(async (userText) => {
        if (!sessionId || isThinking || !userText.trim()) return;
        setIsThinking(true);
        setStatusMessage("AI is evaluating...");
        setTranscript(prev => [...prev, { role: 'user', content: userText }]);  

        if (questionCount >= MAX_QUESTIONS) {
            setStatusMessage("Concluding interview...");
            const closingStatement = "Thank you for your time. We have completed the interview questions. Have a great day!";
            const utterance = new SpeechSynthesisUtterance(closingStatement);
            const voices = window.speechSynthesis.getVoices();
            utterance.voice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Zira")) || voices[0];
            utterance.onend = () => handleEndInterview();
            window.speechSynthesis.speak(utterance);
            return;
        }

        try {
            const data = await interviewService.sendChat(sessionId, userText);
            setTranscript(prev => [...prev, { role: 'ai', content: data.reply }]);
            setQuestionCount(prev => prev + 1);
            setStatusMessage("AI is speaking...");
            speakText(data.reply);
        } catch (err) {
            console.error(err);
        } finally {
            setIsThinking(false);
        }
    }, [sessionId, isThinking, speakText, questionCount]);

     

     
     
     

    const { isListening, startListening, stopListening, currentResult } = useSpeechToText(handleAISubmission);

    useEffect(() => {
        if (sessionId || isInitializing.current) return;

        const initSession = async () => {
            isInitializing.current = true;
            try {
                const jobId = searchParams.get('job_id') || "dev-001";
                const name = searchParams.get('name') || "Candidate";

                startRecording();  
                setIsThinking(true);

                const data = await interviewService.startInterview(jobId, name);
                setSessionId(data.thread_id);
                setTranscript([{ role: 'ai', content: data.reply }]);
                setStatusMessage("AI is speaking...");
                speakText(data.reply);
            } catch (err) {
                console.error("Init Error:", err);
            } finally {
                setIsThinking(false);
                isInitializing.current = false;
            }
        };

        if (window.speechSynthesis.getVoices().length === 0) {
            window.speechSynthesis.onvoiceschanged = initSession;
        } else {
            initSession();
        }
    }, [searchParams, sessionId, speakText]);

     
    const handleEndInterview = async () => {
        setIsEnding(true);
        window.speechSynthesis.cancel();
        stopListening();
        stopRecording();

        setStatusMessage("Saving interview...");

         
        setTimeout(async () => {
            try {
                const blob = new Blob(recordedChunks.current, { type: "video/webm" });
                const formData = new FormData();

                 
                formData.append("video", blob, "interview.webm");

                 
                formData.append("transcript", JSON.stringify(transcript));

                if (candidateId) {
                    await apiClient.post(`/public/candidates/${candidateId}/complete`, formData, {
                        headers: { "Content-Type": "multipart/form-data" }
                    });
                }

                alert("Interview Completed & Saved!");
                navigate('/interview-complete');
            } catch (error) {
                console.error("Upload failed:", error);
                 
                alert("Interview ended. (Upload failed or partial)");
                navigate('/interview-complete');
            } finally {
                setIsEnding(false);
            }
        }, 1500);
    };

    return (
        <div className={styles.page}>
            <Header />
            <main className={styles.main}>
                <div className={`container ${styles.container}`}>
                    <div className={styles.grid}>
                        <AIAvatar
                            isThinking={isThinking}
                            statusMessage={isThinking ? "Thinking..." : isListening ? "Listening..." : "Waiting..."}
                        />
                        <CameraView isVideoOn={isVideoOn} />
                    </div>

                    <div className={styles.captionArea}>
                        <div className={styles.captionBox}>
                            { }
                            { }
                            <p className={styles.userText}>{isListening ? currentResult : ""}</p>
                        </div>
                    </div>

                    <div className={styles.controls}>
                        <Button
                            className={styles.controlBtn}
                            variant="secondary"
                            onClick={isListening ? stopListening : startListening}
                        >
                            {isListening ? <Mic size={20} /> : <MicOff size={20} color="#ef4444" />}
                        </Button>
                        <Button
                            className={styles.controlBtn}
                            variant="secondary"
                            onClick={() => setIsVideoOn(!isVideoOn)}
                        >
                            {isVideoOn ? <Video size={20} /> : <VideoOff size={20} color="#ef4444" />}
                        </Button>
                        <Button
                            className={`${styles.controlBtn} ${styles.endBtn}`}
                            variant="primary"
                            onClick={handleEndInterview}
                            disabled={isEnding}
                            style={{ backgroundColor: '#ef4444' }}
                        >
                            {isEnding ? <Loader2 className="animate-spin" size={20} /> : <PhoneOff size={20} />}
                        </Button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default InterviewPage;