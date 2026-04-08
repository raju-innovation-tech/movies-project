import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Tv, Film, Gamepad2, User } from 'lucide-react';
import SearchBar from './SearchBar';
import { Show } from '@/lib/api';

interface NavBarProps {
  onShowSelect: (show: Show) => void;
}

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/tv-shows', label: 'TV Shows', icon: Tv },
  { path: '/movies', label: 'Movies', icon: Film },
  { path: '/games', label: 'Video Games', icon: Gamepad2 },
];

const NavBar: React.FC<NavBarProps> = ({ onShowSelect }) => {
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background via-background/95 to-transparent">
      <div className="max-w-[1800px] mx-auto px-6 py-4 flex items-center gap-8">
        <Link to="/" className="text-3xl font-display tracking-wider text-primary hover:text-primary/90 transition-colors">
          STREAMFLIX
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-4">
          <SearchBar onSelect={onShowSelect} />
          <Link
            to="/profile"
            className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center hover:bg-primary/30 transition-colors"
          >
            <User className="w-4 h-4 text-primary" />
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
