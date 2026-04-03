import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signup(name, email, password);
      toast({ title: 'Account created!', description: 'Welcome! You have been signed up successfully.' });
      navigate('/');
    } catch (error: any) {
      console.error('Signup error:', error);
      let errorMessage = 'Please try again.';
      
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
        title: 'Signup failed', 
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
          <h1 className="text-3xl font-display font-bold text-foreground">Create Account</h1>
          <p className="text-muted-foreground mt-2">Join KurtiSwag today</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-xl p-8 space-y-4">
          <div>
            <label htmlFor="signup-name" className="block text-sm font-medium text-foreground mb-1">Full Name</label>
            <input 
              id="signup-name"
              name="name"
              type="text" 
              required 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="Your name"
              className="w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:border-primary" 
            />
          </div>
          <div>
            <label htmlFor="signup-email" className="block text-sm font-medium text-foreground mb-1">Email</label>
            <input 
              id="signup-email"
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
            <label htmlFor="signup-password" className="block text-sm font-medium text-foreground mb-1">Password</label>
            <input 
              id="signup-password"
              name="password"
              type="password" 
              required 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              placeholder="••••••••" 
              minLength={6}
              className="w-full border border-input rounded-lg px-4 py-3 text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:border-primary" 
            />
          </div>
          <button type="submit" disabled={loading} className="btn-gold w-full disabled:opacity-50">
            {loading ? 'Creating...' : 'Create Account'}
          </button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account? <Link to="/login" className="text-primary hover:underline font-medium">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
