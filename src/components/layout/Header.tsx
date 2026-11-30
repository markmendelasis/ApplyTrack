import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../common/Button';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenNewApplication?: () => void;
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  onOpenNewApplication,
  title,
}) => {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 focus:outline-none"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        {title && (
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            {title}
          </h1>
        )}
      </div>

      <div className="flex items-center gap-3">
        {onOpenNewApplication && (
          <Button
            size="sm"
            onClick={onOpenNewApplication}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add Application
          </Button>
        )}

        {user && (
          <Link
            to="/settings"
            className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1 rounded-lg text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
            title="Account Settings"
          >
            <div className="w-7 h-7 rounded-full bg-brand-50 text-brand-700 border border-brand-200 font-bold flex items-center justify-center text-xs">
              {user.email?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span className="hidden sm:inline max-w-[160px] truncate">
              {user.email}
            </span>
          </Link>
        )}
      </div>
    </header>
  );
};
