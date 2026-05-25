import React,{useEffect} from 'react';
import { FaCheckCircle, FaUsers, FaGlobe, 
  FaLaptopCode, FaMapMarkerAlt, 
  FaCalendarAlt, FaEye, 
  FaBullseye, FaCode,  FaRocket, FaHeart,
} from 'react-icons/fa';
// import { useNavigate } from 'react-router-dom';
import './../Style/About.css';

// Explicit type definitions for safety
interface Milestone {
  year: string;
  title: string;
  desc: string;
}

interface FocusArea {
  icon: React.ReactNode;
  title: string;
  desc: string; // Changed structure to point perfectly to focus.desc in your return block
}

interface Stat {
  number: string;
  label: string;
  icon: React.ReactNode;
}

const About: React.FC = () => {
  // const navigate = useNavigate();
  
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

  const milestones: Milestone[] = [
    { year: "2024", title: "The Beginning", desc: "Slash Labs was founded in Sivakasi with a vision to bridge the rural-urban tech gap." },
    { year: "2024", title: "First Major Project", desc: "Successfully delivered InsightIQ, setting the standard for our research portals." },
    { year: "2025", title: "Team Expansion", desc: "Grew our core team of developers to handle enterprise-grade SAP and Java projects." }
  ];

  // FIXED: Removed duplicate declaration and assigned types to the 6 items with their custom SVG vector elements
  const focusAreas: FocusArea[] = [
    {
      title: "Innovation & Collaboration",
      desc: "Encouraging innovation, collaboration, and continuous learning in everything we do",
      icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg>
    },
    {
      title: "Quality Assurance",
      desc: "End-to-end project delivery with strong quality assurance and attention to detail",
      icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    },
    {
      title: "Digital Transformation",
      desc: "Supporting clients through comprehensive digital transformation journeys",
      icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3zM6 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3z"/></svg>
    },
    {
      title: "Rural Tech Talent",
      desc: "Bringing rural tech talents to the global technology stage",
      icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
    },
    {
      title: "Enterprise Solutions",
      desc: "Delivering enterprise-grade SAP development and integration services",
      icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
    },
    {
      title: "Open Source Excellence",
      desc: "Building scalable applications using cutting-edge open-source frameworks",
      icon: <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
    }
  ];
  
  const services: string[] = [
    "Scalable web and mobile applications using open-source frameworks",
    "Custom SAP ABAP development and seamless system integration",
    "Performance optimization and S/4HANA readiness",
    "End-to-end project delivery with strong quality assurance"
  ];

  const stats: Stat[] = [
    { number: "4+", label: "Open Source Projects", icon: <FaCode /> },
    { number: "7+", label: "Happy Clients", icon: <FaUsers /> },
    { number: "100%", label: "Client Satisfaction", icon: <FaHeart /> },
    { number: "24/7", label: "Technical Support", icon: <FaRocket /> }
  ];

  return (
    <div className="about-container">
      {/* Hero Section */}
      <section className="about-hero">
        <div className="container">
          <div className="about-hero-content">
            <span className="about-badge">ABOUT US</span>
            <h1 className="about-title">Who We <span className="highlight">Are</span></h1>
            <p className="about-description">
              A professional technology solutions company based in Sivakasi, Tamil Nadu, 
              committed to delivering innovative, reliable, and scalable digital solutions.
            </p>
            <div className="about-founded">
              <FaCalendarAlt className="founded-icon" />
              <span>Founded on January 16, 2024</span>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission Section */}
      <section className="vision-mission-section">
        <div className="container">
          <div className="vision-mission-grid">
            <div className="vision-card">
              <div className="card-icon"><FaEye /></div>
              <h2>Our Vision</h2>
              <p>
                To bring rural tech talents to the global technology stage, empowering them to create 
                impactful solutions while delivering innovative SAP and open-source solutions.
              </p>
            </div>

            <div className="mission-card">
              <div className="card-icon"><FaBullseye /></div>
              <h2>Our Mission</h2>
              <p>To harness deep technical expertise and creative problem-solving to deliver high-performance IT solutions.</p>
              <ul className="mission-list">
                {services.map((service, index) => (
                  <li key={index}><FaCheckCircle /> {service}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div className="stat-card" key={index}>
                <div className="stat-icon">{stat.icon}</div>
                <h3 className="stat-number">{stat.number}</h3>
                <p className="stat-label">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      {/* Journey/Timeline Section */}
      <section className="journey-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">OUR HISTORY</span>
            <h2 className="section-title">The <span className="highlight">Journey</span> So Far</h2>
            <p className="section-subtitle">Milestones that define our growth and success</p>
          </div>
          <div className="timeline">
            {milestones.map((item, index) => (
              <div className="timeline-item" key={index}>
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                  <span className="timeline-year">{item.year}</span>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Focus Areas Section */}
      <section className="focus-areas-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">WHAT DRIVES US</span>
            <h2 className="section-title">Our <span className="highlight">Focus Areas</span></h2>
            <p className="section-subtitle">The core principles that guide our work and define our approach</p>
          </div>

          <div className="focus-timeline-container">
            <div className="focus-process-wrapper">
              {focusAreas.map((focus, index) => (

                <div className="focus-process-node" key={index}>
                  <div className="focus-interactive-circle">
                    <div className="node-icon-container">{focus.icon}</div>
                    <div className="node-pulse-ring"></div>
                  </div>
                  <div className="focus-floating-card">
                    <h3>{focus.title}</h3>
                    <p>{focus.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className="location-section">
        <div className="container">
          <div className="location-card">
            <div className="location-icon"><FaMapMarkerAlt /></div>
            <h2>Proudly Based in <span className="highlight">Sivakasi, Tamil Nadu</span></h2>
            <p>Serving as the technical backbone for businesses worldwide with local talent and global standards.</p>
            <div className="location-features">
              <div className="feature"><FaGlobe /> Global Perspective</div>
              <div className="feature"><FaLaptopCode /> Technical Excellence</div>
              <div className="feature"><FaUsers /> Local Talent</div>
            </div>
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

export default About;