import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Microscope, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isDemoMode } from '../lib/supabase';

const DEMO_ACCOUNTS = [
  { email: 'admin@medcollege.edu', role: 'Administrator' },
  { email: 'micro@medcollege.edu', role: 'Microbiologist' },
  { email: 'tech@medcollege.edu', role: 'Lab Technician' },
  { email: 'student@medcollege.edu', role: 'Student' },
];

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.error || 'Login failed');
    }
  };

  const quickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('demo123');
    setLoading(true);
    const result = await login(demoEmail, 'demo123');
    setLoading(false);
    if (result.success) navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="flex items-center gap-3 bg-lab-navy p-4 text-white lg:hidden">
        <Microscope className="h-8 w-8 shrink-0" />
        <div>
          <h1 className="text-lg font-bold">MicroLIMS</h1>
          <p className="text-xs text-white/60">Medical College Laboratory</p>
        </div>
      </div>

      <div className="hidden flex-col justify-between bg-lab-navy p-12 text-white lg:flex lg:w-1/2">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <Microscope className="w-10 h-10" />
            <div>
              <h1 className="text-2xl font-bold">MicroLIMS</h1>
              <p className="text-white/60 text-sm">Laboratory Information Management System</p>
            </div>
          </div>
          <h2 className="text-3xl font-bold leading-tight mb-4">
            Microbiology Laboratory<br />Management Platform
          </h2>
          <p className="text-white/70 text-lg max-w-md">
            NMC, NABL & NABH compliant system for teaching, diagnostics, research, and quality control.
          </p>
        </div>
        <div className="space-y-3 text-sm text-white/50">
          <p>Modules: Patient Registration, Sample Tracking, AST/MDR, QC, Inventory, Academic, Research</p>
          <p>Accreditation-ready audit trail and digital reporting</p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">
          <h2 className="mb-2 text-xl font-bold text-gray-900 sm:text-2xl">Sign In</h2>
          <p className="text-gray-500 mb-4">Access the laboratory management system</p>
          {isDemoMode && (
            <div className="mb-6 px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
              Running in <strong>demo mode</strong> with local sample data. No database connection required.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                placeholder="user@medcollege.edu"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none pr-10"
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 text-white py-2.5 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-8">
            <p className="text-sm text-gray-500 mb-3">Demo accounts (password: demo123)</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => quickLogin(acc.email)}
                  className="text-left px-3 py-2 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-700">{acc.role}</span>
                  <br />
                  <span className="text-gray-400">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
