import React, { useState, useEffect } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LogOut,
  UserPlus,
  HardDrive
} from 'lucide-react';

export const AuthPage: React.FC = () => {
  const {
    authMode,
    openAuthPage,
    setCurrentView,
    registerLocalAccount,
    loginLocalAccount,
    loginDemoAccount,
    logoutAccount,
    isAuthenticated,
    user,
    localAccounts,
    setIsAccountModalOpen
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>(authMode);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Register form state
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPwd, setShowRegPwd] = useState(false);

  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setMode(authMode);
    setErrorMsg(null);
  }, [authMode]);

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode);
    setErrorMsg(null);
    openAuthPage(nextMode);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await loginLocalAccount({
        email: loginEmail,
        password: loginPassword,
        rememberMe
      });
      if (!res.success) {
        setErrorMsg(res.error || 'Connexion impossible.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (regPassword !== regConfirm) {
      setErrorMsg('Les deux mots de passe ne correspondent pas.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await registerLocalAccount({
        fullName,
        email: regEmail,
        password: regPassword,
        rememberMe
      });
      if (!res.success) {
        setErrorMsg(res.error || 'Création du compte impossible.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordStrength = regPassword.length === 0
    ? 0
    : regPassword.length < 6
      ? 1
      : regPassword.length < 10
        ? 2
        : 3;

  return (
    <section className="min-h-[82vh] bg-[#FAF9F6] py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="w-full">
        
        {/* Top Return Link */}
        <button
          onClick={() => setCurrentView('home')}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#736E65] hover:text-[#171614] transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour à la boutique</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* LEFT: Editorial Context & Local Session Guarantee */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#B87333] font-semibold block">
                Espace Client Privé
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#171614] font-light mt-2 leading-tight">
                {mode === 'login' ? 'Accédez à votre session' : 'Créez votre compte local'}
              </h1>
              <p className="text-sm text-[#736E65] leading-relaxed mt-3 font-sans">
                Connectez-vous ou créez un compte personnel pour retrouver votre nom dans le menu, vos favoris, vos adresses et l’historique de vos commandes.
              </p>
            </div>

            {/* Local-Only Guarantee Card */}
            <div className="p-5 bg-[#F4F1EA] border border-[#E8E4DA] space-y-3">
              <div className="flex items-start gap-3">
                <HardDrive className="w-5 h-5 text-[#B87333] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#171614]">
                    100% Session Locale — Zéro Serveur Externe
                  </h2>
                  <p className="text-xs text-[#736E65] leading-relaxed mt-1">
                    Tous les comptes créés ici restent strictement enregistrés dans la session locale de votre navigateur. Aucune donnée personnelle n’est envoyée à l’extérieur.
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E8E4DA] flex items-center gap-2 text-[11px] text-emerald-800 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Mots de passe hachés localement (SHA-256 salé)</span>
              </div>
            </div>

            {/* Previously Created Local Accounts List */}
            {localAccounts.length > 0 && (
              <div className="p-5 bg-white border border-[#E8E4DA] space-y-3">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#171614] block">
                  Comptes enregistrés sur cet appareil ({localAccounts.length})
                </span>
                <p className="text-[11px] text-[#736E65]">
                  Cliquez sur un compte pour pré-remplir l’adresse e-mail de connexion :
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {localAccounts.map(acc => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setMode('login');
                        openAuthPage('login');
                        setLoginEmail(acc.email);
                        setErrorMsg(null);
                      }}
                      className="w-full p-2.5 bg-[#FAF9F6] hover:bg-[#F4F1EA] border border-[#E8E4DA] flex items-center justify-between text-left transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#171614] truncate">{acc.fullName}</p>
                        <p className="text-[11px] text-[#736E65] truncate">{acc.email}</p>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider font-semibold text-[#B87333] shrink-0 ml-2">
                        Sélectionner
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Demo Account Access */}
            <div className="p-4 bg-white border border-[#E8E4DA] flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#171614]">Profil Démo Prêt à l’Emploi</p>
                <p className="text-[11px] text-[#736E65]">Julian Vance · client@atelier-aurelia.com</p>
              </div>
              <button
                type="button"
                onClick={loginDemoAccount}
                className="px-3.5 py-2 border border-[#171614] text-[#171614] hover:bg-[#171614] hover:text-white text-[11px] font-semibold uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
              >
                Utiliser
              </button>
            </div>
          </div>

          {/* RIGHT: Auth Form Card */}
          <div className="lg:col-span-7 bg-white border border-[#E8E4DA] shadow-sm p-6 sm:p-10 space-y-6">
            
            {/* Active Session Banner if already signed in */}
            {isAuthenticated && (
              <div className="p-4 bg-[#F4F1EA] border border-[#E8E4DA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div className="text-xs">
                    <span className="text-[#736E65]">Connecté actuellement : </span>
                    <strong className="text-[#171614]">{user.fullName}</strong>
                    <span className="text-[#736E65]"> ({user.email})</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsAccountModalOpen(true)}
                    className="px-3 py-1.5 bg-[#171614] text-white text-[11px] font-semibold uppercase tracking-wider hover:bg-[#2E2B27] transition-colors cursor-pointer"
                  >
                    Mon Profil
                  </button>
                  <button
                    type="button"
                    onClick={logoutAccount}
                    className="px-3 py-1.5 border border-[#E8E4DA] bg-white text-[#736E65] hover:text-rose-700 hover:border-rose-300 text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              </div>
            )}

            {/* Segmented Mode Tabs */}
            <div className="grid grid-cols-2 border border-[#E8E4DA] bg-[#F4F1EA] p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2.5 text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#171614] text-[#FAF9F6] shadow-xs'
                    : 'text-[#736E65] hover:text-[#171614]'
                }`}
              >
                Se connecter
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2.5 text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  mode === 'register'
                    ? 'bg-[#171614] text-[#FAF9F6] shadow-xs'
                    : 'text-[#736E65] hover:text-[#171614]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Créer un compte</span>
              </button>
            </div>

            {/* Inline Error Alert */}
            {errorMsg && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#171614]">
                    Adresse e-mail
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#736E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={e => setLoginEmail(e.target.value)}
                      placeholder="nom@exemple.com"
                      className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#E8E4DA] text-xs text-[#171614] focus:outline-none focus:border-[#171614] transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#171614]">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#736E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showLoginPwd ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="Votre mot de passe"
                      className="w-full pl-10 pr-10 py-3 bg-[#FAF9F6] border border-[#E8E4DA] text-xs text-[#171614] focus:outline-none focus:border-[#171614] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPwd(!showLoginPwd)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#736E65] hover:text-[#171614] p-1 cursor-pointer"
                      aria-label="Afficher ou masquer le mot de passe"
                    >
                      {showLoginPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-[#736E65] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="accent-[#171614]"
                  />
                  <span>Maintenir ma session ouverte sur ce navigateur</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 bg-[#171614] text-[#FAF9F6] text-xs font-semibold uppercase tracking-widest hover:bg-[#2E2B27] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{isSubmitting ? 'Vérification...' : 'Connexion à la session locale'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-center text-xs text-[#736E65] pt-2">
                  Pas encore de compte ?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="text-[#171614] font-semibold underline hover:text-[#B87333] cursor-pointer"
                  >
                    Créer un compte localement
                  </button>
                </p>
              </form>
            ) : (
              /* REGISTER FORM */
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#171614]">
                    Nom complet *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#736E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="Ex: Bonte Kabongo"
                      className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#E8E4DA] text-xs text-[#171614] focus:outline-none focus:border-[#171614] transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#171614]">
                    Adresse e-mail *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#736E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={regEmail}
                      onChange={e => setRegEmail(e.target.value)}
                      placeholder="vous@exemple.com"
                      className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#E8E4DA] text-xs text-[#171614] focus:outline-none focus:border-[#171614] transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#171614]">
                      Mot de passe (min. 6 car.) *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#736E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showRegPwd ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={e => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-10 py-3 bg-[#FAF9F6] border border-[#E8E4DA] text-xs text-[#171614] focus:outline-none focus:border-[#171614] transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPwd(!showRegPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#736E65] hover:text-[#171614] p-1 cursor-pointer"
                        aria-label="Afficher ou masquer le mot de passe"
                      >
                        {showRegPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] uppercase tracking-wider font-semibold text-[#171614]">
                      Confirmer le mot de passe *
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#736E65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type={showRegPwd ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={regConfirm}
                        onChange={e => setRegConfirm(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#E8E4DA] text-xs text-[#171614] focus:outline-none focus:border-[#171614] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Password strength indicator */}
                {regPassword.length > 0 && (
                  <div className="space-y-1">
                    <div className="flex gap-1.5 h-1">
                      <div className={`flex-1 transition-colors ${passwordStrength >= 1 ? 'bg-amber-500' : 'bg-stone-200'}`} />
                      <div className={`flex-1 transition-colors ${passwordStrength >= 2 ? 'bg-emerald-500' : 'bg-stone-200'}`} />
                      <div className={`flex-1 transition-colors ${passwordStrength >= 3 ? 'bg-emerald-700' : 'bg-stone-200'}`} />
                    </div>
                    <span className="text-[10px] text-[#736E65]">
                      {passwordStrength === 1 && 'Trop court (6 caractères minimum)'}
                      {passwordStrength === 2 && 'Sécurité correcte'}
                      {passwordStrength === 3 && 'Mot de passe robuste'}
                    </span>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs text-[#736E65] cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="accent-[#171614]"
                  />
                  <span>Rester connecté sur cette session locale</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 bg-[#171614] text-[#FAF9F6] text-xs font-semibold uppercase tracking-widest hover:bg-[#2E2B27] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isSubmitting ? 'Création en cours...' : 'Créer mon compte (Session Locale)'}</span>
                </button>

                <p className="text-center text-xs text-[#736E65] pt-2">
                  Déjà un compte sur cet appareil ?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-[#171614] font-semibold underline hover:text-[#B87333] cursor-pointer"
                  >
                    Se connecter
                  </button>
                </p>
              </form>
            )}

          </div>

        </div>
      </div>
    </section>
  );
};
