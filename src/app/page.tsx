import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function HomePage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen text-center p-4">
      <div className="space-y-6">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter">
          Welcome to Marvedge Tours
        </h1>
        <p className="max-w-xl mx-auto text-lg text-slate-600">
          Create and share stunning, interactive product demos in minutes. No code required.
        </p>
        <div className="flex justify-center gap-4">
          <Button asChild className="bg-slate-900 text-white px-8">
            <Link href="/signup">Get Started for Free</Link>
          </Button>
          <Button asChild variant="outline" className="px-8">
            <Link href="/login">Login</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}