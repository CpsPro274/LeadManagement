// CSR: Renders the client-side RegisterForm for interactive Supabase account creation.
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Lead Management System
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Create an account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Set up your workspace to start tracking sales leads.
          </p>
        </div>

        <RegisterForm />
      </div>
    </main>
  );
}
