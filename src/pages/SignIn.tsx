import React, { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';

const SignIn: React.FC = () => {
  const { signInAsGuest } = useAuth();
  const navigate = useNavigate();
  const [entering, setEntering] = useState(false);

  const handleGuest = () => {
    setEntering(true);
    setTimeout(() => {
      signInAsGuest();
      navigate('/');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-background to-background" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />

      <div className={`relative z-10 flex flex-col items-center gap-8 transition-all duration-600 ${entering ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
        <h1 className="text-6xl md:text-8xl font-display tracking-wider text-primary">
          STREAMFLIX
        </h1>
        <p className="text-muted-foreground text-lg max-w-md text-center">
          Unlimited movies, TV shows, and more. Start watching now.
        </p>

        <div className="flex flex-col gap-4 w-full max-w-sm mt-4">
          <button
            onClick={handleGuest}
            className="w-full py-3 px-6 bg-primary text-primary-foreground rounded font-semibold text-lg hover:bg-primary/90 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            Sign in as Guest
          </button>
          <button
            onClick={handleGuest}
            className="w-full py-3 px-6 bg-secondary text-secondary-foreground rounded font-semibold hover:bg-accent transition-all duration-200"
          >
            Sign Up
          </button>
        </div>

        <p className="text-muted-foreground text-sm mt-8">
          Ready to watch? Click above to get started.
        </p>
      </div>
    </div>
  );
};

export default SignIn;
