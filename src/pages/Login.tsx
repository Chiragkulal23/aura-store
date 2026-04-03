import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      const isAdmin = email.trim().toLowerCase() === 'admin@admin.com';
      toast({ title: 'Welcome back!', description: isAdmin ? 'Redirecting to admin.' : 'You have been logged in successfully.' });
      navigate(isAdmin ? '/admin' : '/');
    } catch (error: any) {
      console.error('Login error:', error);
      let errorMessage = 'Invalid credentials.';
      
      if (error.response) {
        // Server responded with error
        errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Unable to connect to server. Please check if the server is running.';
      } else {
        // Something else happened
        errorMessage = error.message || 'An unexpected error occurred.';
      }
      
      toast({ 
        title: 'Login failed', 
        description: errorMessage, 
        variant: 'destructive' 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground">Welcome Back</h1>
          <p className="text-muted-foreground mt-2">Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-8 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-1">Email</label>
            <input 
              id="login-email"
              name="email"
              type="email" 
              required 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="you@example.com"
              className="w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:border-primary" 
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-foreground mb-1">Password</label>
            <input 
              id="login-password"
              name="password"
              type="password" 
              required 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••"
              className="w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:border-primary" 
            />
          </div>
          <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <p className="text-center text-sm text-muted-foreground">
            Don't have an account? <Link to="/signup" className="text-primary hover:underline font-medium">Sign up</Link>
          </p>
          <p className="text-center text-xs text-muted-foreground">
            Need to create an account first? <Link to="/signup" className="text-primary hover:underline">Sign up here</Link>
          </p>
          <p className="text-center text-xs text-muted-foreground border-t border-border pt-3 mt-3">
            <strong>Admin:</strong> admin@admin.com / admin — then open <Link to="/admin" className="text-primary hover:underline">/admin</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
