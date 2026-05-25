import React, { useState, useEffect } from 'react';
import { 
  FaArrowRight, FaCheckCircle, FaMobileAlt, FaLaptopCode, FaCloudUploadAlt, 
  FaChartLine, FaUsers, FaSpinner, FaStar, FaQuoteLeft, FaClock, 
  FaHeartbeat, FaHandshake, FaRocket, FaDatabase, FaPaintBrush, FaSearch,
  FaShieldAlt, FaGem, FaCrown
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import './../Style/Home.css';

// Define explicit interfaces for type safety
interface Product {
  id?: string | number;
  status?: string;
  name?: string;
  title?: string;
  description: string;
  category?: string;
  features: string | string[];
  icon?: React.ReactNode;
}

interface WhyChooseUsItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  image?: string;
}

interface ServiceData {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface CoreFocusArea {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface Testimonial {
  name: string;
  position: string;
  text: string;
  rating: number;
  span?: number;
}

interface DefaultApplication {
  title: string;
  description: string;
  icon: React.ReactNode;
  features: string[];
}

// Type guard to check if product is from API
const isApiProduct = (product: Product | DefaultApplication): product is Product => {
  return (product as Product).category !== undefined || (product as Product).name !== undefined;
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState<number>(0);

  // Navigation handlers
  
  const redirectToServices = (): void => { navigate('/service'); window.scrollTo(0, 0); };
  const redirectToProducts = (): void => { navigate('/products'); window.scrollTo(0, 0); };
  const redirectToContact = (): void => { navigate('/contact'); window.scrollTo(0, 0); };


  // Fetch products
  useEffect(() => { 
    fetchProducts(); 
  }, []);

  const fetchProducts = async (): Promise<void> => {
    setLoadingProducts(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:5000/api/products');
      if (!response.ok) throw new Error('Failed to fetch products');
      const data = await response.json();
      const activeProducts = Array.isArray(data) 
        ? data.filter((product: any) => product.status === 'active') : [];
      setProducts(activeProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('Unable to load products');
    } finally {
      setLoadingProducts(false);
    }
  };

  const parseJSONArray = (data: any): string[] => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (typeof data === 'string') {
      try { 
        const parsed = JSON.parse(data); 
        return Array.isArray(parsed) ? parsed : []; 
      } catch (e) { 
        return []; 
      }
    }
    return [];
  };

  const getProductIcon = (category: string | undefined): React.ReactNode => {
    if (!category) return <FaCloudUploadAlt />;
    const icons: Record<string, React.ReactNode> = {
      'CRM': <FaChartLine />, 
      'ERP': <FaDatabase />, 
      'Project Management': <FaCheckCircle />,
      'Mobile Apps': <FaMobileAlt />, 
      'Electronics': <FaLaptopCode />, 
      'Clothing': <FaPaintBrush />,
      'Accessories': <FaMobileAlt />, 
      'Home & Living': <FaCloudUploadAlt />,
      'Books': <FaSearch />, 
      'Toys': <FaRocket />
    };
    return icons[category] || <FaCloudUploadAlt />;
  };

  // Hero slides data
  const heroSlides = [
    {
      title: "Transforming Ideas Into",
      highlight: "Digital Solutions",
      description: "We build premium websites, apps, and custom software that help startups and enterprises scale with confidence.",
      slogan: "Innovate · Create · Transform",
      bgImage: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop"
    },
    {
      title: "Building Future-Ready",
      highlight: "Digital Experiences",
      description: "Modern websites, scalable applications, and custom software solutions designed to accelerate your business growth.",
      slogan: "Code · Deploy · Scale",
      bgImage: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop"
    },
    {
      title: "Innovative SAP &",
      highlight: "Open Source Solutions",
      description: "Enterprise-grade SAP solutions and cutting-edge open-source development that empower businesses worldwide.",
      slogan: "Dream · Build · Succeed",
      bgImage: "https://images.unsplash.com/photo-1553877522-43269d4ea984?q=80&w=2070&auto=format&fit=crop"
    }
  ];

  // Auto-rotate slides
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  // Scroll handler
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

  // Data for sections
  const whyChooseUs: WhyChooseUsItem[] = [
    { icon: <FaUsers />, title: "Expert Team", description: "Skilled professionals with deep industry experience delivering solutions that exceed expectations.", image: "" },
    { icon: <FaClock />, title: "On-Time Delivery", description: "99% of projects delivered within deadline through efficient project management.", image: "" },
    { icon: <FaHeartbeat />, title: "Dedicated Support", description: "24/7 customer support and maintenance to keep your business running smoothly.", image: "" },
    { icon: <FaHandshake />, title: "Client-Focused Strategy", description: "Personalized solutions tailored to your unique business needs and goals.", image: "" }
  ];

  const servicesData: ServiceData[] = [
    { icon: <FaLaptopCode />, title: "Web Development", description: "Modern, responsive websites and web applications built with cutting-edge technologies like React, Node.js, and cloud infrastructure." },
    { icon: <FaMobileAlt />, title: "App Development", description: "Native and cross-platform mobile applications for iOS and Android with seamless user experiences." },
    { icon: <FaDatabase />, title: "SAP Technical Consulting", description: "Enterprise-grade SAP ABAP development, system integration, and S/4HANA readiness assessments." },
    { icon: <FaChartLine />, title: "SAP Functional Solutions", description: "Complete SD, FI/CO, and MM module implementations for streamlined business operations." }
  ];

  const coreFocusAreas: CoreFocusArea[] = [
    { number: "01", title: "Discovery & Strategy", description: "We analyze your requirements and create a strategic roadmap for success.", icon: <FaGem /> },
    { number: "02", title: "Design & Prototype", description: "Create intuitive, beautiful designs and interactive prototypes.", icon: <FaPaintBrush /> },
    { number: "03", title: "Development & Testing", description: "Build robust solutions with rigorous quality assurance.", icon: <FaCrown /> },
    { number: "04", title: "Deployment & Support", description: "Launch successfully with ongoing maintenance and support.", icon: <FaShieldAlt /> }
  ];

  const testimonials: Testimonial[] = [
    { name: "Rajesh Kumar", position: "CEO, TechSolutions", text: "Slash Labs delivered an exceptional product that transformed our operations. Their team's expertise and dedication are truly unmatched.", rating: 5 },
    { name: "Priya Sharma", position: "Founder, GrowthX", text: "The web application they built increased our efficiency by 200%. Their attention to detail and commitment to quality is remarkable.", rating: 5 },
    { name: "Amit Patel", position: "CTO, DigitalEdge", text: "Professional, knowledgeable, and always available when we need them. The best development partner we've ever worked with.", rating: 5 }
  ];

  const defaultApplications: DefaultApplication[] = [
    { title: "CRM Pro", description: "Manage customer relationships effectively with intelligent automation.", icon: <FaChartLine />, features: ["Contact Management", "Sales Tracking", "Analytics Dashboard"] },
    { title: "ERP Suite", description: "Streamline your entire business operations with an integrated platform.", icon: <FaCloudUploadAlt />, features: ["Inventory Management", "HR Solutions", "Financial Planning"] },
    { title: "ProjectHub", description: "Track projects and team productivity with powerful collaboration tools.", icon: <FaCheckCircle />, features: ["Task Assignment", "Time Tracking", "Progress Reports"] },
    { title: "Mobile First", description: "Native iOS and Android applications built for performance.", icon: <FaMobileAlt />, features: ["User-friendly UI", "Push Notifications", "Offline Support"] }
  ];

  const displayProducts = products.length > 0 ? products : defaultApplications;

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        {heroSlides.map((slide, index) => (
          <div
            key={index}
            className={`hero-slide ${currentSlide === index ? 'active' : ''}`}
            style={{ backgroundImage: `url(${slide.bgImage})` }}
          >
            <div className="hero-overlay" />
            <div className="container hero-content">
              <div className="row align-items-center min-vh-100">
                <div className="col-lg-7">
                  <div className="hero-badge">SLASH LABS ENTERPRISE</div>
                  <h1 className="hero-title">
                    {slide.title} <span className="hero-highlight">{slide.highlight}</span>
                  </h1>
                  <p className="hero-description">{slide.description}</p>
                  <div className="hero-buttons">
                    <button className="btn-primary-lime" onClick={redirectToServices}>
                      Explore Solutions <FaArrowRight />
                    </button>
                    <button className="btn-outline-light" onClick={redirectToContact}>
                      Contact Us
                    </button>
                  </div>
                </div>
                <div className="col-lg-5 d-none d-lg-block">
                  <div className="hero-card">
                    <div className="hero-card-header">
                      <span className="hero-card-badge">AI INTEGRATION READY</span>
                    </div>
                    <div className="hero-card-content">
                      <div className="code-line">~/slashlabs $ deploy --production</div>
                      <div className="code-line success">✓ System: Optimized & Secure</div>
                      <div className="code-line accent">✓ Ready for scale</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Why Choose Us Section */}
      <section className="why-choose-us-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">WHY CHOOSE US</span>
            <h2 className="section-title">Why Businesses Trust <span className="text-lime">Slash Labs</span></h2>
            <p className="section-subtitle">We combine technical expertise with client understanding to deliver premium solutions</p>
          </div>
          <div className="why-grid">
            {whyChooseUs.map((item, index) => (
              <div className="why-card" key={index}>
                <div className="why-card-image">
                  {item.image && <img src={item.image} alt={item.title} />}
                </div>
                <div className="why-card-content">
                  <div className="why-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Showcase Section */}
      <section className="services-showcase-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">OUR SERVICES</span>
            <h2 className="section-title">What <span className="text-lime">We Do</span></h2>
            <p className="section-subtitle">Comprehensive solutions tailored to your business needs</p>
          </div>
          <div className="services-grid">
            {servicesData.map((service, index) => (
              <div className="service-card" key={index}>
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <button className="service-link" onClick={redirectToServices}>
                  Learn More <FaArrowRight />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Focus Areas Section */}
      <section className="core-focus-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">OUR PROCESS</span>
            <h2 className="section-title">How <span className="text-lime">We Work</span></h2>
            <p className="section-subtitle">A systematic approach to deliver excellence</p>
          </div>
          <div className="process-grid">
            {coreFocusAreas.map((focus, index) => (
              <div className="process-card" key={index}>
                <div className="process-number">{focus.number}</div>
                <div className="process-icon">{focus.icon}</div>
                <h3>{focus.title}</h3>
                <p>{focus.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products Showcase Section */}
      <section className="products-showcase-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">OUR PRODUCTS</span>
            <h2 className="section-title">Featured <span className="text-lime">Solutions</span></h2>
            <p className="section-subtitle">Enterprise-grade applications built for performance</p>
          </div>

          {loadingProducts ? (
            <div className="loading-state">
              <FaSpinner className="spinner" />
              <p>Loading products...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <p>{error}</p>
              <button onClick={fetchProducts} className="btn-primary-lime">Retry</button>
            </div>
          ) : (
            <div className="products-grid">
              {displayProducts.slice(0, 4).map((product, index) => {
                // Use type guard to safely access properties
                const features = isApiProduct(product) 
                  ? parseJSONArray(product.features).slice(0, 3)
                  : product.features.slice(0, 3);
                
                const title = isApiProduct(product) && product.name 
                  ? product.name 
                  : (product as DefaultApplication).title;
                
                const icon = isApiProduct(product) && product.category
                  ? getProductIcon(product.category)
                  : (product as DefaultApplication).icon;

                return (
                  <div className="product-card" key={index}>
                    <div className="product-icon">{icon}</div>
                    <h3>{title}</h3>
                    <p>{product.description}</p>
                    <ul className="product-features">
                      {features.map((feature, idx) => (
                        <li key={idx}><FaCheckCircle /> {feature}</li>
                      ))}
                    </ul>
                    <button className="product-btn" onClick={redirectToProducts}>
                      Learn More <FaArrowRight />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">TESTIMONIALS</span>
            <h2 className="section-title">What Our <span className="text-lime">Clients Say</span></h2>
            <p className="section-subtitle">Real feedback from our successful clients</p>
          </div>

          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <div className="testimonial-card" key={index} style={{ '--card-span': testimonial.span || 28 } as React.CSSProperties}>
                <FaQuoteLeft className="quote-icon" />
                
                <div className="testimonial-rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FaStar key={i} className="star" />
                  ))}
                </div>

                <p className="testimonial-text">{testimonial.text}</p>
                
                <h4>{testimonial.name}</h4>
                <p className="testimonial-position">{testimonial.position}</p>
                
                <div className="google-review-tag">
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" 
                    alt="Google G Logo" 
                  />
                  Posted on <span>Google Review</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Ready to Transform Your Business?</h2>
            <p>Let's discuss how Slash Labs can help you achieve your digital goals</p>
            <button className="btn-primary-lime" onClick={redirectToContact}>
              Get Started Today <FaArrowRight />
            </button>
          </div>
        </div>
      </section>

      {/* Scroll Indicator */}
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

export default Home;