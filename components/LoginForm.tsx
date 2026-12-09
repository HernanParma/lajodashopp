'use client';

import { useState } from 'react';

export function LoginForm() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const password = new FormData(event.currentTarget).get('password');
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error || 'No se pudo entrar.');
      setLoading(false);
      return;
    }
    window.location.href = '/admin';
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <label>
        <span className="label">Clave</span>
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      {error && (
        <p role="alert" className="text-sm text-rose-300">
          {error}
        </p>
      )}
      <button type="submit" className="btn w-full" disabled={loading}>
        {loading ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
