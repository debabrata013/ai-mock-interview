"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { getInterviewResult, submitAnswer, finishInterview, transcribeAudioData } from "@/lib/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Mic, MicOff, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function InterviewSessionPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const [interview, setInterview] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Interview state
    const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
    const [userAnswer, setUserAnswer] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isFinishing, setIsFinishing] = useState(false);

    // Audio Transcription State
    const [isRecording, setIsRecording] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        if (!id) return;

        const fetchSession = async () => {
            try {
                const res = await getInterviewResult(id);
                const session = res.data.interview;
                setInterview(session);

                // Find first unanswered question
                if (session.answers) {
                    const firstUnanswered = session.answers.findIndex((ans: string) => !ans || ans.trim() === '');
                    if (firstUnanswered !== -1 && session.status !== 'completed') {
                        setActiveQuestionIndex(firstUnanswered);
                    } else if (session.status === 'completed') {
                        router.push(`/interview/${id}/feedback`);
                    }
                }
            } catch (err: any) {
                console.error(err);
                setError("Failed to load interview session.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchSession();
    }, [id, router]);

    const handleListen = async () => {
        if (isRecording) {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
                mediaRecorderRef.current.stop();
            }
            setIsRecording(false);
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;
                audioChunksRef.current = [];

                mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0) {
                        audioChunksRef.current.push(event.data);
                    }
                };

                mediaRecorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    stream.getTracks().forEach(track => track.stop()); // STOP audio track to release mic

                    // Send to backend for Groq Whisper transcription
                    setIsTranscribing(true);
                    try {
                        const data = await transcribeAudioData(audioBlob);
                        if (data.status === 'success' && data.text) {
                            setUserAnswer(prev => prev ? prev + " " + data.text : data.text);
                            toast.success("Transcription complete!");
                        } else {
                            toast.error("Transcription failed.");
                        }
                    } catch (err) {
                        console.error("Transcription Error:", err);
                        toast.error("Failed to transcribe via server.");
                    } finally {
                        setIsTranscribing(false);
                    }
                };

                mediaRecorder.start();
                setIsRecording(true);
            } catch (err) {
                console.error("Error accessing microphone:", err);
                toast.error("Microphone access denied or unavailable.");
            }
        }
    };

    const handleSaveAnswer = async () => {
        if (!userAnswer || userAnswer.trim().length < 10) {
            toast.error("Please provide a longer answer before saving.");
            return;
        }

        try {
            setIsSubmitting(true);

            // Stop mic if running
            if (isRecording && mediaRecorderRef.current) {
                mediaRecorderRef.current.stop();
                setIsRecording(false);
            }

            await submitAnswer(id, activeQuestionIndex, userAnswer);

            toast.success("Answer saved!");

            // Clear inputs
            setUserAnswer("");

            // Check if there are more questions
            if (activeQuestionIndex < interview.questions.length - 1) {
                setActiveQuestionIndex(prev => prev + 1);
            }

        } catch (error: any) {
            const errorMsg = error.response?.data?.message || "Failed to save answer.";
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleFinishInterview = async () => {
        try {
            setIsFinishing(true);

            // Auto-save last answer if typed but not saved
            if (userAnswer.trim() && activeQuestionIndex === interview.questions.length - 1) {
                await submitAnswer(id, activeQuestionIndex, userAnswer);
            }

            await finishInterview(id);
            toast.success("Interview completed! Generating feedback...");
            router.push(`/interview/${id}/feedback`);
        } catch (error: any) {
            const errorMsg = error.response?.data?.message || "Failed to finalize interview.";
            toast.error(errorMsg);
        } finally {
            setIsFinishing(false);
        }
    };

    // Camera logic
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        let stream: MediaStream | null = null;
        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing camera:", err);
                toast.error("Could not access camera. Ensure permissions are granted.");
            }
        };

        startCamera();

        return () => {
            // Cleanup camera on unmount
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleClearAnswer = () => {
        setUserAnswer("");
        if (isRecording && mediaRecorderRef.current) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
        toast.info("Answer cleared. You can record a new one.");
    };

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 font-medium">Loading session...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 max-w-md mx-auto mt-20">
                <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            </div>
        );
    }

    const currentQuestionParams = interview?.questions?.[activeQuestionIndex];

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex justify-between items-end border-b pb-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Mock Interview Session</h1>
                    <p className="text-muted-foreground mt-1">
                        Role: <span className="font-semibold text-foreground">{interview?.role}</span> | Difficulty: <span className="font-semibold text-foreground">{interview?.difficulty}</span>
                    </p>
                </div>
                <div className="text-sm rounded-md bg-slate-100 dark:bg-slate-800 px-3 py-1 font-mono font-semibold">
                    Question {activeQuestionIndex + 1} of {interview?.questions?.length}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left side: Question display and Camera / Voice Capture */}
                <div className="space-y-6 flex flex-col">
                    <Card className="shadow-lg border-blue-100 dark:border-blue-900 overflow-hidden flex-shrink-0">
                        <div className="h-1 bg-blue-600 w-full" />
                        <CardHeader className="bg-blue-50/50 dark:bg-blue-900/20 pb-4">
                            <CardTitle className="text-xl">Question</CardTitle>
                            <CardDescription>Read the question carefully before answering.</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <p className="text-lg font-medium leading-relaxed dark:text-slate-200">
                                {currentQuestionParams}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-md flex-1 flex flex-col overflow-hidden">
                        <div className="relative flex-1 bg-black min-h-[220px]">
                            {/* Live Camera Feed */}
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="absolute inset-0 w-full h-full object-cover transform -scale-x-100"
                            />

                            {/* Mic Status Overlay */}
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center z-10">
                                <div className={`px-4 py-2 rounded-full flex items-center gap-2 shadow-lg backdrop-blur-md transition-all ${isRecording ? 'bg-red-500/80 text-white animate-pulse' : 'bg-black/50 text-white/80'}`}>
                                    <Mic className={`h-4 w-4`} />
                                    <span className="text-sm font-medium">{isRecording ? "Recording Voice..." : "Mic Offline"}</span>
                                </div>
                            </div>
                        </div>

                        <CardContent className="p-4 bg-muted/30">
                            <div className="flex flex-col items-center gap-2 w-full">
                                <Button
                                    onClick={handleListen}
                                    disabled={isTranscribing}
                                    variant={isRecording ? "destructive" : "default"}
                                    className="w-full sm:w-2/3"
                                >
                                    {isRecording ? (
                                        <><MicOff className="mr-2 h-4 w-4" /> Stop Recording</>
                                    ) : (
                                        <><Mic className="mr-2 h-4 w-4" /> Start Speaking</>
                                    )}
                                </Button>
                                {isTranscribing && <p className="text-sm text-blue-600 animate-pulse font-medium">✨ Transcribing via Groq AI...</p>}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right side: Editor/Confirmation */}
                <div className="space-y-4 flex flex-col">
                    <Card className="shadow-md h-full flex flex-col">
                        <CardHeader>
                            <CardTitle>Your Answer</CardTitle>
                            <CardDescription>Review and edit your spoken answer below.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col gap-4">
                            <Textarea
                                className="flex-1 min-h-[300px] bg-slate-50 dark:bg-slate-900 focus-visible:ring-blue-500 text-base leading-relaxed p-4 whitespace-pre-wrap"
                                placeholder={isRecording ? "Currently recording..." : isTranscribing ? "Transcribing your voice..." : "Your spoken answer will appear here. You can also type to edit or add details..."}
                                value={userAnswer}
                                onChange={(e) => setUserAnswer(e.target.value)}
                            />

                            <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
                                <Button onClick={handleClearAnswer} variant="outline" disabled={isSubmitting || isFinishing || isTranscribing} className="w-full sm:w-auto">
                                    Clear Answer
                                </Button>

                                {activeQuestionIndex < (interview?.questions?.length || 5) - 1 ? (
                                    <Button onClick={handleSaveAnswer} disabled={isSubmitting || isRecording || isTranscribing} className="w-full sm:w-auto">
                                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                                        Save & Next Question
                                    </Button>
                                ) : (
                                    <Button onClick={handleFinishInterview} variant="default" className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white" disabled={isFinishing || isRecording || isTranscribing || (!userAnswer && !interview.answers[activeQuestionIndex])}>
                                        {isFinishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                                        Finish Interview
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
