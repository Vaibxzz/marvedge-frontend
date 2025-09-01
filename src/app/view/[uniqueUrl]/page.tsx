'use client';
import { useEffect, useState } from "react";
import api from "@/lib/api";

// Define Tour and Step types here as well
interface Step { id: string; order: number; title: string; imageUrl?: string | null; }
interface Tour { id: string; title: string; steps: Step[]; }

export default function PublicTourView({ params }: { params: { uniqueUrl: string } }) {
    const [tour, setTour] = useState<Tour | null>(null);
    const [activeStep, setActiveStep] = useState<Step | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTour = async () => {
            try {
                const response = await api.get(`/public/tours/${params.uniqueUrl}`);
                setTour(response.data);
                if (response.data.steps.length > 0) {
                    setActiveStep(response.data.steps[0]);
                }
            } catch (err) {
                setError("This tour could not be found or is no longer public.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchTour();
    }, [params.uniqueUrl]);

    if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading Tour...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center">{error}</div>;

    return (
        <main className="p-8">
            <h1 className="text-3xl font-bold text-center mb-8">{tour?.title}</h1>
            <div className="max-w-4xl mx-auto bg-white shadow-xl rounded-lg p-4">
                {activeStep?.imageUrl ? (
                    <img src={activeStep.imageUrl} alt={activeStep.title} className="w-full h-auto rounded" />
                ) : <div className="w-full h-96 bg-gray-100 flex items-center justify-center rounded">No visual for this step.</div>}
                 <h2 className="text-xl font-semibold mt-4">{activeStep?.title}</h2>
            </div>
            <div className="flex justify-center gap-4 mt-8">
                {tour?.steps.map((step, index) => (
                    <button key={step.id} onClick={() => setActiveStep(step)} className={`h-12 w-12 rounded-full flex items-center justify-center ${activeStep?.id === step.id ? 'bg-slate-900 text-white' : 'bg-gray-200'}`}>
                        {index + 1}
                    </button>
                ))}
            </div>
        </main>
    );
}