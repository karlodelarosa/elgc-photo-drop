import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { adminLogin, ApiError } from "../../lib/api";

interface AdminLoginProps {
  onSuccess: (token: string) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const { token } = await adminLogin(password);
      onSuccess(token);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? "Maling password." : "Hindi makakonekta. Subukan ulit.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-5 py-16">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-3xl border border-brown-500/10 bg-paper p-7 shadow-soft">
        <h1 className="font-display text-2xl font-semibold text-green-950">Admin</h1>
        <p className="mt-1 text-sm text-green-900/55">Para lamang sa organizing team.</p>

        <label htmlFor="admin-password" className="mt-6 block text-sm font-semibold text-green-950">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1.5 w-full rounded-2xl border border-brown-500/20 bg-cream px-4 py-3 text-base text-green-950 focus:border-terracotta-500 focus:outline-none focus:ring-2 focus:ring-terracotta-500/25"
        />

        {error && <p className="mt-2 text-sm font-medium text-accent-red">{error}</p>}

        <Button type="submit" className="mt-5 w-full" disabled={isSubmitting || !password}>
          {isSubmitting ? "Sinusuri..." : "Mag-login"}
        </Button>
      </form>
    </div>
  );
}
