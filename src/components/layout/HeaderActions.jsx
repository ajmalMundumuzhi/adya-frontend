import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingBag, User } from "lucide-react";
import CountrySelector from "../common/CountrySelector";
import useCart from "../../hooks/useCart";
import { getCurrentCustomer } from "../../services/auth.service";

const iconClass =
  "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition-colors hover:bg-cocoa/10";

export default function HeaderActions({ searchOpen, onToggleSearch }) {
  const { itemCount } = useCart();
  const [customer, setCustomer] = useState(getCurrentCustomer);

  useEffect(() => {
    const updateCustomer = () => setCustomer(getCurrentCustomer());
    window.addEventListener("ESTEE-auth-change", updateCustomer);
    return () => window.removeEventListener("ESTEE-auth-change", updateCustomer);
  }, []);

  const accountLink = customer ? "/account" : "/login";
  const accountLabel = customer?.name || "Login / Register";

  return (
    <div className="flex items-center justify-end gap-1 sm:gap-2">
      <div className="mr-1 hidden min-[380px]:block">
        <CountrySelector variant="header" />
      </div>

      <button
        type="button"
        aria-label="Search"
        aria-expanded={searchOpen}
        aria-controls="header-search-panel"
        data-search-toggle
        onClick={onToggleSearch}
        className={iconClass}
      >
        <Search size={22} strokeWidth={1.6} aria-hidden="true" />
      </button>

      <Link to={accountLink} aria-label={accountLabel} title={accountLabel}
        className={`${iconClass} hidden lg:inline-flex`}>
        <User size={22} strokeWidth={1.6} aria-hidden="true" />
      </Link>

      <Link
        to="/cart"
        aria-label={itemCount > 0 ? `Cart, ${itemCount} items` : "Cart"}
        className={iconClass}
      >
        <ShoppingBag size={22} strokeWidth={1.6} aria-hidden="true" />
        {itemCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-cocoa px-1 text-[10px] font-semibold text-cream">
            {itemCount}
          </span>
        )}
      </Link>
    </div>
  );
}