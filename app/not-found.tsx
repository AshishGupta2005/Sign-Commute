import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-surface-950 px-4 text-center">
      <div className="w-20 h-20 rounded-2xl bg-surface-900 border border-surface-800 flex items-center justify-center mx-auto mb-6">
        <span className="text-4xl font-display font-black text-surface-600">404</span>
      </div>
      <h1 className="text-2xl font-display font-bold text-surface-100 mb-2">
        Page not found
      </h1>
      <p className="text-surface-400 font-mono text-sm mb-8 max-w-sm">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link href="/" className="btn-primary">
        Go home
      </Link>
    </div>
  );
}
