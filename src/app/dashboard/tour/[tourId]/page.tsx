'use client';
import { useEffect, useState, useRef } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PlusCircle, Trash2, Image as ImageIcon, Video, StopCircle, Share2, Download } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

// Types
interface Step { id: string; order: number; title: string; content?: string; imageUrl?: string | null; }
interface Tour { id: string; title: string; isPublic: boolean; uniqueUrl: string | null; steps: Step[]; }

export default function TourEditorPage({ params }: { params: { tourId: string } }) {
    const [tour, setTour] = useState<Tour | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeStepId, setActiveStepId] = useState<string | null>(null);
    
    // States for screen recording
    const [isRecording, setIsRecording] = useState(false);
    const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        const fetchTour = async () => {
            try {
                const response = await api.get(`/tours/${params.tourId}`);
                setTour(response.data);
                if (response.data.steps.length > 0) {
                    setActiveStepId(response.data.steps[0].id);
                }
            } catch (err) {
                console.error("Failed to fetch tour", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchTour();
    }, [params.tourId]);
    
    const handleUpdateTourTitle = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!tour) return;
        const newTitle = e.target.value;
        setTour({ ...tour, title: newTitle });
        await api.put(`/tours/${tour.id}`, { title: newTitle });
    };
    const handleAddStep = async () => {
        if (!tour) return;
        const response = await api.post(`/tours/${tour.id}/steps`, { title: 'New Step' });
        setTour({ ...tour, steps: [...tour.steps, response.data] });
        setActiveStepId(response.data.id);
    };
    const handleUpdateStep = (stepId: string, data: { title?: string; imageUrl?: string | null }) => {
        if (!tour) return;
        const updatedSteps = tour.steps.map(s => s.id === stepId ? {...s, ...data} : s);
        setTour({...tour, steps: updatedSteps});
        api.put(`/tours/${tour.id}/steps/${stepId}`, data);
    };
    const handleDeleteStep = async (stepId: string) => {
        if (!tour) return;
        const remainingSteps = tour.steps.filter(s => s.id !== stepId);
        setTour({...tour, steps: remainingSteps});
        setActiveStepId(remainingSteps[0]?.id || null);
        await api.delete(`/tours/${tour.id}/steps/${stepId}`);
    };
    
    const handleStartRecording = async () => {
        setRecordedVideoUrl(null);
        try {
            // THIS IS THE CORRECTED LINE
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            
            setIsRecording(true);
            recordedChunksRef.current = [];
            
            const recorder = new MediaRecorder(stream);
            mediaRecorderRef.current = recorder;
            
            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) recordedChunksRef.current.push(event.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                setRecordedVideoUrl(url);
                stream.getTracks().forEach(track => track.stop());
                setIsRecording(false);
                if(activeStepId) {
                     const placeholderImageUrl = `https://placehold.co/1280x720/e2e8f0/475569?text=Recording+Saved`;
                     handleUpdateStep(activeStepId, { imageUrl: placeholderImageUrl });
                }
            };
            recorder.start();
        } catch (err) {
            console.error("Error starting screen capture:", err);
            setIsRecording(false);
        }
    };

    const handleStopRecording = () => {
        mediaRecorderRef.current?.stop();
    };

    const handlePublish = async () => {
        if (!tour) return;
        const newIsPublic = !tour.isPublic;
        try {
            const response = await api.patch(`/tours/${tour.id}/publish`, { isPublic: newIsPublic });
            setTour(response.data);
            if (response.data.isPublic) {
                const shareableLink = `${window.location.origin}/view/${response.data.uniqueUrl}`;
                prompt("Share this link:", shareableLink);
            } else {
                alert("Tour is now private.");
            }
        } catch (err) {
            alert("Failed to update tour status.");
        }
    };

    if (isLoading || !tour) return <div className="flex h-screen w-full items-center justify-center">Loading...</div>;
    const activeStep = tour.steps.find(s => s.id === activeStepId);

    return (
        <div>
            <div className="bg-white p-4 border-b flex justify-between items-center">
                <Input value={tour.title} onChange={handleUpdateTourTitle} className="text-lg font-bold w-1/3" placeholder="Tour Title..." />
                <Button onClick={handlePublish} variant={tour.isPublic ? "secondary" : "default"}>
                    <Share2 size={16} className="mr-2"/>
                    {tour.isPublic ? 'Unpublish' : 'Publish'}
                </Button>
            </div>
            
            <div className="flex h-[calc(100vh-12.5rem)]">
                <aside className="w-1/4 bg-white p-4 border-r overflow-y-auto">
                    <div className="space-y-2">
                        {tour.steps.map((step) => (
                            <div key={step.id} onClick={() => setActiveStepId(step.id)} className={`p-3 rounded cursor-pointer border flex justify-between items-center ${activeStepId === step.id ? 'bg-blue-100 border-blue-400' : 'hover:bg-gray-50'}`}>
                                <span className="truncate">Step {step.order}: {step.title}</span>
                                {step.imageUrl && <ImageIcon size={16} className="text-slate-500 flex-shrink-0 ml-2" />}
                            </div>
                        ))}
                    </div>
                    <Button onClick={handleAddStep} variant="outline" className="mt-4 w-full"><PlusCircle size={16} className="mr-2"/> Add Step</Button>
                </aside>

                <main className="flex-1 p-8 flex items-center justify-center bg-gray-100">
                     <AnimatePresence mode="wait">
                        {activeStep ? (
                            <motion.div key={activeStep.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }} className="w-full h-full bg-white shadow-lg rounded-lg p-4 flex items-center justify-center">
                                {recordedVideoUrl ? (
                                    <video src={recordedVideoUrl} controls autoPlay className="w-full h-full object-contain"></video>
                                ) : activeStep.imageUrl ? (
                                    <img src={activeStep.imageUrl} alt={`Screenshot for ${activeStep.title}`} className="object-contain max-w-full max-h-full rounded" />
                                ) : (
                                    <div className="text-center text-slate-500">
                                        <h2 className="text-2xl font-bold text-slate-800">{activeStep.title}</h2>
                                        <p className="mt-2">No recording or screenshot for this step.</p>
                                    </div>
                                )}
                            </motion.div>
                        ) : (
                            <div className="text-center text-slate-500"><h2 className="text-2xl font-semibold">No steps yet</h2><p>Add a step to begin building your tour.</p></div>
                        )}
                    </AnimatePresence>
                </main>

                <aside className="w-1/4 bg-white p-4 border-l">
                    {activeStep ? (
                        <div>
                            <h3 className="font-bold text-lg">Edit Step {activeStep.order}</h3>
                            <div className="mt-4 space-y-4">
                                <div><label className="text-sm font-medium">Title</label><Input value={activeStep.title} onChange={(e) => handleUpdateStep(activeStep.id, { title: e.target.value })}/></div>
                                <div><label className="text-sm font-medium">Content</label><textarea placeholder="Add descriptions or highlights..." className="w-full p-2 border rounded min-h-[100px] text-sm"/></div>
                                
                                {isRecording ? (
                                    <Button onClick={handleStopRecording} className="w-full bg-red-500 hover:bg-red-600 text-white"><StopCircle size={16} className="mr-2"/> Stop Recording</Button>
                                ) : (
                                    <Button onClick={handleStartRecording} variant="outline" className="w-full"><Video size={16} className="mr-2"/> Record Screen</Button>
                                )}

                                {recordedVideoUrl && (
                                    <Button asChild variant="secondary" className="w-full">
                                        <a href={recordedVideoUrl} download={`step-${activeStep.order}-recording.webm`}><Download size={16} className="mr-2"/> Download Recording</a>
                                    </Button>
                                )}
                                <Button variant="destructive" size="sm" onClick={() => handleDeleteStep(activeStep.id)} className="w-full"><Trash2 size={16} className="mr-2"/> Delete Step</Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex h-full items-center justify-center text-slate-500">Select a step to edit</div>
                    )}
                </aside>
            </div>
        </div>
    );
}