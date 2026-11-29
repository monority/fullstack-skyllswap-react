import { useState, useCallback, memo } from 'react';
import Button from '../UI/Button';
import Input from '../UI/Input';

interface AuthFormProps {
  onLogin: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; message?: string }>;
  onRegister: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; message?: string }>;
  loading: boolean;
  /** Compte de démonstration prérempli sur l'écran de connexion. */
  demoAccount?: { email: string; password: string };
}

function AuthForm({
  onLogin,
  onRegister,
  loading,
  demoAccount,
}: AuthFormProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({
    name: '',
    email: demoAccount?.email ?? '',
    password: demoAccount?.password ?? '',
  });
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState<'success' | 'error'>(
    'success'
  );

  const handleInput = useCallback((key: string, value: string) => {
    setForm(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setMessage('');

      const email = form.email.trim().toLowerCase();

      if (mode === 'register') {
        const result = await onRegister(form.name.trim(), email, form.password);
        setMessageKind(result.success ? 'success' : 'error');
        setMessage(
          result.success
            ? 'Compte créé et connecté.'
            : result.message || "Erreur d'inscription"
        );
      } else {
        const result = await onLogin(email, form.password);
        setMessageKind(result.success ? 'success' : 'error');
        setMessage(
          result.success
            ? 'Connexion réussie.'
            : result.message || 'Erreur de connexion'
        );
      }
    },
    [form, mode, onLogin, onRegister]
  );

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-actions">
        <Button
          type="button"
          variant={mode === 'login' ? 'primary' : 'secondary'}
          onClick={() => setMode('login')}
        >
          Connexion
        </Button>
        <Button
          type="button"
          variant={mode === 'register' ? 'primary' : 'secondary'}
          onClick={() => setMode('register')}
        >
          Inscription
        </Button>
      </div>

      {mode === 'register' && (
        <Input
          label="Pseudo"
          value={form.name}
          onChange={e => handleInput('name', e.target.value)}
          placeholder="Ton pseudo"
          autoComplete="nickname"
          minLength={2}
          maxLength={40}
          required
        />
      )}

      <Input
        label="Email"
        type="email"
        value={form.email}
        onChange={e => handleInput('email', e.target.value)}
        placeholder="email@exemple.com"
        autoComplete={mode === 'register' ? 'email' : 'email'}
        maxLength={120}
        required
      />

      <Input
        label="Mot de passe"
        type="password"
        value={form.password}
        onChange={e => handleInput('password', e.target.value)}
        placeholder="••••••••"
        autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
        minLength={8}
        required
      />

      <Button type="submit" loading={loading}>
        {mode === 'register' ? 'Créer mon compte' : 'Me connecter'}
      </Button>

      {message ? (
        <p
          className={`hint${messageKind === 'error' ? ' hint--error' : ''}`}
          role={messageKind === 'error' ? 'alert' : 'status'}
        >
          {message}
        </p>
      ) : demoAccount && mode === 'login' ? (
        <p className="hint">Compte démo prérempli : {demoAccount.email}</p>
      ) : null}
    </form>
  );
}

export default memo(AuthForm);
