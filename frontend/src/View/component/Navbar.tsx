import React, { useState, useEffect } from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
// Path updated to match your project structure
import defaultLogo from '../../assets/slashlabstxt-removebg-preview.png';

//
interface NavCard {
  id: number;
  title: string;
  category: string;
  description: string;
  path: string;
  tags: string[];
}

const AppNavbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // 2. TypeScript-ku string or null-nu state define pannanum
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleMouseEnter = (menuName: string) => {
    if (window.innerWidth > 991) {
      setActiveDropdown(menuName);
    }
  };

  const handleMouseLeave = () => {
    setActiveDropdown(null);
  };

  const handleNavigation = (path: string) => {
    navigate(path);
    window.scrollTo(0, 0);
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  };

  // 3. Arrays-ku NavCard[] type kudukka num
  const serviceCards: NavCard[] = [
    {
      id: 1,
      title: "SAP Technical Consulting",
      category: "Technical",
      description: "Enterprise-grade SAP ABAP development, system integration, performance optimization, and S/4HANA readiness assessments.",
      path: "/service",
      tags: ["ABAP", "S/4HANA", "Integration"]
    },
    {
      id: 2,
      title: "Sales & Distribution (SD)",
      category: "Functional",
      description: "Complete SAP SD module implementation including order processing, pricing, delivery management, and billing processes.",
      path: "/service",
      tags: ["Order Processing", "Pricing", "Billing"]
    },
    {
      id: 3,
      title: "Finance & Control (FI/CO)",
      category: "Functional",
      description: "SAP FI/CO module expertise covering financial accounting, controlling, asset management, and management reporting.",
      path: "/service",
      tags: ["Financial Accounting", "Controlling", "Reporting"]
    }
  ];

  const productCards: NavCard[] = [
    {
      id: 1,
      title: "InsightIQ Platform",
      category: "Analytics",
      description: "Advanced data processing structures and visualization tooling for enterprise business intelligence.",
      path: "/products",
      tags: ["Analytics", "Visualization", "BI"]
    },
    {
      id: 2,
      title: "QuizMaster Engine",
      category: "Applications",
      description: "Interactive validation engines built with custom state-driven user layers and real-time feedback.",
      path: "/products",
      tags: ["Interactive", "Real-time", "Validation"]
    },
    {
      id: 3,
      title: "Studio Canvas Kits",
      category: "UI Kits",
      description: "Pre-configured vector modules and aesthetic layout elements ready for production deployment.",
      path: "/products",
      tags: ["UI Kits", "Templates", "Components"]
    }
  ];

  const getBadgeClass = (category: string) => {
    switch(category.toLowerCase()) {
      case 'technical': return 'badge-technical';
      case 'functional': return 'badge-functional';
      case 'analytics': return 'badge-analytics';
      case 'applications': return 'badge-applications';
      case 'ui kits': return 'badge-ui';
      default: return 'badge-default';
    }
  };

  // Helper to render cards based on dropdown
  const currentCards = activeDropdown === 'services' ? serviceCards : activeDropdown === 'products' ? productCards : [];

  return (
    <div 
      className={`navbar-fixed-wrapper ${activeDropdown ? 'has-open-panel' : ''}`} 
      onMouseLeave={handleMouseLeave}
    >
      <Navbar expand="lg" className="artboard-navbar py-3" expanded={mobileMenuOpen}>
        <Container className="position-relative">
          
          <Navbar.Brand 
            onClick={() => handleNavigation('/')} 
            className="d-flex align-items-center logo-brand"
            style={{ cursor: 'pointer' }}
          >
            <img
              src={defaultLogo}
              alt="Slash Labs"
              height="28"
              className="d-inline-block align-top navbar-logo-img"
            />
          </Navbar.Brand>

          <Navbar.Toggle 
            aria-controls="navbar-nav" 
            className="custom-toggler border-0"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          />
          
          <Navbar.Collapse id="navbar-nav" className="justify-content-between">
            <Nav className="mx-auto align-items-center gap-1">
              <button onClick={() => handleNavigation('/')} className={`nav-custom-link ${location.pathname === '/' ? 'active' : ''}`}>Home</button>
              <button onClick={() => handleNavigation('/about')} className={`nav-custom-link ${location.pathname === '/about' ? 'active' : ''}`}>About</button>
              
              <div className="dropdown-trigger-wrapper" onMouseEnter={() => handleMouseEnter('services')}>
                <button 
                  className={`nav-custom-link clickable-trigger ${location.pathname === '/service' ? 'active' : ''}`}
                  onClick={() => {
                    if (window.innerWidth <= 991) setActiveDropdown(activeDropdown === 'services' ? null : 'services');
                    else handleNavigation('/service');
                  }}
                >
                  Services <span className={`dropdown-chevron-icon ${activeDropdown === 'services' ? 'rotated' : ''}`}>▾</span>
                </button>
              </div>

              <div className="dropdown-trigger-wrapper" onMouseEnter={() => handleMouseEnter('products')}>
                <button 
                  className={`nav-custom-link clickable-trigger ${location.pathname === '/products' ? 'active' : ''}`}
                  onClick={() => {
                    if (window.innerWidth <= 991) setActiveDropdown(activeDropdown === 'products' ? null : 'products');
                    else handleNavigation('/products');
                  }}
                >
                  Products <span className={`dropdown-chevron-icon ${activeDropdown === 'products' ? 'rotated' : ''}`}>▾</span>
                </button>
              </div>

              <button onClick={() => handleNavigation('/careers')} className={`nav-custom-link ${location.pathname === '/careers' ? 'active' : ''}`}>Careers</button>
              <button onClick={() => handleNavigation('/contact')} className={`nav-custom-link ${location.pathname === '/contact' ? 'active' : ''}`}>Contact</button>
            </Nav>
  
            <div className="d-flex align-items-center gap-3 mt-3 mt-lg-0">
              <button onClick={() => handleNavigation('/admin/login')} className="nav-login-link me-2">Login</button>
              <button onClick={() => handleNavigation('/get-demo')} className="btn-neon-capsule">
                Demo<span className="arrow-vector">›</span>
              </button>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* MEGA PANEL */}
      <div className={`mega-dropdown-panel-shelf ${activeDropdown ? 'panel-open' : ''}`}>
        <Container>
            <div className="category-cards-grid">
              {currentCards.map((card) => (
                <div key={card.id} className="category-studio-card" onClick={() => handleNavigation(card.path)}>
                  <div className={`card-accent-tag ${getBadgeClass(card.category)}`}>{card.category}</div>
                  <h4 className="category-card-title">{card.title}</h4>
                  <p className="category-card-desc">{card.description}</p>
                  <div className="card-tags">
                    {card.tags.map((tag, idx) => <span key={idx} className="card-tag">{tag}</span>)}
                  </div>
                  <div className="card-arrow">Learn More <span>→</span></div>
                </div>
              ))}
            </div>
        </Container>
      </div>
    </div>
  );
};

export default AppNavbar;