"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getInterviewResult } from "@/lib/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, ArrowLeft, CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function InterviewFeedbackPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const [interview, setInterview] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!id) return;

        const fetchSession = async () => {
            try {
                const res = await getInterviewResult(id);
                setInterview(res.data.interview);
            } catch (err: any) {
                console.error(err);
                setError("Failed to load interview results. Ensure the interview was completed.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchSession();
    }, [id]);

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <span className="ml-2 font-medium">Analyzing results...</span>
            </div>
        );
    }

    if (error || !interview) {
        return (
            <div className="p-8 max-w-md mx-auto mt-20">
                <Alert variant="destructive">
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error || "Interview not found"}</AlertDescription>
                </Alert>
                <Button variant="outline" className="mt-4 w-full" onClick={() => router.push('/dashboard')}>
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
                </Button>
            </div>
        );
    }

    const {
        hireRecommendation,
        overallScore = 0,
        technicalScore = 0,
        communicationScore = 0,
        strengths = [],
        weaknesses = [],
        improvementPlan = []
    } = interview;

    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8 pb-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Interview Feedback</h1>
                    <p className="text-muted-foreground mt-2 text-lg">
                        Role: <span className="font-semibold text-foreground">{interview?.role}</span>
                    </p>
                </div>

                <div className={`flex items-center gap-2 px-6 py-3 rounded-xl border-2 shadow-sm 
                    ${hireRecommendation === 'Selected' || hireRecommendation === 'Yes' ? 'bg-green-50/50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400'
                        : hireRecommendation === 'Not Selected' || hireRecommendation === 'No' ? 'bg-red-50/50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400'
                            : 'bg-yellow-50/50 border-yellow-200 text-yellow-700 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-400'}`}>

                    {hireRecommendation === 'Selected' || hireRecommendation === 'Yes' ? <CheckCircle2 className="w-6 h-6" />
                        : hireRecommendation === 'Not Selected' || hireRecommendation === 'No' ? <XCircle className="w-6 h-6" />
                            : <HelpCircle className="w-6 h-6" />}

                    <div className="flex flex-col">
                        <span className="text-xs font-semibold uppercase tracking-wider opacity-80">Final Decision</span>
                        <span className="text-xl font-bold leading-none">{hireRecommendation}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-gradient-to-br from-blue-500/10 to-transparent border-blue-200 dark:border-blue-900">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Overall Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{overallScore}<span className="text-2xl text-muted-foreground opacity-50">/10</span></div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500/10 to-transparent border-purple-200 dark:border-purple-900">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Technical Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{technicalScore}<span className="text-2xl text-muted-foreground opacity-50">/10</span></div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-500/10 to-transparent border-green-200 dark:border-green-900">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Communication</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{communicationScore}<span className="text-2xl text-muted-foreground opacity-50">/10</span></div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="shadow-sm">
                    <CardHeader className="bg-green-50/50 dark:bg-green-900/10 border-b">
                        <CardTitle className="text-green-700 dark:text-green-400">Strengths</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ul className="space-y-3">
                            {strengths.length > 0 ? strengths.map((s: string, i: number) => (
                                <li key={i} className="flex gap-3 text-muted-foreground">
                                    <span className="text-green-500 mt-1">•</span>
                                    <span className="leading-relaxed">{s}</span>
                                </li>
                            )) : <p className="text-muted-foreground italic">No specific strengths identified.</p>}
                        </ul>
                    </CardContent>
                </Card>

                <Card className="shadow-sm">
                    <CardHeader className="bg-red-50/50 dark:bg-red-900/10 border-b">
                        <CardTitle className="text-red-700 dark:text-red-400">Areas for Improvement</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <ul className="space-y-3">
                            {weaknesses.length > 0 ? weaknesses.map((w: string, i: number) => (
                                <li key={i} className="flex gap-3 text-muted-foreground">
                                    <span className="text-red-500 mt-1">•</span>
                                    <span className="leading-relaxed">{w}</span>
                                </li>
                            )) : <p className="text-muted-foreground italic">No specific weaknesses identified.</p>}
                        </ul>
                    </CardContent>
                </Card>
            </div>

            <Card className="shadow-sm">
                <CardHeader className="bg-blue-50/50 dark:bg-blue-900/10 border-b">
                    <CardTitle className="text-blue-700 dark:text-blue-400">Actionable Improvement Plan</CardTitle>
                    <CardDescription>Steps you should take to improve for your next interview.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <ul className="space-y-4">
                        {improvementPlan.length > 0 ? improvementPlan.map((plan: string, i: number) => (
                            <li key={i} className="flex gap-4">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-700 dark:text-blue-400 font-bold text-sm">
                                    {i + 1}
                                </div>
                                <div className="mt-1 pb-4 border-b w-full border-border/50 last:border-0">
                                    <p className="text-foreground leading-relaxed">{plan}</p>
                                </div>
                            </li>
                        )) : <p className="text-muted-foreground italic">No improvement plan provided.</p>}
                    </ul>
                </CardContent>
            </Card>

            <div className="flex justify-center pt-8">
                <Button size="lg" onClick={() => router.push('/')} className="w-full md:w-auto min-w-[200px]">
                    Return to Dashboard
                </Button>
            </div>
        </div>
    );
}
