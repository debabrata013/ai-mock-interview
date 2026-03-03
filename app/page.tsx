import { CreateInterviewForm } from "@/components/CreateInterviewForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrainCircuit } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-24 dark:bg-slate-950">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

        <div className="space-y-6">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80">
            Powered by Gemini AI
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 dark:text-white">
            Master your next <span className="text-blue-600 dark:text-blue-500">technical interview</span>
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Practice with an AI interviewer tailored to your specific role and experience level. Receive real-time voice questions and detailed feedback to land your dream job.
          </p>

          <div className="flex items-center gap-4 text-sm font-medium text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-5 w-5 text-blue-600" />
              <span>Smart Question Generation</span>
            </div>
            <div className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-600"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" /></svg>
              <span>Voice Recognition</span>
            </div>
          </div>
        </div>

        <div>
          <Card className="w-full border-slate-200 dark:border-slate-800 shadow-xl dark:shadow-2xl">
            <CardHeader className="space-y-1 bg-slate-100/50 dark:bg-slate-900/50 rounded-t-xl pb-6 border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-2xl">Create Session</CardTitle>
              <CardDescription>
                Tell us about the role you're interviewing for.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <CreateInterviewForm />
            </CardContent>
          </Card>
        </div>

      </div>
    </main>
  );
}
