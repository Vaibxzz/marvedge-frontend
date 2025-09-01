'use client';

import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/useAuthStore";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlusCircle, MessageSquare, Calendar } from "lucide-react";

interface Tour {
    id: string;
    title: string;
    updatedAt: string;
    _count: { steps: number };
}

export default function DashboardPage() {
    const user = useAuthStore(state => state.user);
    const [tours, setTours] = useState<Tour[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        const fetchTours = async () => {
            try {
                const response = await api.get('/tours');
                setTours(response.data);
            } catch (err) {
                setError('Failed to fetch tours.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchTours();
    }, []);

    const handleCreateTour = async () => {
        try {
            const response = await api.post('/tours', { title: 'Untitled Tour' });
            router.push(`/dashboard/tour/${response.data.id}`);
        } catch (err) {
            alert('Failed to create new tour.');
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Your Tours</h2>
                <Button onClick={handleCreateTour} className="bg-slate-900 text-white">
                    <PlusCircle size={18} className="mr-2" />
                    New Tour
                </Button>
            </div>
            {isLoading && <p>Loading tours...</p>}
            {error && <p className="text-red-500">{error}</p>}
            {!isLoading && tours.length === 0 && (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h3 className="text-xl font-semibold">No tours yet</h3>
                    <p className="text-slate-500 mt-2">Create your first interactive tour to get started.</p>
                    <Button onClick={handleCreateTour} className="mt-4 bg-slate-900 text-white">
                        Create a Tour
                    </Button>
                </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tours.map(tour => (
                    <Link key={tour.id} href={`/dashboard/tour/${tour.id}`} className="block">
                        <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow border">
                            <h3 className="font-bold text-lg truncate">{tour.title}</h3>
                            <div className="text-sm text-slate-500 mt-4 flex justify-between">
                                <span className="flex items-center gap-1.5"><MessageSquare size={14}/> {tour._count.steps} steps</span>
                                <span className="flex items-center gap-1.5"><Calendar size={14}/> {new Date(tour.updatedAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}