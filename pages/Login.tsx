import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { backend } from '../services/mockBackend';
import { User } from '../types';
import { Loader2, AlertCircle } from 'lucide-react';

interface LoginProps {
  setUser: (u: User) => void;
}

export const Login: React.FC<LoginProps> = ({ setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const { user, error } = await backend.login(email, password);
      if (error) {
        setError(error);
      } else if (user) {
        setUser(user);
        navigate(user.role === 'admin' ? '/admin' : '/trainer');
      }
    } catch (err) {
      setError('Une erreur est survenue.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-ofppt p-6 text-center">
            <h2 className="text-2xl font-bold text-white mb-2">ISTA Souk Sebt</h2>
            <p className="text-green-100 text-sm">Plateforme de Gestion des Salles</p>
        </div>
        
        <div className="p-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Connexion</h3>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center">
              <AlertCircle size={16} className="mr-2" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ofppt focus:border-transparent outline-none transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@ofppt.ma"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
              <input
                type="password"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ofppt focus:border-transparent outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            
            <div className="flex justify-end">
                <button type="button" className="text-sm text-ofppt hover:underline">Mot de passe oublié ?</button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ofppt hover:bg-ofppt-dark text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Pas encore de compte ?{' '}
            <Link to="/register" className="text-ofppt font-medium hover:underline">
              S'inscrire (Formateur)
            </Link>
          </div>
          <div className="mt-4 text-xs text-center text-gray-400">
             Admin par défaut: admin@ofppt.ma / secret
          </div>
        </div>
      </div>
    </div>
  );
};

export const Register: React.FC = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (password !== confirm) {
            setError('Les mots de passe ne correspondent pas.');
            return;
        }

        setLoading(true);
        try {
            const res = await backend.register(name, email, password);
            if (res.success) {
                setSuccess(true);
            } else {
                setError(res.error || 'Erreur lors de l\'inscription');
            }
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
                <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-ofppt" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Inscription réussie</h2>
                    <p className="text-gray-600 mb-6">Votre compte a été créé et est en attente de validation par l'administration.</p>
                    <Link to="/login" className="text-ofppt font-medium hover:underline">Retour à la connexion</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
          <div className="max-w-md w-full bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-white border-b border-gray-100 p-6">
                <h2 className="text-xl font-bold text-gray-800">Inscription Formateur</h2>
            </div>
            
            <div className="p-8">
              {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center">
                  <AlertCircle size={16} className="mr-2" />
                  {error}
                </div>
              )}
    
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom Complet</label>
                  <input type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ofppt outline-none" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ofppt outline-none" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                        <input type="password" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ofppt outline-none" value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Confirmation</label>
                        <input type="password" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ofppt outline-none" value={confirm} onChange={e => setConfirm(e.target.value)} />
                    </div>
                </div>
    
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-ofppt hover:bg-ofppt-dark text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center mt-6"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : 'Créer un compte'}
                </button>
              </form>
    
              <div className="mt-6 text-center text-sm text-gray-600">
                Déjà inscrit ?{' '}
                <Link to="/login" className="text-ofppt font-medium hover:underline">
                  Se connecter
                </Link>
              </div>
            </div>
          </div>
        </div>
      );
}
