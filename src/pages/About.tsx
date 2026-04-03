import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Sparkles,
  BadgeCheck,
  Store,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import heroBanner from '@/assets/hero-banner.jpg';

type FormState = {
  name: string;
  email: string;
  message: string;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const About = () => {
  const [form, setForm] = useState<FormState>({ name: '', email: '', message: '' });
  const [touched, setTouched] = useState<Record<keyof FormState, boolean>>({
    name: false,
    email: false,
    message: false,
  });
  const errors = useMemo(() => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!form.email.trim()) next.email = 'Please enter your email.';
    else if (!isValidEmail(form.email.trim())) next.email = 'Please enter a valid email.';
    if (!form.message.trim()) next.message = 'Please enter a message.';
    else if (form.message.trim().length < 10) next.message = 'Message should be at least 10 characters.';
    return next;
  }, [form.email, form.message, form.name]);

  const canSubmit = Object.keys(errors).length === 0;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (!canSubmit) {
      toast({
        title: 'Please check the form',
        description: 'Some fields need your attention.',
        variant: 'destructive',
      });
      return;
    }
    toast({
      title: 'Message sent',
      description: 'Thanks! We’ll get back to you soon.',
    });
    setForm({ name: '', email: '', message: '' });
    setTouched({ name: false, email: false, message: false });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-background to-secondary/40">
      {/* Hero */}
      <section className="container mx-auto px-4 pt-10 pb-6 animate-fade-in">
        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          <div className="bg-card/70 backdrop-blur-md border border-border rounded-2xl shadow-sm overflow-hidden">
            <div className="relative h-56 sm:h-72 overflow-hidden">
              <img
                src={heroBanner}
                alt="KurtiSwag store banner"
                className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <div className="inline-flex items-center gap-2 bg-background/20 backdrop-blur-md border border-border/40 text-background px-3 py-1 rounded-full text-xs">
                  <Sparkles size={14} />
                  Minimal • Elegant • Modern Ethnicwear
                </div>
                <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold text-background">
                  About KurtiSwag
                </h1>
                <p className="mt-2 text-background/80 text-sm sm:text-base leading-relaxed">
                  Your everyday traditional look—curated with premium fabrics, modern fits, and a boutique feel.
                </p>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  {
                    icon: Store,
                    title: 'Curated collections',
                    body: 'Handpicked styles across kurtis, sarees, and festive sets.',
                  },
                  {
                    icon: BadgeCheck,
                    title: 'Quality first',
                    body: 'Focus on craftsmanship, comfort, and finishing.',
                  },
                  {
                    icon: Sparkles,
                    title: 'Modern styling',
                    body: 'E-commerce experience with a boutique-level look.',
                  },
                ].map((f) => (
                  <div
                    key={f.title}
                    className="rounded-xl border border-border bg-background/60 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <f.icon className="text-primary" size={18} />
                    <p className="mt-2 font-semibold text-foreground text-sm">{f.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{f.body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-border bg-muted/40 p-5">
                <p className="font-semibold text-foreground">Our mission</p>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  Make traditional wear effortless—beautiful pieces that feel premium, photograph well, and stay
                  comfortable all day. We keep it simple: fewer, better products—always.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/products"
                  className="btn-gold rounded-full px-5 py-2 text-sm shadow-sm hover:shadow-md transition-shadow"
                >
                  Explore products
                </Link>
                <a
                  href="#contact"
                  className="rounded-full px-5 py-2 text-sm border border-border bg-background/60 hover:bg-muted transition-colors"
                >
                  Contact us
                </a>
              </div>
            </div>
          </div>

          {/* Side card */}
          <div className="bg-card/70 backdrop-blur-md border border-border rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                Why customers love us
              </h2>
              <div className="h-1 w-14 bg-primary rounded-full mt-3" />
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                We’re building KurtiSwag with a modern e-commerce mindset—clear product info, smooth shopping
                flows, and consistent quality. From day-to-day kurtis to occasion-ready sarees, everything is
                selected with care.
              </p>
              <ul className="mt-5 space-y-3 text-sm">
                {[
                  'Premium fabrics and neat finishing',
                  'Fresh arrivals and featured picks',
                  'Sale & category labels for easy browsing',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-foreground">
                    <span className="mt-1 inline-block h-2 w-2 rounded-full bg-primary" />
                    <span className="text-muted-foreground">{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 rounded-xl border border-border bg-background/60 p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Need help choosing?</p>
                <p className="font-semibold text-foreground">Talk to our team</p>
              </div>
              <a
                href="#contact"
                className="rounded-full px-4 py-2 text-sm bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
              >
                Get support
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="container mx-auto px-4 pb-14 pt-6 scroll-mt-24">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
              Contact
            </h2>
            <div className="h-1 w-12 bg-primary rounded-full mt-3" />
            <p className="mt-3 text-sm text-muted-foreground">
              Have a question, feedback, or need styling help? We’re happy to help.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Contact details + map */}
          <div className="bg-card/70 backdrop-blur-md border border-border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 sm:p-8">
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: MapPin,
                    title: 'Address',
                    body: 'KurtiSwag Boutique, Main Market Road, India',
                  },
                  {
                    icon: Phone,
                    title: 'Phone',
                    body: '+91 98765 43210',
                  },
                  {
                    icon: Mail,
                    title: 'Email',
                    body: 'support@kurtiswag.com',
                  },
                  {
                    icon: Clock,
                    title: 'Working hours',
                    body: 'Mon–Sat: 10:00 AM – 8:00 PM',
                  },
                ].map((d) => (
                  <div
                    key={d.title}
                    className="rounded-xl border border-border bg-background/60 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <d.icon size={18} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{d.title}</p>
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{d.body}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-border bg-muted/30">
              <div className="p-4 sm:p-6">
                <div className="rounded-xl overflow-hidden border border-border shadow-sm">
                  <iframe
                    title="KurtiSwag Location"
                    src="https://www.google.com/maps?q=KurtiSwag%20Boutique%20India&output=embed"
                    className="w-full h-64"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Map is a placeholder. Update the address/coordinates anytime.
                </p>
              </div>
            </div>
          </div>

          {/* Contact form */}
          <div className="bg-card/70 backdrop-blur-md border border-border rounded-2xl shadow-sm p-6 sm:p-8">
            <h3 className="font-display text-xl font-bold text-foreground">
              Send us a message
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              We typically reply within 24 hours on working days.
            </p>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1" htmlFor="contact-name">
                  Name
                </label>
                <input
                  id="contact-name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                  className="w-full border border-input rounded-xl px-4 py-3 text-sm bg-background/60 text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  placeholder="Your name"
                />
                {touched.name && errors.name && (
                  <p className="mt-1 text-xs text-destructive">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1" htmlFor="contact-email">
                  Email
                </label>
                <input
                  id="contact-email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                  className="w-full border border-input rounded-xl px-4 py-3 text-sm bg-background/60 text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  placeholder="you@example.com"
                  inputMode="email"
                />
                {touched.email && errors.email && (
                  <p className="mt-1 text-xs text-destructive">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  onBlur={() => setTouched((p) => ({ ...p, message: true }))}
                  className="w-full border border-input rounded-xl px-4 py-3 text-sm bg-background/60 text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 min-h-[130px] resize-none"
                  placeholder="How can we help?"
                />
                {touched.message && errors.message && (
                  <p className="mt-1 text-xs text-destructive">{errors.message}</p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <p className="text-xs text-muted-foreground">
                  By submitting, you agree to be contacted back.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!canSubmit}
                >
                  <Send size={16} />
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

