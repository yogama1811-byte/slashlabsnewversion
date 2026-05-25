import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import { 
  FaFacebook, 
  FaTwitter, 
  FaLinkedin, 
  FaInstagram, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt, 
  FaChevronRight 
} from 'react-icons/fa';

const NewFooter: React.FC = () => {
  const navigate = useNavigate();

  const handleNavigation = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    console.log(`Navigating to: ${path}`); // Debug log
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <footer className="glass-footer-section py-5">
      <Container className="py-2">
        <Row className="g-4 justify-content-between">
          
          {/* Column 1: Brand Logo & Description */}
          <Col lg={4} md={12} className="pe-lg-5">
            <h3 className="footer-logo mb-3">
              Slash<span className="logo-dot">Labs.</span>
            </h3>
            <p className="footer-description mb-4">
              Empowering businesses through innovative SAP solutions and cutting-edge open-source development. Based in Sivakasi, Tamil Nadu.
            </p>
            <div className="footer-social-wrapper d-flex gap-2">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-circle-btn">
                <FaFacebook />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-circle-btn">
                <FaTwitter />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-circle-btn">
                <FaLinkedin />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-circle-btn">
                <FaInstagram />
              </a>
            </div>
          </Col>

          {/* Column 2: Quick Links */}
          <Col lg={2} md={4} sm={6} className="col-6">
            <h4 className="footer-col-header mb-3">Quick Links</h4>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <a href="/" className="footer-nav-link" onClick={handleNavigation('/')}>
                  <FaChevronRight className="chevron-icon" /> Home
                </a>
              </li>
              <li>
                <a href="/about" className="footer-nav-link" onClick={handleNavigation('/about')}>
                  <FaChevronRight className="chevron-icon" /> About Us
                </a>
              </li>
              <li>
                <a href="/service" className="footer-nav-link" onClick={handleNavigation('/service')}>
                  <FaChevronRight className="chevron-icon" /> Services
                </a>
              </li>
              <li>
                <a href="/products" className="footer-nav-link" onClick={handleNavigation('/products')}>
                  <FaChevronRight className="chevron-icon" /> Products
                </a>
              </li>
              <li>
                <a href="/careers" className="footer-nav-link" onClick={handleNavigation('/careers')}>
                  <FaChevronRight className="chevron-icon" /> Careers
                </a>
              </li>
              <li>
                <a href="/contact" className="footer-nav-link" onClick={handleNavigation('/contact')}>
                  <FaChevronRight className="chevron-icon" /> Contact
                </a>
              </li>
            </ul>
          </Col>

          {/* Column 3: Our Services */}
          <Col lg={2} md={4} sm={6} className="col-6">
            <h4 className="footer-col-header mb-3">Our Services</h4>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              <li>
                <a href="/services" className="footer-nav-link" onClick={handleNavigation('/service')}>
                  <FaChevronRight className="chevron-icon" /> Web Development
                </a>
              </li>
              <li>
                <a href="/services" className="footer-nav-link" onClick={handleNavigation('/service')}>
                  <FaChevronRight className="chevron-icon" /> App Development
                </a>
              </li>
              <li>
                <a href="/services" className="footer-nav-link" onClick={handleNavigation('/service')}>
                  <FaChevronRight className="chevron-icon" /> SAP Solutions
                </a>
              </li>
              <li>
                <a href="/services" className="footer-nav-link" onClick={handleNavigation('/service')}>
                  <FaChevronRight className="chevron-icon" /> Open Source Dev
                </a>
              </li>
            </ul>
          </Col>

          {/* Column 4: Contact Info */}
          <Col lg={3} md={4} sm={12}>
            <h4 className="footer-col-header mb-3">Contact Info</h4>
            <ul className="list-unstyled d-flex flex-column gap-3 contact-info-list">
              <li className="d-flex align-items-center gap-2">
                <FaEnvelope className="contact-icon" />
                <span className="contact-text">rmg@slashlabs.in</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <FaPhone className="contact-icon" />
                <span className="contact-text">+91 98765 43210</span>
              </li>
              <li className="d-flex align-items-center gap-2">
                <FaMapMarkerAlt className="contact-icon" />
                <span className="contact-text">Sivakasi, Tamil Nadu, India</span>
              </li>
            </ul>
          </Col>
          
        </Row>

        <hr className="my-4 footer-divider-line" />

        {/* Bottom Section */}
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
          <p className="footer-bottom-copyright mb-0">
            &copy; {new Date().getFullYear()} Slash Labs. All rights reserved. Founded on January 16, 2024
          </p>
          <p className="footer-bottom-tagline mb-0">
            User-Friendly & Secure
          </p>
        </div>
      </Container>
    </footer>
  );
};

export default NewFooter;