import { useCallback, useState } from 'react';
import { Menu } from 'lucide-react';
import Logo from '../common/Logo';
import DesktopNav from './DesktopNav';
import HeaderActions from './HeaderActions';
import SearchPanel from './SearchPanel';
import { MOBILE_MENU_BUTTON_ID } from '../../config/navigation';

export default function Header({ menuOpen, onOpenMenu }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  return (
    <header className="sticky top-0 z-50 bg-white text-cocoa shadow-[0_2px_12px_rgba(89,50,14,0.08)] md:static md:z-auto">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <div className="flex h-16 items-center justify-between gap-2 sm:h-20 lg:grid lg:h-28 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
          <div className="flex items-center gap-1 lg:justify-self-start">
            <button
              id={MOBILE_MENU_BUTTON_ID}
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={onOpenMenu}
              className="-ml-2 icon-btn text-cocoa hover:bg-cocoa/10 lg:hidden"
            >
              <Menu size={24} aria-hidden="true" />
            </button>
            <Logo />
          </div>

          <div className="hidden lg:block lg:justify-self-center">
            <DesktopNav />
          </div>

          <div className="lg:justify-self-end">
            <HeaderActions
              searchOpen={searchOpen}
              onToggleSearch={() => setSearchOpen((current) => !current)}
            />
          </div>
        </div>
      </div>
      <SearchPanel open={searchOpen} onClose={closeSearch} />
    </header>
  );
}