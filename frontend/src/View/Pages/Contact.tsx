import React, { useState, useEffect } from 'react';
import { 
  FaArrowRight, FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaClock, FaPaperPlane, FaCheckCircle, FaRocket, FaUsers, 
 
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import '../Style/Contact.css';
import api from "../../services/api"; 


// 1. Define Structures for State & Data Objects
interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  location?: string;
  latitude?: string;
  longitude?: string;
}

interface ContactInfoItem {
  icon: React.ReactNode;
  title: string;
  details: string[];
  link: string;
}

const Contact: React.FC = () => {
  const navigate = useNavigate();

  const redirectToContact = (): void => {
    navigate('/contact');
    window.scrollTo(0, 0);
  };

  const redirectToCareers = (): void => {
    navigate('/careers');
    window.scrollTo(0, 0);
  };

  // State hooks explicitly typed
  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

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

  // Google Maps function - Working redirect to Slash Labs Sivakasi
  const openGoogleMaps = () => {
    // Exact address for Slash Labs Sivakasi
    const address = "Slash Labs, Sivakasi, Tamil Nadu, India 626123";
    const encodedAddress = encodeURIComponent(address);
    // Open Google Maps with the address
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
  };

  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Form handling types
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const result = await api.submitContact(formData);
      console.log('Message sent:', result);
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 3000);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Contact Info structural mapping
  const contactInfo: ContactInfoItem[] = [
    {
      icon: <FaEnvelope />,
      title: "Email Us",
      details: ["rmg@slashlabs.in", "support@slashlabs.com"],
      link: "mailto:rmg@slashlabs.in"
    },
    {
      icon: <FaPhone />,
      title: "Call Us",
      details: ["+91 94433 63705"],
      link: "tel:+9186105 25603"
    },
    {
      icon: <FaMapMarkerAlt />,
      title: "Visit Us",
      details: ["Sivakasi, Tamil Nadu", "India - 626123"],
      link: "https://maps.google.com"
    },
    {
      icon: <FaClock />,
      title: "Working Hours",
      details: ["Mon - Fri: 9:00 AM - 6:00 PM", "Sat - Sun: Closed"],
      link: "#"
    }
  ];

  return (
    <div className="contact-container">
      {/* Hero Section */}
      <section className="contact-hero">
        <div className="container">
          <div className="contact-hero-content">
            <span className="contact-badge">GET IN TOUCH</span>
            <h1 className="contact-title">Contact <span className="highlight">Us</span></h1>
            <p className="contact-description">
              Have a project in mind? We'd love to hear from you. Let's discuss how we can help
              transform your business with our innovative solutions.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="contact-info-section">
        <div className="container">
          <div className="contact-info-grid">
            {contactInfo.map((info, index) => (
              <div className="contact-info-card" key={index}>
                <div className="contact-info-icon">{info.icon}</div>
                <h3>{info.title}</h3>
                {info.details.map((detail, idx) => (
                  <p key={idx}>{detail}</p>
                ))}
                <a href={info.link} className="contact-info-link">
                  Contact Now <FaArrowRight />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map Section */}
      <section className="contact-form-section">
        <div className="container">
          <div className="contact-wrapper">
            {/* Left Side - Form */}
            <div className="contact-form-box">
              <div className="form-header">
                <span className="form-badge">SEND MESSAGE</span>
                <h2>Let's Talk About <span className="highlight">Your Project</span></h2>
                <p>Fill out the form below and we'll get back to you within 24 hours.</p>
              </div>

              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="text"
                      name="name"
                      placeholder="Your Name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="email"
                      name="email"
                      placeholder="Your Email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone Number"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="text"
                      name="subject"
                      placeholder="Subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group full-width">
                  <textarea
                    name="message"
                    placeholder="Your Message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                <button type="submit" className="submit-btn" disabled={isLoading}>
                  {isLoading ? (
                    <>Sending... <span className="spinner-dot"></span></>
                  ) : isSubmitted ? (
                    <>Message Sent! <FaCheckCircle /></>
                  ) : (
                    <>Send Message <FaPaperPlane /></>
                  )}
                </button>
              </form>
            </div>

            {/* Right Side - Location Card */}
            <div className="contact-map-box">
              <div className="location-card">
                <div className="location-icon">
                  <FaMapMarkerAlt />
                </div>

                <h3>Visit Our Office</h3>

                <p className="location-text">
                  Slash Labs <br />
                  Sivakasi, Tamil Nadu, India
                </p>

                <div className="location-details">
                  <p><FaPhone /> +91 94433 63705</p>
                  <p><FaEnvelope /> rmg@slashlabs.in</p>
                  <p><FaClock /> Mon - Fri : 9:00 AM - 6:00 PM</p>
                </div>

                <button 
                  type="button"
                  onClick={openGoogleMaps}
                  className="map-link-btn"
                >
                  Open Google Maps <FaArrowRight />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Support Channels Section */}
      <section className="support-channels">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">HELP CENTER</span>
            <h2 className="section-title">Other Ways to <span className="highlight">Connect</span></h2>
            <p className="section-subtitle">We offer specialized support depending on your specific needs.</p>
          </div>
          <div className="channels-grid">
            <div className="channel-card">
              <div className="channel-icon"><FaRocket /></div>
              <h3>Technical Support</h3>
              <p>Already a client? Get help with technical issues or bug reports.</p>
              <button className="channel-btn" onClick={redirectToContact}>Open Ticket</button>
            </div>
            <div className="channel-card">
              <div className="channel-icon"><FaUsers /></div>
              <h3>Partnership</h3>
              <p>Interested in collaborating or becoming a referral partner?</p>
              <button className="channel-btn" onClick={redirectToContact}>Partner With Us</button>
            </div>
            <div className="channel-card">
              <div className="channel-icon"><FaRocket /></div>
              <h3>Careers</h3>
              <p>Want to join our team? Check out our current openings in Sivakasi.</p>
              <button className="channel-btn" onClick={redirectToCareers}>View Jobs</button>
            </div>
          </div>
        </div>
      </section>


      {/* FAQ Section */}
      <section className="faq-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">FAQ</span>
            <h2 className="section-title">Frequently Asked <span className="highlight">Questions</span></h2>
            <p className="section-subtitle">Find answers to common questions about our services</p>
          </div>
          <div className="faq-grid">
            <div className="faq-item">
              <h3>What services do you offer?</h3>
              <p>We offer web development, mobile app development, SAP solutions, cloud services, UI/UX design, and digital transformation consulting.</p>
            </div>
            <div className="faq-item">
              <h3>How long does a project typically take?</h3>
              <p>Project timelines vary based on complexity. A typical web or mobile app project takes 4-12 weeks from concept to launch.</p>
            </div>
            <div className="faq-item">
              <h3>Do you provide ongoing support?</h3>
              <p>Yes, we offer 24/7 technical support and maintenance packages for all our clients.</p>
            </div>
            <div className="faq-item">
              <h3>What is your pricing model?</h3>
              <p>We offer flexible pricing options including fixed-price projects, hourly rates, and monthly retainers.</p>
            </div>
            <div className="faq-item">
              <h3>Do you work with international clients?</h3>
              <p>Absolutely! We work with clients from around the globe and have experience delivering projects across different time zones.</p>
            </div>
            <div className="faq-item">
              <h3>What technologies do you specialize in?</h3>
              <p>We specialize in SAP ABAP, S/4HANA, React, Node.js, Python, Java, cloud platforms (AWS, Azure), and modern databases.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Ready to Start Your Project?</h2>
            <p>Get a free consultation and quote for your project</p>
            <button className="cta-button" onClick={redirectToContact}>
              Get Free Consultation <FaArrowRight />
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

export default Contact;