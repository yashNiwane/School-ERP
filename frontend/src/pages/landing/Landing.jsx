import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap, Menu, X, ChevronDown, ArrowRight,
  FlaskConical, BookOpen, Trophy, Users, Star, MapPin,
  Phone, Mail, Clock, CheckCircle, Zap, Heart, Globe,
  Music, Dumbbell, Microscope, Monitor, Bus, Utensils,
  Award, TrendingUp, Shield, ChevronLeft, ChevronRight
} from 'lucide-react';
import './Landing.css';

// ── School Data ────────────────────────────────────────────────────────────────
const SCHOOL = {
  name: 'Revere Tech School',
  tagline: 'Empowering Minds. Engineering Futures.',
  desc: 'A premier CBSE institution in Pune, Maharashtra, dedicated to shaping the next generation of innovators, leaders, and thinkers through technology-integrated learning.',
  address: 'Survey No. 45, Baner Road, Baner, Pune – 411045, Maharashtra',
  phone: '+91 20 2589 6600',
  email: 'admissions@revertech.edu.in',
  mapSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d60523.96734856563!2d73.81195!3d18.55944!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2bf2e67461101%3A0x828d43bf9d9ee343!2sBaner%2C%20Pune%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1700000000',
};

const STATS = [
  { val: '2800+', label: 'Students Enrolled' },
  { val: '180+', label: 'Qualified Faculty' },
  { val: '24+', label: 'Years of Excellence' },
  { val: '98%', label: 'Board Pass Rate' },
];

const FACILITIES = [
  { icon: Microscope, label: 'Science Labs', desc: 'State-of-art Physics, Chemistry & Biology labs with modern equipment.' },
  { icon: Monitor, label: 'Smart Classrooms', desc: 'Every classroom equipped with interactive smartboards and digital resources.' },
  { icon: BookOpen, label: 'Digital Library', desc: '15,000+ books, e-library access and dedicated reading zones.' },
  { icon: Dumbbell, label: 'Sports Complex', desc: 'Cricket ground, basketball court, swimming pool and indoor gym.' },
  { icon: Music, label: 'Performing Arts', desc: 'Music rooms, dance studio and a 600-seat auditorium.' },
  { icon: Bus, label: 'Safe Transport', desc: 'GPS-tracked fleet covering all major Pune localities.' },
  { icon: Utensils, label: 'Nutrition Cafeteria', desc: 'Hygienic canteen serving balanced meals, monitored by a dietitian.' },
  { icon: FlaskConical, label: 'Innovation Hub', desc: 'Robotics lab, 3D printers and a dedicated maker space.' },
];

const EVENTS = [
  { emoji: '🏆', title: 'Annual Tech Olympiad', date: 'February 2024', tag: 'Competition', color: '#6d28d9' },
  { emoji: '🎭', title: 'Revere Cultural Fest "Aarambh"', date: 'November 2023', tag: 'Cultural', color: '#0369a1' },
  { emoji: '🔬', title: 'Science Exhibition Day', date: 'October 2023', tag: 'Academic', color: '#15803d' },
  { emoji: '🏅', title: 'Sports Day – Revere Invitational', date: 'January 2024', tag: 'Sports', color: '#b45309' },
  { emoji: '🎓', title: 'Class X & XII Graduation', date: 'April 2024', tag: 'Milestone', color: '#be185d' },
];

const ACHIEVEMENTS = [
  { val: '98.6%', label: 'Class XII 2024 Result', icon: TrendingUp, color: '#15803d' },
  { val: '47', label: 'National Rank Holders', icon: Award, color: '#6d28d9' },
  { val: '23', label: 'Sports State Medals', icon: Trophy, color: '#b45309' },
  { val: '12', label: 'Olympiad Gold Medals', icon: Star, color: '#0369a1' },
];

const TESTIMONIALS = [
  { name: 'Mrs. Priya Iyer', role: 'Parent – Class IX', quote: 'Revere Tech School transformed my son\'s perspective on learning. The teachers genuinely care and the infrastructure is world-class.' },
  { name: 'Aarav Mehta', role: 'Student – Class XII', quote: 'The Innovation Hub and coding programs here gave me a head start. I got into IIT Bombay and I owe it to this school.' },
  { name: 'Mr. Rajesh Kulkarni', role: 'Parent – Alumni', quote: 'Both my children studied here. The values, academics and discipline shaped them into young professionals we are proud of.' },
  { name: 'Sneha Patil', role: 'Student – Class X', quote: 'The teachers make every subject interesting. I used to hate Science but now it\'s my favourite because of how they teach here.' },
];

const WHY_CHOOSE = [
  { icon: Zap, title: 'Technology-First Learning', desc: 'STEM-integrated curriculum from Grade 1, with dedicated coding and robotics tracks.' },
  { icon: Shield, title: 'Safe Campus', desc: 'CCTV-monitored premises, ID-verified entry, and a dedicated student welfare committee.' },
  { icon: Globe, title: 'Global Exposure', desc: 'Model UN, inter-school international exchanges and global competition participation.' },
  { icon: Heart, title: 'Holistic Development', desc: 'Equal focus on arts, sports, social service and emotional wellness programs.' },
  { icon: Users, title: 'Small Class Sizes', desc: 'Max 30 students per class ensures personal attention and active participation.' },
  { icon: CheckCircle, title: 'CBSE Excellence', desc: 'Consistent top CBSE board results with 100% university placement support.' },
];

const ACADEMICS_DATA = {
  'Primary (I–V)': {
    color: '#0369a1',
    desc: 'Foundation years focusing on curiosity, creativity and strong conceptual understanding.',
    subjects: ['English & Hindi Language Arts', 'Mathematics with Vedic tricks', 'Environmental Studies', 'General Knowledge', 'Computer Basics', 'Art & Craft', 'Physical Education'],
  },
  'Middle (VI–VIII)': {
    color: '#6d28d9',
    desc: 'Exploratory stage with subject specialisation and extracurricular involvement.',
    subjects: ['Mathematics & Science (NCERT)', 'Social Studies', 'English Literature', 'Third Language (Sanskrit/French)', 'Computer Science', 'Life Skills', 'STEM Projects'],
  },
  'Secondary (IX–X)': {
    color: '#15803d',
    desc: 'CBSE Board preparation with intensive practice, mock tests, and career awareness.',
    subjects: ['Mathematics', 'Science (Physics/Chemistry/Biology)', 'Social Science', 'English', 'Hindi/IT/French', 'Robotics Elective', 'Board Exam Coaching'],
  },
  'Senior Sec. (XI–XII)': {
    color: '#be185d',
    desc: 'Focused streams — Science, Commerce and Humanities — with JEE/NEET/CA coaching.',
    subjects: ['Physics / Maths / Biology / Economics', 'Chemistry / Accountancy / Legal Studies', 'English Core', 'CS / Entrepreneurship / Physical Education', 'JEE / NEET Coaching', 'Career Counselling'],
  },
};

const GALLERY_ITEMS = [
  { label: 'Science Lab',     img: 'https://picsum.photos/seed/lab/800/500',      span: 'wide' },
  { label: 'Annual Day',      img: 'https://picsum.photos/seed/stage/400/500',    span: '' },
  { label: 'Sports Day',      img: 'https://picsum.photos/seed/sport/400/500',    span: '' },
  { label: 'Robotics Club',   img: 'https://picsum.photos/seed/robot/400/500',    span: '' },
  { label: 'Library',         img: 'https://picsum.photos/seed/books/400/500',    span: '' },
  { label: 'Auditorium',      img: 'https://picsum.photos/seed/concert/800/500',  span: 'wide' },
  { label: 'Basketball Court',img: 'https://picsum.photos/seed/basket/400/500',   span: '' },
  { label: 'Cafeteria',       img: 'https://picsum.photos/seed/food123/400/500',  span: '' },
];

const ADMISSION_STEPS = [
  { step: '01', title: 'Fill Online Form', desc: 'Complete the inquiry form and upload documents.' },
  { step: '02', title: 'Entrance Assessment', desc: 'Grade-appropriate aptitude & subject screening test.' },
  { step: '03', title: 'Parent Interview', desc: 'Brief interaction with the Academic Coordinator.' },
  { step: '04', title: 'Seat Confirmation', desc: 'Pay admission fees and confirm enrollment.' },
];

// ── Navbar ─────────────────────────────────────────────────────────────────────
const Navbar = ({ onLogin }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const links = [
    ['About', '#about'], ['Facilities', '#facilities'], ['Academics', '#academics'],
    ['Admissions', '#admissions'], ['Gallery', '#gallery'], ['Contact', '#contact'],
  ];

  const scrollTo = (id) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
    setOpen(false);
  };

  return (
    <nav className={`lp-nav ${scrolled ? 'lp-nav-solid' : ''}`}>
      <div className="lp-nav-inner">
        <div className="lp-logo">
          <GraduationCap size={28} strokeWidth={2} />
          <span>Revere Tech School</span>
        </div>
        <ul className="lp-nav-links">
          {links.map(([label, href]) => (
            <li key={label}><button onClick={() => scrollTo(href)}>{label}</button></li>
          ))}
        </ul>
        <button className="lp-login-btn" onClick={onLogin}>Staff Login →</button>
        <button className="lp-hamburger" onClick={() => setOpen(o => !o)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {open && (
        <div className="lp-mobile-menu">
          {links.map(([label, href]) => (
            <button key={label} onClick={() => scrollTo(href)}>{label}</button>
          ))}
          <button className="lp-login-btn-mobile" onClick={onLogin}>Staff Login</button>
        </div>
      )}
    </nav>
  );
};

// ── Hero ───────────────────────────────────────────────────────────────────────
const Hero = ({ onLogin }) => {
  const scrollToAdmissions = () => document.querySelector('#admissions')?.scrollIntoView({ behavior: 'smooth' });
  return (
    <section className="lp-hero">
      <div className="lp-hero-bg">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
        <div className="hero-grid" />
      </div>
      <div className="lp-hero-content">
        <div className="hero-badge">🏫 CBSE Affiliated • Est. 2001 • Pune, Maharashtra</div>
        <h1 className="hero-title">
          Where <span className="hero-gradient-text">Innovation</span><br />
          Meets <span className="hero-gradient-text">Education</span>
        </h1>
        <p className="hero-desc">{SCHOOL.desc}</p>
        <div className="hero-cta-row">
          <button className="hero-cta-primary" onClick={scrollToAdmissions}>
            Apply for Admissions <ArrowRight size={18} />
          </button>
          <button className="hero-cta-secondary" onClick={() => document.querySelector('#about')?.scrollIntoView({ behavior: 'smooth' })}>
            Explore School <ChevronDown size={18} />
          </button>
          <button className="hero-cta-login" onClick={onLogin}>
            Staff & Parent Portal <ArrowRight size={18} />
          </button>
        </div>
        <div className="hero-stats">
          {STATS.map(s => (
            <div key={s.label} className="hero-stat">
              <div className="hero-stat-val">{s.val}</div>
              <div className="hero-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ── Section Wrapper ────────────────────────────────────────────────────────────
const Section = ({ id, className = '', children }) => {
  const ref = useRef();
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('lp-visible'); obs.disconnect(); }
    }, { threshold: 0.1 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return <section id={id} className={`lp-section lp-animate ${className}`} ref={ref}>{children}</section>;
};

const SectionHeader = ({ tag, title, subtitle }) => (
  <div className="lp-section-header">
    {tag && <div className="lp-tag">{tag}</div>}
    <h2 className="lp-section-title">{title}</h2>
    {subtitle && <p className="lp-section-sub">{subtitle}</p>}
  </div>
);

// ── Main Landing Component ─────────────────────────────────────────────────────
export const Landing = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(Object.keys(ACADEMICS_DATA)[0]);
  const [testIdx, setTestIdx] = useState(0);

  const prevTest = () => setTestIdx(i => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  const nextTest = () => setTestIdx(i => (i + 1) % TESTIMONIALS.length);

  return (
    <div className="lp-root">
      <Navbar onLogin={() => navigate('/login')} />

      {/* Hero */}
      <Hero onLogin={() => navigate('/login')} />

      {/* About */}
      <Section id="about" className="lp-about">
        <div className="lp-container lp-about-grid">
          <div className="about-left">
            <SectionHeader tag="Our Story" title="Building Tomorrow's Leaders Since 2001" />
            <p className="about-text">
              Founded in 2001, Revere Tech School began with a vision to bring technology-integrated education to Pune's growing community. Today, we stand as one of Maharashtra's most respected CBSE schools, with a proven track record of academic excellence, holistic development, and innovation.
            </p>
            <p className="about-text">
              Our campus spans 12 acres in Baner, equipped with world-class infrastructure. We believe every child is uniquely gifted — our curriculum and extracurricular programs are designed to discover and nurture those gifts.
            </p>
            <div className="about-badges">
              {['CBSE Affiliated', 'ISO 9001:2015', 'Green Campus', 'STEM Certified'].map(b => (
                <span key={b} className="about-badge"><CheckCircle size={14} /> {b}</span>
              ))}
            </div>
          </div>
          <div className="about-right">
            <div className="about-stats-grid">
              {STATS.map(s => (
                <div key={s.label} className="about-stat-card">
                  <div className="about-stat-val">{s.val}</div>
                  <div className="about-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Facilities */}
      <Section id="facilities" className="lp-alt">
        <div className="lp-container">
          <SectionHeader tag="World-Class Infrastructure" title="Facilities Built for Future Readiness" subtitle="Every space at Revere Tech is designed to inspire curiosity, enable learning, and support wellbeing." />
          <div className="facilities-grid">
            {FACILITIES.map(f => (
              <div key={f.label} className="facility-card">
                <div className="facility-icon"><f.icon size={26} /></div>
                <h3 className="facility-title">{f.label}</h3>
                <p className="facility-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Activities & Events */}
      <Section id="events">
        <div className="lp-container">
          <SectionHeader tag="Life at Revere" title="Activities & Events" subtitle="Beyond the classroom — a vibrant school life that builds character, creativity and teamwork." />
          <div className="events-grid">
            {EVENTS.map(e => (
              <div key={e.title} className="event-card" style={{ borderTop: `4px solid ${e.color}` }}>
                <div className="event-emoji">{e.emoji}</div>
                <span className="event-tag" style={{ color: e.color, backgroundColor: e.color + '20' }}>{e.tag}</span>
                <h3 className="event-title">{e.title}</h3>
                <div className="event-date"><Clock size={13} /> {e.date}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Achievements */}
      <Section id="achievements" className="lp-achievements">
        <div className="lp-container">
          <SectionHeader tag="Pride & Excellence" title="Our Achievements" subtitle="Numbers that reflect years of dedication, hard work and a culture of excellence." />
          <div className="achievements-grid">
            {ACHIEVEMENTS.map(a => (
              <div key={a.label} className="achievement-card">
                <div className="achievement-icon" style={{ backgroundColor: a.color + '18', color: a.color }}>
                  <a.icon size={28} />
                </div>
                <div className="achievement-val" style={{ color: a.color }}>{a.val}</div>
                <div className="achievement-label">{a.label}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Testimonials */}
      <Section id="testimonials" className="lp-alt">
        <div className="lp-container">
          <SectionHeader tag="What They Say" title="Voices from Our Community" />
          <div className="testimonials-wrap">
            <button className="test-nav" onClick={prevTest}><ChevronLeft size={20} /></button>
            <div className="testimonial-card">
              <div className="test-quote">❝</div>
              <p className="test-text">{TESTIMONIALS[testIdx].quote}</p>
              <div className="test-author">
                <div className="test-avatar">{TESTIMONIALS[testIdx].name[0]}</div>
                <div>
                  <div className="test-name">{TESTIMONIALS[testIdx].name}</div>
                  <div className="test-role">{TESTIMONIALS[testIdx].role}</div>
                </div>
              </div>
            </div>
            <button className="test-nav" onClick={nextTest}><ChevronRight size={20} /></button>
          </div>
          <div className="test-dots">
            {TESTIMONIALS.map((_, i) => (
              <button key={i} className={`test-dot ${i === testIdx ? 'active' : ''}`} onClick={() => setTestIdx(i)} />
            ))}
          </div>
        </div>
      </Section>

      {/* Why Choose Us */}
      <Section id="why-us">
        <div className="lp-container">
          <SectionHeader tag="Why Revere?" title="What Sets Us Apart" subtitle="Our commitment goes beyond academics — we build confident, compassionate, capable individuals." />
          <div className="why-grid">
            {WHY_CHOOSE.map(w => (
              <div key={w.title} className="why-card">
                <div className="why-icon"><w.icon size={22} /></div>
                <h3 className="why-title">{w.title}</h3>
                <p className="why-desc">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Academics */}
      <Section id="academics" className="lp-alt">
        <div className="lp-container">
          <SectionHeader tag="Curriculum" title="Academics at Revere Tech" subtitle="A structured, progressive CBSE curriculum from primary to senior secondary." />
          <div className="acad-tabs">
            {Object.keys(ACADEMICS_DATA).map(tab => (
              <button
                key={tab}
                className={`acad-tab ${activeTab === tab ? 'active' : ''}`}
                style={activeTab === tab ? { borderColor: ACADEMICS_DATA[tab].color, color: ACADEMICS_DATA[tab].color, backgroundColor: ACADEMICS_DATA[tab].color + '18' } : {}}
                onClick={() => setActiveTab(tab)}
              >{tab}</button>
            ))}
          </div>
          <div className="acad-content">
            <p className="acad-desc">{ACADEMICS_DATA[activeTab].desc}</p>
            <ul className="acad-subjects">
              {ACADEMICS_DATA[activeTab].subjects.map(s => (
                <li key={s}><CheckCircle size={15} style={{ color: ACADEMICS_DATA[activeTab].color }} /> {s}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Gallery */}
      <Section id="gallery">
        <div className="lp-container">
          <SectionHeader tag="Campus Life" title="A Glimpse of Revere" subtitle="Moments that define the Revere experience." />
          <div className="gallery-grid">
            {GALLERY_ITEMS.map(g => (
              <div key={g.label} className={`gallery-tile ${g.span}`}>
                <img src={g.img} alt={g.label} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} loading="lazy" />
                <span className="gallery-label">{g.label}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Admissions */}
      <Section id="admissions" className="lp-admissions">
        <div className="lp-container">
          <SectionHeader tag="Join Revere Tech" title="Admissions 2024–25 Open" subtitle="Seats are limited. Secure your child's future at Pune's most innovative school." />
          <div className="admissions-steps">
            {ADMISSION_STEPS.map(s => (
              <div key={s.step} className="admission-step">
                <div className="step-num">{s.step}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="admissions-cta-box">
            <div className="admissions-cta-text">
              <h3>Ready to be part of the Revere family?</h3>
              <p>Admissions open for Grades I–XII. Kindergarten seats available for 2024–25.</p>
            </div>
            <div className="admissions-cta-btns">
              <a href={`tel:${SCHOOL.phone}`} className="admission-btn-primary">📞 Call Admissions</a>
              <a href={`mailto:${SCHOOL.email}`} className="admission-btn-secondary">✉ Email Us</a>
            </div>
          </div>
        </div>
      </Section>

      {/* Contact */}
      <Section id="contact" className="lp-alt">
        <div className="lp-container">
          <SectionHeader tag="Find Us" title="Contact & Location" />
          <div className="contact-grid">
            <div className="contact-info">
              <div className="contact-item"><MapPin size={20} /><div><strong>Address</strong><br />{SCHOOL.address}</div></div>
              <div className="contact-item"><Phone size={20} /><div><strong>Phone</strong><br /><a href={`tel:${SCHOOL.phone}`}>{SCHOOL.phone}</a></div></div>
              <div className="contact-item"><Mail size={20} /><div><strong>Email</strong><br /><a href={`mailto:${SCHOOL.email}`}>{SCHOOL.email}</a></div></div>
              <div className="contact-item"><Clock size={20} /><div><strong>Office Hours</strong><br />Mon – Sat: 8:00 AM – 4:00 PM</div></div>
            </div>
            <div className="contact-map">
              <iframe
                title="Revere Tech School Location"
                src={SCHOOL.mapSrc}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="footer-logo"><GraduationCap size={24} /> Revere Tech School</div>
              <p>Empowering Minds. Engineering Futures.<br />Pune, Maharashtra — Est. 2001</p>
            </div>
            <div className="footer-links-col">
              <h4>Quick Links</h4>
              {[
                ['About', '#about'],
                ['Academics', '#academics'],
                ['Facilities', '#facilities'],
                ['Gallery', '#gallery'],
                ['Portal Login', '/login']
              ].map(([l, h]) => (
                h.startsWith('#') ? (
                  <button key={l} onClick={() => document.querySelector(h)?.scrollIntoView({ behavior: 'smooth' })} style={{ background: 'none', border: 'none', padding: 0, color: 'inherit', textAlign: 'left', cursor: 'pointer', display: 'block', marginBottom: '8px', fontSize: '0.875rem', fontFamily: 'inherit' }}>{l}</button>
                ) : (
                  <Link key={l} to={h}>{l}</Link>
                )
              ))}
            </div>
            <div className="footer-links-col">
              <h4>Admissions</h4>
              {['Apply Online', 'Fee Structure', 'Scholarships', 'Transport Routes'].map(l => (
                <a key={l} href="#admissions">{l}</a>
              ))}
            </div>
            <div className="footer-links-col">
              <h4>Contact</h4>
              <a href={`tel:${SCHOOL.phone}`}>{SCHOOL.phone}</a>
              <a href={`mailto:${SCHOOL.email}`}>{SCHOOL.email}</a>
              <a href="#contact">Get Directions</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Revere Tech School, Pune. All rights reserved.</span>
            <button className="footer-login" onClick={() => window.location.href = '/login'}>Staff / Parent Login →</button>
          </div>
        </div>
      </footer>
    </div>
  );
};
