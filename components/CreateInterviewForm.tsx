"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { startInterview } from "@/lib/api";

const formSchema = z.object({
    role: z.string().min(2, {
        message: "Role must be at least 2 characters.",
    }),
    difficulty: z.string().min(1, {
        message: "Please select a difficulty level.",
    }),
});

export function CreateInterviewForm() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        // @ts-ignore
        resolver: zodResolver(formSchema),
        defaultValues: {
            role: "",
            difficulty: "",
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            setIsLoading(true);
            const res = await startInterview(values.role, values.difficulty);

            toast.success("Interview created successfully!");

            // Redirect to the interview session page
            router.push(`/interview/${res.data.interviewId}`);
        } catch (error: any) {
            console.error(error);
            const errorMsg = error.response?.data?.message || "Something went wrong creating the interview.";
            toast.error(errorMsg);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Job Role / Position</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. MERN Stack Developer, Devops Engineer" {...field} />
                            </FormControl>
                            <FormDescription>
                                The AI will tailor the technical questions to this specific role.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="difficulty"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Difficulty Level</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a difficulty" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Beginner">Beginner</SelectItem>
                                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                                    <SelectItem value="Advanced">Advanced</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormDescription>
                                Determines how deep and complex the questions will be.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating Interview...
                        </>
                    ) : (
                        "Start Interview"
                    )}
                </Button>
            </form>
        </Form>
    );
}
