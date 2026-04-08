import React from 'react';
import { useAuth } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';
import { LogOut, Clock, Bookmark, User } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, signOut, watchHistory, watchlist } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate('/signin');
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-20 max-w-4xl mx-auto page-transition-enter">
      <div className="flex items-center gap-6 mb-12">
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
          <User className="w-10 h-10 text-primary" />
        </div>
        <div>
          <h1 className="text-4xl font-display tracking-wide text-foreground">{user?.name || 'Guest'}</h1>
          <p className="text-muted-foreground">{user?.isGuest ? 'Guest Account' : user?.name}</p>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-display tracking-wide text-foreground">Watch History</h2>
          </div>
          {watchHistory.length === 0 ? (
            <p className="text-muted-foreground text-sm">No watch history yet. Start watching something!</p>
          ) : (
            <p className="text-muted-foreground text-sm">{watchHistory.length} items watched</p>
          )}
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <div className="flex items-center gap-3 mb-4">
            <Bookmark className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-display tracking-wide text-foreground">Watchlist</h2>
          </div>
          {watchlist.length === 0 ? (
            <p className="text-muted-foreground text-sm">Your watchlist is empty. Add shows to watch later!</p>
          ) : (
            <p className="text-muted-foreground text-sm">{watchlist.length} items in watchlist</p>
          )}
        </div>

        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 bg-destructive/10 text-destructive px-6 py-4 rounded-lg hover:bg-destructive/20 transition-colors w-full"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Profile;
