import React, { useState, useEffect,type JSX } from 'react';
import { 
  FaArrowRight, FaCheckCircle, FaServer, FaBriefcase, FaMoneyBillWave, FaBoxes, FaCode,
  FaReact, FaNodeJs,  FaPython, FaJava, FaDocker, FaAngular
} from 'react-icons/fa';
import { SiSap, SiMongodb, SiPostgresql, SiJavascript, SiTypescript } from 'react-icons/si';
import { useNavigate } from 'react-router-dom';
import './../Style/Servics.css';

// Type definitions
interface Service {
  id: number;
  title: string;
  category: string;
  description: string;
  icon_name: string;
  features: string[];
}

interface TechItem {
  name: string;
  icon: React.ReactNode;
}

const Service: React.FC = () => {
  const navigate = useNavigate();
  
  const redirectToContact = (): void => { navigate('/contact'); window.scrollTo(0, 0); };

  // Static services data based on client's actual offerings
  const services: Service[] = [
    {
      id: 1,
      title: "SAP Technical Consulting",
      category: "Technical",
      description: "Enterprise-grade SAP ABAP development, system integration, performance optimization, and S/4HANA readiness assessments.",
      icon_name: "FaServer",
      features: ["ABAP Development", "System Integration", "Performance Optimization", "S/4HANA Readiness"]
    },
    {
      id: 2,
      title: "Sales & Distribution (SD)",
      category: "Functional",
      description: "Complete SAP SD module implementation including order processing, pricing, delivery management, and billing processes.",
      icon_name: "FaBriefcase",
      features: ["Order Processing", "Pricing Strategy", "Delivery Management", "Billing Processes"]
    },
    {
      id: 3,
      title: "Finance & Control (FI/CO)",
      category: "Functional",
      description: "SAP FI/CO module expertise covering financial accounting, controlling, asset management, and management reporting.",
      icon_name: "FaMoneyBillWave",
      features: ["Financial Accounting", "Controlling", "Asset Management", "Management Reporting"]
    },
    {
      id: 4,
      title: "Materials Management (MM)",
      category: "Functional",
      description: "Complete SAP MM module implementation for inventory management, procurement, and supply chain optimization.",
      icon_name: "FaBoxes",
      features: ["Inventory Management", "Procurement", "Supply Chain", "Vendor Management"]
    },
    {
      id: 5,
      title: "Open Source Development",
      category: "Technical",
      description: "Scalable web and mobile applications using modern frameworks like React, Node.js, Angular, and PostgreSQL.",
      icon_name: "FaCode",
      features: ["Web Applications", "Mobile Apps", "API Development", "Database Design"]
    }
  ];

  // Tech Stack with icons
  const techStack: TechItem[] = [
    { name: "SAP ABAP", icon: <SiSap /> },
    { name: "SAP S/4HANA", icon: <SiSap /> },
    { name: "React.js", icon: <FaReact /> },
    { name: "Node.js", icon: <FaNodeJs /> },
    { name: "Angular", icon: <FaAngular /> },
    { name: "Python", icon: <FaPython /> },
    { name: "Java", icon: <FaJava /> },
    { name: "PostgreSQL", icon: <SiPostgresql /> },
    { name: "MongoDB", icon: <SiMongodb /> },
    { name: "Docker", icon: <FaDocker /> },
    { name: "JavaScript", icon: <SiJavascript /> },
    { name: "TypeScript", icon: <SiTypescript /> }
  ];
  const handleGlobalScrollDown = (): void => {
        const sections = [
          '.hero-premium-section',
          '.services-grid-section',
          '.tech-stack-section',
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

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const categories: string[] = ['All', 'Functional', 'Technical'];
  
  const filteredServices: Service[] = selectedCategory === 'All'
    ? services
    : services.filter((service: Service) => service.category === selectedCategory);

  const getIconComponent = (iconName: string): JSX.Element => {
    switch(iconName) {
      case 'FaServer': return <FaServer />;
      case 'FaBriefcase': return <FaBriefcase />;
      case 'FaMoneyBillWave': return <FaMoneyBillWave />;
      case 'FaBoxes': return <FaBoxes />;
      case 'FaCode': return <FaCode />;
      default: return <FaServer />;
    }
  };

  return (
    <div className="service-container">
      {/* Hero Section */}
      <section className="service-hero">
        <div className="container">
          <div className="service-hero-content">
            <span className="service-badge">OUR SERVICES</span>
            <h1 className="service-title">Comprehensive <span className="highlight">SAP & Tech Solutions</span></h1>
            <p className="service-description">
              We provide comprehensive SAP solutions across technical and functional domains, 
              combined with cutting-edge open-source development to drive your digital transformation.
            </p>
          </div>
        </div>
      </section>

      {/* Main Services Section */}
      <section className="main-services-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">WHAT WE OFFER</span>
            <h2 className="section-title">Our <span className="highlight">Services</span></h2>
            <p className="section-subtitle">Enterprise-grade solutions tailored to your business needs</p>
          </div>
          
          {/* Filter Buttons */}
          <div className="service-filter-bar">
            {categories.map((category: string) => (
              <button
                key={category}
                className={`filter-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Services Grid */}
          <div className="services-grid">
            {filteredServices.length > 0 ? (
              filteredServices.map((service: Service) => (
                <div className="service-card" key={service.id}>
                  <div className="service-icon">{getIconComponent(service.icon_name)}</div>
                  <span className="service-category">{service.category}</span>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <ul className="service-features">
                    {service.features.map((feature: string, idx: number) => (
                      <li key={idx}><FaCheckCircle /> {feature}</li>
                    ))}
                  </ul>
                  <button className="service-learn-btn" onClick={redirectToContact}>
                    Learn More <FaArrowRight />
                  </button>
                </div>
              ))
            ) : (
              <div className="no-services-message">No services found for {selectedCategory}.</div>
            )}
          </div>
        </div>
      </section>

      {/* Tech Stack Section with Icons */}
      <section className="tech-stack-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">TECHNOLOGIES WE USE</span>
            <h2 className="section-title">Our <span className="highlight">Tech Stack</span></h2>
            <p className="section-subtitle">Leveraging the best tools and frameworks in the industry</p>
          </div>
          <div className="tech-grid">
            {techStack.map((tech: TechItem, index: number) => (
              <div className="tech-item" key={index}>
                <div className="tech-icon">{tech.icon}</div>
                <span>{tech.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="why-choose-us-section">
        <div className="container">
          <div className="why-choose-grid">
            <div className="why-choose-content">
              <span className="section-badge">WHY CHOOSE US</span>
              <h2>Why <span className="highlight">Slash Labs</span></h2>
              <p>Based in Sivakasi, Tamil Nadu, we combine deep technical expertise with innovative solutions to drive your business growth.</p>
              <ul className="why-choose-list">
                <li><FaCheckCircle /> Enterprise-grade SAP solutions</li>
                <li><FaCheckCircle /> Cutting-edge open-source development</li>
                <li><FaCheckCircle /> End-to-end project delivery</li>
                <li><FaCheckCircle /> 24/7 Technical Support</li>
                <li><FaCheckCircle /> Nurturing rural tech talent</li>
              </ul>
              <button className="why-choose-btn" onClick={redirectToContact}>
                Get Started <FaArrowRight />
              </button>
            </div>
            <div className="why-choose-stats">
              <div className="stat-box">
                <h3>4+</h3>
                <p>Open Source Projects</p>
              </div>
              <div className="stat-box">
                <h3>7+</h3>
                <p>Partners & Clients</p>
              </div>
              <div className="stat-box">
                <h3>100%</h3>
                <p>Client Satisfaction</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Ready to Transform Your Business?</h2>
            <p>Let's discuss how Slash Labs can elevate your SAP landscape or build your next digital solution</p>
            <button className="cta-button" onClick={redirectToContact}>
              Contact Us Today <FaArrowRight />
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

export default Service;