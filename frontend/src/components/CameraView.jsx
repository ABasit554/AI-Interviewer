import { useEffect, useRef } from 'react';
import { User } from 'lucide-react';
import styles from '../pages/InterviewPage.module.css';

const CameraView = ({ isVideoOn }) => {
    const videoRef = useRef(null);

    useEffect(() => {
        let stream = null;

        const enableCamera = async () => {
            try {
                if (isVideoOn) {
                    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                    }
                }
            } catch (err) {
                console.error("Camera access denied:", err);
            }
        };

        enableCamera();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [isVideoOn]);

    return (
        <div className={styles.userView}>
            {isVideoOn ? (
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                />
            ) : (
                <div className={styles.userPlaceholder}>
                    <User size={32} />
                </div>
            )}
        </div>
    );
};

export default CameraView;