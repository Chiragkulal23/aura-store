import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Search, User, ShoppingCart, Menu, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItems } = useCart();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (location.pathname === '/products') {
      const q = searchParams.get('search') || '';
      setSearchQuery(q);
    }
  }, [location.pathname, searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/products' },
    { label: 'New Arrivals', to: '/products?filter=new' },
    { label: 'Sale', to: '/products?filter=sale' },
    { label: 'Featured', to: '/products?filter=featured' },
    { label: 'About', to: '/about' },
  ];

  return (
    <>
      {/* Marquee Strip */}
      <div className="bg-navbar overflow-hidden">
        <div className="marquee-strip flex gap-12">
          {Array(4).fill(null).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-2">
              ✨ Free Shipping on orders above ₹999 !! &nbsp;&nbsp;&nbsp; 🎉 New Collection Launched !! &nbsp;&nbsp;&nbsp; 💫 Use code FIRST10 for 10% off !!
            </span>
          ))}
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="sticky top-0 z-50 bg-navbar border-b border-navbar/80 shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="font-display text-2xl font-bold text-primary">
              KurtiSwag
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to} className="text-navbar-foreground hover:text-primary transition-colors text-sm font-medium tracking-wide uppercase">
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link to="/admin" className="text-primary hover:text-gold-light transition-colors text-sm font-medium tracking-wide uppercase">
                  Admin
                </Link>
              )}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              <button onClick={() => setSearchOpen(!searchOpen)} className="text-navbar-foreground hover:text-primary transition-colors">
                <Search size={20} />
              </button>

              {isAuthenticated ? (
                <div className="hidden md:flex items-center gap-3">
                  <Link to="/profile" className="text-navbar-foreground hover:text-primary transition-colors">
                    <User size={20} />
                  </Link>
                  <button onClick={logout} className="text-navbar-foreground hover:text-primary transition-colors text-sm">
                    Logout
                  </button>
                </div>
              ) : (
                <Link to="/login" className="hidden md:block text-navbar-foreground hover:text-primary transition-colors">
                  <User size={20} />
                </Link>
              )}

              <Link to="/cart" className="relative text-navbar-foreground hover:text-primary transition-colors">
                <ShoppingCart size={20} />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {totalItems}
                  </span>
                )}
              </Link>

              <button className="md:hidden text-navbar-foreground" onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="border-t border-border/20 bg-navbar px-4 py-3 animate-fade-in">
            <form onSubmit={handleSearch} className="container mx-auto flex gap-2">
              <input
                type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search for products..."
                className="flex-1 bg-background/10 text-navbar-foreground placeholder:text-navbar-foreground/50 border border-border/30 rounded-md px-4 py-2 outline-none focus:border-primary"
                autoFocus
              />
              <button type="submit" className="btn-gold rounded-md px-4 py-2 text-sm">Search</button>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border/20 bg-navbar px-4 py-4 animate-fade-in">
            <div className="flex flex-col gap-3">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className="text-navbar-foreground hover:text-primary transition-colors text-sm font-medium py-2">
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileOpen(false)} className="text-primary text-sm font-medium py-2">
                  Admin Panel
                </Link>
              )}
              {!isAuthenticated && (
                <Link to="/login" onClick={() => setMobileOpen(false)} className="text-navbar-foreground text-sm font-medium py-2">
                  Login / Signup
                </Link>
              )}
              {isAuthenticated && (
                <>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="text-navbar-foreground text-sm font-medium py-2">My Profile</Link>
                  <button onClick={() => { logout(); setMobileOpen(false); }} className="text-left text-navbar-foreground text-sm font-medium py-2">Logout</button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
};

export default Navbar;
