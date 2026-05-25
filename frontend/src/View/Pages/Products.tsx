import React, { useState, useEffect } from 'react';
import { 
  FaArrowRight, FaCheckCircle, FaMobileAlt, FaCloudUploadAlt, 
  FaUsers, FaShoppingCart, FaBuilding, FaCalendarAlt, 
  FaTrophy, FaHeadset, FaLock, FaShieldAlt, FaFileContract, 
  FaGlobe, FaCheck, FaRocket, FaChartLine
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './../Style/Product.css';

// 1. Define the Product interface matching your backend data structure
interface Product {
  id?: string | number; // Made optional to handle undefined from API
  name: string;
  description: string;
  category?: string;
  features?: string | string[]; // Can be a JSON string or an array of strings
}

// 2. Define structures for static content
interface RoadmapStep {
  period: string;
  goal: string;
  desc: string;
}

interface SecurityFeature {
  icon: React.ReactNode;
  title: string;
  desc: string;
}

const Products: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [visibleProducts, setVisibleProducts] = useState<number>(6);
  
  const categories: string[] = ["All", "CRM", "ERP", "E-Commerce", "Collaboration", "Mobile Apps", "Cloud"];
  
  // Navigation helpers
  const redirectToContact = (): void => {
    navigate('/contact');
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await api.getProducts();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const loadMore = (): void => {
    setVisibleProducts(prev => prev + 3);
  };

  // Roadmap Data
  const roadmapSteps: RoadmapStep[] = [
    { period: "Q3 2026", goal: "AI Integration", desc: "Implementing predictive analytics across all ERP and CRM modules." },
    { period: "Q4 2026", goal: "Global Expansion", desc: "Launching localized versions for European and Asian markets." },
    { period: "Q1 2027", goal: "Blockchain Security", desc: "Enhancing data integrity with decentralized ledger technology." }
  ];

  // Security Features Data
  const securityFeatures: SecurityFeature[] = [
    { icon: <FaLock />, title: "End-to-End Encryption", desc: "Your data is encrypted at rest and in transit using industry-standard AES-256." },
    { icon: <FaShieldAlt />, title: "Compliance Ready", desc: "Our products are designed to help you stay compliant with GDPR and local regulations." },
    { icon: <FaFileContract />, title: "SLA Guaranteed", desc: "We provide 99.9% uptime guarantees backed by legal service level agreements." }
  ];

  const handleGlobalScrollDown = (): void => {
    const sections = [
      '.hero-premium-section',
      '.why-choose-us-section',
      '.services-showcase-section',
      '.core-focus-section',
      '.products-showcase-section',
      '.testimonials-section',
      '.cta-transform-section'
    ];

    const currentScrollY = window.scrollY;
    let targetSection: Element | null = null;

    for (let i = 0; i < sections.length; i++) {
      const element = document.querySelector(sections[i]);
      if (element) {
        const elementTop = element.getBoundingClientRect().top + window.scrollY;
        if (elementTop > currentScrollY + 15) {
          targetSection = element;
          break;
        }
      }
    }

    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
    }
  };

  // Hide scroller at bottom
  useEffect(() => {
    const handleScrollVisibility = (): void => {
      const scroller = document.querySelector('.global-scroller-fixed');
      if (scroller) {
        if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 150) {
          scroller.classList.add('hidden-scroller');
        } else {
          scroller.classList.remove('hidden-scroller');
        }
      }
    };

    window.addEventListener('scroll', handleScrollVisibility);
    return () => window.removeEventListener('scroll', handleScrollVisibility);
  }, []);

  const getFeaturesArray = (features: string | string[] | undefined): string[] => {
    if (!features) return [];
    if (Array.isArray(features)) return features;
    if (typeof features === 'string') {
      try {
        const parsed = JSON.parse(features);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        console.error('Error parsing features:', e);
      }
      return [];
    }
    return [];
  };

  const getFilteredProducts = (): Product[] => {
    if (activeCategory === "All") return products;
    return products.filter(product => {
      const name = product.name || '';
      if (activeCategory === "CRM") return name.includes("CRM");
      if (activeCategory === "ERP") return name.includes("ERP");
      if (activeCategory === "E-Commerce") return name === "ShopEase";
      if (activeCategory === "Collaboration") return name === "TeamSync";
      if (activeCategory === "Mobile Apps") return name === "AppBuilder";
      if (activeCategory === "Cloud") return name === "CloudBox";
      return true;
    });
  };

  const getProductIcon = (product: Product): React.ReactNode => {
    const name = product.name || '';
    if (name.includes("CRM")) return <FaChartLine />;
    if (name.includes("ERP")) return <FaBuilding />;
    if (name === "ShopEase") return <FaShoppingCart />;
    if (name === "TeamSync") return <FaUsers />;
    if (name === "AppBuilder") return <FaMobileAlt />;
    return <FaCloudUploadAlt />;
  };

  const filteredProducts = getFilteredProducts();
  const displayedProducts = filteredProducts.slice(0, visibleProducts);

  if (loading) {
    return (
      <div className="products-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="products-container">
      {/* Hero Section */}
      <section className="products-hero">
        <div className="container">
          <div className="products-hero-content">
            <span className="products-badge">OUR PRODUCTS</span>
            <h1 className="products-title">Innovative <span className="highlight">Solutions</span></h1>
            <p className="products-description">
              Discover our range of powerful software products designed to transform your business
              and drive digital innovation.
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="categories-section">
        <div className="container">
          <div className="categories-wrapper">
            {categories.map((category, index) => (
              <button
                key={index}
                className={`category-btn ${activeCategory === category ? 'active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid Section */}
      <section className="products-grid-section">
        <div className="container">
          {displayedProducts.length === 0 ? (
            <div className="no-products">
              <p>No products found in this category.</p>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {displayedProducts.map((product, index) => (
                  <div 
                    className={`product-card ${
                      product.name && (product.name.includes("CRM") || product.name === "ShopEase" || product.name === "AppBuilder")
                        ? "bg-dark" 
                        : "bg-green"
                    }`} 
                    key={product.id || index}
                  >
                    <div className="product-card-header">
                      <div className="product-icon">
                        {getProductIcon(product)}
                      </div>
                    </div>
                    <div className="product-card-content">
                      <span className="product-category">{product.category || "Product"}</span>
                      <h3 className="product-title">{product.name}</h3>
                      <p className="product-description">{product.description}</p>
                      <ul className="product-features">
                        {getFeaturesArray(product.features).slice(0, 3).map((feature, idx) => (
                          <li key={idx}>
                            <FaCheckCircle /> {feature}
                          </li>
                        ))}
                      </ul>
                      <button className="product-btn" onClick={redirectToContact}>
                        Learn More <FaArrowRight />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {visibleProducts < filteredProducts.length && (
                <div className="load-more-container">
                  <button className="load-more-btn" onClick={loadMore}>
                    Load More Products <FaArrowRight />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Product Roadmap Section */}
      <section className="roadmap-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">FUTURE READY</span>
            <h2 className="section-title">Our Product <span className="highlight">Roadmap</span></h2>
            <p className="section-subtitle">We are constantly innovating to keep you ahead of the curve.</p>
          </div>
          <div className="roadmap-timeline">
            {roadmapSteps.map((step, index) => (
              <div className="roadmap-item" key={index}>
                <div className="roadmap-dot"></div>
                <h4 className="roadmap-period">{step.period}</h4>
                <h3>{step.goal}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Impact Section */}
      <section className="impact-section">
        <div className="container">
          <div className="impact-wrapper">
            <div className="impact-content">
              <span className="section-badge">OUR REACH</span>
              <h2 className="section-title">Powering Businesses <span className="highlight">Worldwide</span></h2>
              <p className="impact-text">
                From local startups to enterprise partners across the globe, 
                our products are designed to bridge the gap between complexity and efficiency.
              </p>
              <div className="impact-stats">
                <div className="impact-stat-item">
                  <FaGlobe />
                  <span>15+ Countries</span>
                </div>
                <div className="impact-stat-item">
                  <FaCheck />
                  <span>99.9% Uptime</span>
                </div>
              </div>
            </div>
            <div className="impact-visual">
              <div className="impact-circle">
                <FaRocket className="floating-icon" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security & Trust Section */}
      <section className="security-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">PRIVACY FIRST</span>
            <h2 className="section-title">Enterprise <span className="highlight">Security</span></h2>
            <p className="section-subtitle">We prioritize the protection of your sensitive business information.</p>
          </div>
          <div className="security-grid">
            {securityFeatures.map((feature, index) => (
              <div className="security-card" key={index}>
                <div className="security-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="why-products-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">WHY CHOOSE US</span>
            <h2 className="section-title">Why Our <span className="highlight">Products</span></h2>
            <p className="section-subtitle">Built with excellence and designed for success</p>
          </div>
          <div className="why-products-grid">
            <div className="why-card">
              <div className="why-icon"><FaTrophy /></div>
              <h3>Enterprise Grade</h3>
              <p>Built for scalability and security</p>
            </div>
            <div className="why-card">
              <div className="why-icon"><FaUsers /></div>
              <h3>User Friendly</h3>
              <p>Intuitive interface for everyone</p>
            </div>
            <div className="why-card">
              <div className="why-icon"><FaCalendarAlt /></div>
              <h3>Regular Updates</h3>
              <p>Continuous improvements and features</p>
            </div>
            <div className="why-card">
              <div className="why-icon"><FaHeadset /></div>
              <h3>24/7 Support</h3>
              <p>Dedicated support team</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Ready to Get Started?</h2>
            <p>Choose the perfect product for your business needs</p>
            <button className="cta-button" onClick={redirectToContact}>
              Start Free Trial <FaArrowRight />
            </button>
          </div>
        </div>
      </section>

      <div className="scroll-indicator" onClick={handleGlobalScrollDown}>
        <div className="mouse">
          <div className="wheel"></div>
        </div>
        <div className="arrows">
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default Products;