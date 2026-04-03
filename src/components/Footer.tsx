import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-navbar text-navbar-foreground mt-16">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="font-display text-2xl font-bold text-primary mb-4">KurtiSwag</h3>
          <p className="text-navbar-foreground/70 text-sm leading-relaxed">Your everyday traditional look is here. Premium ethnic wear for the modern woman.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-primary">Quick Links</h4>
          <div className="flex flex-col gap-2 text-sm text-navbar-foreground/70">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <Link to="/products" className="hover:text-primary transition-colors">Shop</Link>
            <Link to="/products?filter=new" className="hover:text-primary transition-colors">New Arrivals</Link>
            <Link to="/products?filter=sale" className="hover:text-primary transition-colors">Sale</Link>
            <Link to="/products?filter=featured" className="hover:text-primary transition-colors">Featured</Link>
            <Link to="/about" className="hover:text-primary transition-colors">About & Contact</Link>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-primary">Customer Care</h4>
          <div className="flex flex-col gap-2 text-sm text-navbar-foreground/70">
            <span>Contact Us</span>
            <span>Shipping Policy</span>
            <span>Returns & Exchanges</span>
            <span>FAQ</span>
          </div>
        </div>
        <div>
          <h4 className="font-semibold mb-3 text-primary">Stay Connected</h4>
          <p className="text-sm text-navbar-foreground/70 mb-3">Subscribe for exclusive offers and new arrivals.</p>
          <div className="flex gap-2">
            <input type="email" placeholder="Your email" className="flex-1 bg-background/10 border border-border/30 rounded-md px-3 py-2 text-sm text-navbar-foreground placeholder:text-navbar-foreground/40 outline-none focus:border-primary" />
            <button className="btn-gold text-sm px-4 py-2 rounded-md">Join</button>
          </div>
        </div>
      </div>
      <div className="border-t border-border/20 mt-8 pt-6 text-center text-sm text-navbar-foreground/50">
        © 2025 KurtiSwag. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
