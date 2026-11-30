import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Sun, Moon, Menu, X } from 'lucide-react';
import lightLogo from '../assets/logo-light.webp';
import darkLogo from '../assets/logo-dark.webp';
import './Header.css';

const Header = ({ theme, toggleTheme }) => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  // Determine which logo to show
  const currentLogo = theme === 'dark' ? darkLogo : lightLogo;

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      // If user scrolls down > 50px, toggle scrolled state
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Class for transparency: if home page AND not scrolled -> transparent
  // Otherwise -> standard (glass/solid)
  const headerClass = `header ${isHomePage && !isScrolled ? 'transparent' : 'scrolled'} ${isMenuOpen ? 'menu-open' : ''}`;

  return (
    <header className={headerClass}>
      <div className="container header-container">
        <Link to="/" className="logo-link">
          <img src={currentLogo} alt="Intelloft" className="brand-logo-img" />
        </Link>

        {/* Desktop Navigation - Always Visible */}
        <nav className="desktop-nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/about" className="nav-link">About</Link>

          <div
            className="nav-item-dropdown"
            onMouseEnter={() => setActiveDropdown('services')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <Link to="/services" className="nav-link" onClick={() => setActiveDropdown(null)}>
              Services <ChevronDown size={14} />
            </Link>
            {activeDropdown === 'services' && (
              <div className="mega-menu">
                <div className="mega-menu-content">
                  <div className="mega-menu-column">
                    <h3>
                      <Link to="/services/marketing" onClick={() => setActiveDropdown(null)}>
                        Marketing & Multimedia
                      </Link>
                    </h3>
                    <ul>
                      <li><Link to="/services/marketing?tab=digital" onClick={() => setActiveDropdown(null)}>Digital Marketing</Link></li>
                      <li><Link to="/services/marketing?tab=social" onClick={() => setActiveDropdown(null)}>Social Media Marketing</Link></li>
                      <li><Link to="/services/marketing?tab=ads" onClick={() => setActiveDropdown(null)}>Google & Meta Ads</Link></li>
                      <li><Link to="/services/marketing?tab=campaigns" onClick={() => setActiveDropdown(null)}>Advertisement Campaigns</Link></li>
                      <li><Link to="/services/marketing?tab=infographics" onClick={() => setActiveDropdown(null)}>Infographics</Link></li>
                      <li><Link to="/services/marketing?tab=shoot" onClick={() => setActiveDropdown(null)}>Photo & Video Shoot</Link></li>
                      <li><Link to="/services/marketing?tab=editing" onClick={() => setActiveDropdown(null)}>Editing Services</Link></li>
                    </ul>
                    <Link to="/services/marketing" className="btn btn-outline btn-sm" onClick={() => setActiveDropdown(null)}>View Services</Link>
                  </div>
                  <div className="mega-menu-column">
                    <h3>
                      <Link to="/services/it" onClick={() => setActiveDropdown(null)}>
                        Information & Technology
                      </Link>
                    </h3>
                    <ul>
                      <li><Link to="/services/it?tab=web" onClick={() => setActiveDropdown(null)}>Website & Web Apps</Link></li>
                      <li><Link to="/services/it?tab=software" onClick={() => setActiveDropdown(null)}>Software & ERP</Link></li>
                      <li><Link to="/services/it?tab=ecommerce" onClick={() => setActiveDropdown(null)}>E-Commerce</Link></li>
                      <li><Link to="/services/it?tab=ai-integration" onClick={() => setActiveDropdown(null)}>AI Integration</Link></li>
                      <li><Link to="/services/it?tab=ai-chatbots" onClick={() => setActiveDropdown(null)}>AI Chatbots</Link></li>
                      <li><Link to="/services/it?tab=automation" onClick={() => setActiveDropdown(null)}>Automation Solutions</Link></li>
                    </ul>
                    <Link to="/services/it" className="btn btn-outline btn-sm" onClick={() => setActiveDropdown(null)}>View Services</Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link to="/portfolio" className="nav-link">Portfolio</Link>
          <Link to="/packages" className="nav-link">Packages</Link>
        </nav>

        <div className="header-actions">
          <button
            onClick={toggleTheme}
            className="theme-toggle-switch"
            aria-label="Toggle Theme"
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <div className={`toggle-track ${theme}`}>
              <Sun size={14} className="toggle-icon sun" />
              <Moon size={14} className="toggle-icon moon" />
              <div className="toggle-thumb" />
            </div>
          </button>

          <Link to="/contact" className="btn btn-primary btn-sm btn-contact desktop-only">
            Contact
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-toggle"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle Menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation Overlay */}
        <div className={`mobile-nav-overlay ${isMenuOpen ? 'active' : ''}`}>
          <nav className="mobile-nav">
            <Link to="/" className="mobile-nav-link">Home</Link>
            <Link to="/about" className="mobile-nav-link">About</Link>
            <Link to="/services" className="mobile-nav-link">Services</Link>
            <Link to="/portfolio" className="mobile-nav-link">Portfolio</Link>
            <Link to="/packages" className="mobile-nav-link">Packages</Link>
            <Link to="/contact" className="btn btn-primary btn-mobile-contact">
              Contact Us
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
