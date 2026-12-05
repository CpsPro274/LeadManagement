// CSR: Renders the client-side LoginForm for interactive Supabase email/password sign-in.
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Lead Management System
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Sign in to your account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Manage enquiries, schedule follow-ups, and track conversions.
          </p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}
