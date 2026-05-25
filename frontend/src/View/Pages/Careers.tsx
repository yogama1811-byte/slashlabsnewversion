import React, { useState, useEffect, useRef } from 'react';
import { 
  FaArrowRight, FaCheckCircle, FaEnvelope, FaPhone, FaMapMarkerAlt, 
  FaGraduationCap, FaClock, FaDollarSign, FaHeart, FaUsers, 
  FaLaptopCode, FaTrophy, FaCalendarAlt, FaTimes,
  FaUser, FaPaperPlane, FaSpinner, FaFileUpload,
  FaBriefcase 
} from 'react-icons/fa';
import './../Style/Careers.css';

// Interfaces for Job and Form Data Structure structures
interface Job {
  id: string | number;
  title: string;
  type: string;
  status: string;
  department: string;
  location: string;
  experience?: string;
  salary?: string;
  created_at?: string;
  description?: string;
  requirements?: string | string[]; 
}

interface ApplicationFormData {
  fullName: string;
  email: string;
  phone: string;
  position: string;
  experience: string;
  currentCtc: string;
  expectedCtc: string;
  noticePeriod: string;
  coverLetter: string;
}

interface PerkItem {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const Careers: React.FC = () => {
  
  // State management typed
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showResumeModal, setShowResumeModal] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Two separate references/states for files to avoid conflicts between different modals
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [generalResumeFile, setGeneralResumeFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState<ApplicationFormData>({
    fullName: '', email: '', phone: '', position: '',
    experience: '', currentCtc: '', expectedCtc: '', noticePeriod: '', coverLetter: ''
  });
  
  const [resumeFormData, setResumeFormData] = useState<ApplicationFormData>({
    fullName: '', email: '', phone: '', position: '',
    experience: '', currentCtc: '', expectedCtc: '', noticePeriod: '', coverLetter: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isResumeSubmitting, setIsResumeSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [resumeSubmitSuccess, setResumeSubmitSuccess] = useState<boolean>(false);
  
  // HTML Input references
  const fileInputRef = useRef<HTMLInputElement>(null);
  const generalFileInputRef = useRef<HTMLInputElement>(null);

  // Job Type Color mapping helper
  const getJobTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      'Full-time': '#BFFF00',
      'Part-time': '#f59e0b',
      'Contract': '#3b82f6',
      'Internship': '#8b5cf6',
      'Remote': '#06b6d4'
    };
    return colors[type] || 'black';
  };

  // Safe JSON parser helper
  const parseJSONArray = (data: string | string[] | undefined): string[] => {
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

  // Fetch active jobs from API
  const fetchJobs = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:5000/api/jobs/all');
      
      if (!response.ok) {
        throw new Error('Failed to fetch jobs');
      }
      
      const data = await response.json();
      
      const activeJobs = Array.isArray(data) 
        ? data.filter((job: Job) => job.status === 'active')
        : [];
      
      setJobs(activeJobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setError('Unable to load job listings. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Modal Handlers
  const handleApplyClick = (job: Job): void => {
    setSelectedJob(job);
    setFormData({
      fullName: '', email: '', phone: '', position: job.title,
      experience: '', currentCtc: '', expectedCtc: '', noticePeriod: '', coverLetter: ''
    });
    setSelectedFile(null);
    setShowModal(true);
    document.body.style.overflow = 'hidden';
  };

  const handleSendResumeClick = (): void => {
    setResumeFormData({
      fullName: '', email: '', phone: '', position: '',
      experience: '', currentCtc: '', expectedCtc: '', noticePeriod: '', coverLetter: ''
    });
    setGeneralResumeFile(null);
    setShowResumeModal(true);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = (): void => {
    setShowModal(false);
    setSelectedJob(null);
    setSubmitSuccess(false);
    setSelectedFile(null);
    document.body.style.overflow = 'auto';
  };

  const closeResumeModal = (): void => {
    setShowResumeModal(false);
    setResumeSubmitSuccess(false);
    setGeneralResumeFile(null);
    document.body.style.overflow = 'auto';
  };

  // Form input change handlers
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void => {
    setResumeFormData({
      ...resumeFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileLabelClick = (): void => {
    fileInputRef.current?.click();
  };

  const handleGeneralFileLabelClick = (): void => {
    generalFileInputRef.current?.click();
  };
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
  // Generic File choice validator logic
  const validateAndGetFile = (e: React.ChangeEvent<HTMLInputElement>): File | null => {
    const file = e.target.files?.[0];
    if (file) {
      const validTypes = [
        'application/pdf', 
        'application/msword', 
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      if (validTypes.includes(file.type)) {
        return file;
      } else {
        alert('Please upload a PDF or Word document');
        e.target.value = '';
      }
    }
    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = validateAndGetFile(e);
    if (file) setSelectedFile(file);
  };

  const handleGeneralFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = validateAndGetFile(e);
    if (file) setGeneralResumeFile(file);
  };

  // Form Submission Processors
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Changed to FormData instead of raw JSON to safely carry file streams
      const multipartFormData = new FormData();
      multipartFormData.append('fullName', formData.fullName);
      multipartFormData.append('email', formData.email);
      multipartFormData.append('phone', formData.phone);
      multipartFormData.append('position', formData.position);
      multipartFormData.append('experience', formData.experience);
      multipartFormData.append('currentCtc', formData.currentCtc || '');
      multipartFormData.append('expectedCtc', formData.expectedCtc);
      multipartFormData.append('noticePeriod', formData.noticePeriod || '');
      multipartFormData.append('coverLetter', formData.coverLetter);
      
      if (selectedFile) {
        multipartFormData.append('resume', selectedFile);
      } else {
        alert('Please upload your resume before submitting.');
        setIsSubmitting(false);
        return;
      }
      
      const response = await fetch('http://localhost:5000/api/jobs/apply', {
        method: 'POST',
        body: multipartFormData // Direct wrapper object injection (No headers required)
      });
      
      const result = await response.json();
      
      if (result.success) {
        setSubmitSuccess(true);
        setTimeout(() => {
          closeModal();
        }, 2000);
      } else {
        alert('Error submitting application. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error submitting application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResumeSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsResumeSubmitting(true);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('fullName', resumeFormData.fullName);
      formDataToSend.append('email', resumeFormData.email);
      formDataToSend.append('phone', resumeFormData.phone);
      formDataToSend.append('position', resumeFormData.position || 'General Application');
      formDataToSend.append('experience', resumeFormData.experience);
      formDataToSend.append('currentCtc', resumeFormData.currentCtc);
      formDataToSend.append('expectedCtc', resumeFormData.expectedCtc);
      formDataToSend.append('noticePeriod', resumeFormData.noticePeriod);
      formDataToSend.append('coverLetter', resumeFormData.coverLetter);
      if (generalResumeFile) {
        formDataToSend.append('resume', generalResumeFile);
      }
      
      const response = await fetch('http://localhost:5000/api/jobs/apply', {
        method: 'POST',
        body: formDataToSend
      });
      
      const result = await response.json();
      
      if (result.success) {
        setResumeSubmitSuccess(true);
        setTimeout(() => {
          closeResumeModal();
        }, 2000);
      } else {
        alert('Error submitting application. Please try again.');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error submitting application. Please try again.');
    } finally {
      setIsResumeSubmitting(false);
    }
  };

  const perks: PerkItem[] = [
    { icon: <FaHeart />, title: "Health Insurance", description: "Comprehensive coverage for you and your family" },
    { icon: <FaLaptopCode />, title: "Modern Equipment", description: "Latest laptops and tools" },
    { icon: <FaTrophy />, title: "Performance Bonus", description: "Recognizing your hard work" },
    { icon: <FaUsers />, title: "Team Events", description: "Regular team outings and celebrations" }
  ];

  if (loading) {
    return (
      <div className="careers-container">
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading opportunities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="careers-container">
      {/* Hero Section */}
      <section className="careers-hero">
        <div className="container">
          <div className="careers-hero-content">
            <span className="careers-badge">JOIN OUR TEAM</span>
            <h1 className="careers-title">Build Your Career <span className="highlight">With Us</span></h1>
            <p className="careers-description">
              Join Slash Labs and be part of a dynamic team that's shaping the future of technology.
              We're looking for passionate individuals who want to make a difference.
            </p>
          </div>
        </div>
      </section>

      {/* Why Join Us Section */}
      <section className="why-join-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">WHY JOIN US</span>
            <h2 className="section-title">Why Work at <span className="highlight">Slash Labs</span></h2>
            <p className="section-subtitle">We offer more than just a job - we offer a career</p>
          </div>
          <div className="perks-grid">
            {perks.map((perk, index) => (
              <div className="perk-card" key={index}>
                <div className="perk-icon">{perk.icon}</div>
                <h3>{perk.title}</h3>
                <p>{perk.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Current Openings Section */}
      <section className="openings-section">
        <div className="container">
          <div className="section-header">
            <span className="section-badge">CURRENT OPENINGS</span>
            <h2 className="section-title">Join Our <span className="highlight">Team</span></h2>
            <p className="section-subtitle">{jobs.length} position(s) open - Explore exciting opportunities</p>
          </div>

          {error ? (
            <div className="no-jobs">
              <p>{error}</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="no-jobs">
              <p>No job openings at the moment. Please check back later!</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {jobs.map((job) => {
                const requirements = parseJSONArray(job.requirements);
                
                return (
                  <div className="job-card" key={job.id}>
                    <div className="job-card-header">
                      <span className="job-type" style={{ backgroundColor: getJobTypeColor(job.type) }}>
                        {job.type}
                      </span>
                      <span className="job-status active">Active</span>
                    </div>
                    
                    <h3 className="job-title">{job.title}</h3>
                    <p className="job-department">{job.department}</p>
                    
                    <div className="job-details">
                      <div className="job-detail">
                        <FaMapMarkerAlt />
                        <span>{job.location}</span>
                      </div>
                      <div className="job-detail">
                        <FaGraduationCap />
                        <span>{job.experience || 'Not specified'}</span>
                      </div>
                      <div className="job-detail">
                        <FaDollarSign />
                        <span>{job.salary || 'Negotiable'}</span>
                      </div>
                      <div className="job-detail">
                        <FaClock />
                        <span>{job.created_at ? new Date(job.created_at).toLocaleDateString() : 'Recently'}</span>
                      </div>
                    </div>
                    
                    <p className="job-description">
                      {job.description?.substring(0, 120) || 'No description available'}...
                    </p>
                    
                    {requirements.length > 0 && (
                      <div className="job-requirements">
                        {requirements.slice(0, 3).map((req, idx) => (
                          <span key={idx} className="requirement-badge">{req}</span>
                        ))}
                        {requirements.length > 3 && (
                          <span className="requirement-badge more">+{requirements.length - 3}</span>
                        )}
                      </div>
                    )}
                    
                    <button className="apply-btn" onClick={() => handleApplyClick(job)}>
                      Apply Now <FaArrowRight />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Culture Section */}
      <section className="culture-section">
        <div className="container">
          <div className="culture-content">
            <div className="culture-text">
              <span className="section-badge">OUR CULTURE</span>
              <h2>Life at <span className="highlight">Slash Labs</span></h2>
              <p>
                At Slash Labs, we believe in fostering a culture of innovation, collaboration, and continuous learning.
                We're a team of passionate individuals who love what we do and support each other to grow.
              </p>
              <ul className="culture-list">
                <li><FaCheckCircle /> Open and transparent communication</li>
                <li><FaCheckCircle /> Regular team building activities</li>
                <li><FaCheckCircle /> Learning and development programs</li>
                <li><FaCheckCircle /> Flexible work arrangements</li>
                <li><FaCheckCircle /> Recognition and rewards</li>
              </ul>
            </div>
            <div className="culture-image">
              <div className="image-placeholder">
                <div className="placeholder-content">
                  <FaUsers />
                  <p>Team at Work</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Don't see the right role?</h2>
            <p>Send us your resume and we'll keep you in mind for future opportunities</p>
            <button className="cta-button" onClick={handleSendResumeClick}>
              Send Resume <FaArrowRight />
            </button>
          </div>
        </div>
      </section> 

      {/* Apply Job Modal */}
      {showModal && selectedJob && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            
            {/* Structured Header Wrapper for Padding Fixes */}
            <div className="modal-header">
              <h2>Apply for {selectedJob.title}</h2>
              <button className="modal-close" onClick={closeModal}>
                <FaTimes />
              </button>
            </div>

            {submitSuccess ? (
              <div className="modal-success">
                <FaCheckCircle className="success-icon" />
                <h3>Application Submitted!</h3>
                <p>Thank you for applying. Our team will contact you soon.</p>
                <button className="close-success-btn" onClick={closeModal}>
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="application-form">

                <div className="form-row">
                  <div className="form-group">
                    <label><FaUser /> Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="form-group">
                    <label><FaEnvelope /> Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label><FaPhone /> Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>

                  <div className="form-group">
                    <label><FaBriefcase /> Position</label>
                    <input
                      type="text"
                      name="position"
                      value={formData.position}
                      readOnly
                      className="read-only-input"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label><FaGraduationCap /> Experience *</label>
                    <select
                      name="experience"
                      value={formData.experience}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Experience</option>
                      <option value="Fresher">Fresher</option>
                      <option value="1-2 years">1-2 years</option>
                      <option value="2-4 years">2-4 years</option>
                      <option value="4-6 years">4-6 years</option>
                      <option value="6+ years">6+ years</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label><FaDollarSign /> Expected CTC</label>
                    <input
                      type="text"
                      name="expectedCtc"
                      value={formData.expectedCtc}
                      onChange={handleChange}
                      placeholder="e.g. 6 LPA"
                    />
                  </div>
                </div>

                {/* Newly Added: Integrated Resume Upload Field inside the Primary Apply Modal */}
                <div className="form-group single-column-group">
                  <label><FaFileUpload /> Upload Resume (PDF/DOC/DOCX) *</label>
                  <div className="file-upload-wrapper">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileChange}
                      required
                      className="file-input"
                      ref={fileInputRef}
                    />
                    <span className="file-label" onClick={handleFileLabelClick}>Choose File</span>
                    <span className="file-name">{selectedFile ? selectedFile.name : 'No file chosen'}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label>Cover Letter</label>
                  <textarea
                    name="coverLetter"
                    rows={4}
                    value={formData.coverLetter}
                    onChange={handleChange}
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <button
                  type="submit"
                  className="submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      Submitting...
                      <FaSpinner className="spinning" />
                    </>
                  ) : (
                    <>
                      Submit Application
                      <FaPaperPlane />
                    </>
                  )}
                </button>

              </form>
            )}
          </div>
        </div>
      )}

      {/* Send Resume Modal Section */}
      {showResumeModal && (
        <div className="modal-overlay" onClick={closeResumeModal}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Send Your Resume</h2>
              <button className="modal-close" onClick={closeResumeModal}>
                <FaTimes />
              </button>
            </div>
            
            {resumeSubmitSuccess ? (
              <div className="modal-success">
                <FaCheckCircle className="success-icon" />
                <h3>Resume Sent Successfully!</h3>
                <p>Thank you for your interest. We'll review your profile and contact you when relevant opportunities arise.</p>
                <button className="close-success-btn" onClick={closeResumeModal}>Close</button>
              </div>
            ) : (
              <form onSubmit={handleResumeSubmit} className="application-form">
                <div className="form-row">
                  <div className="form-group">
                    <label><FaUser /> Full Name *</label>
                    <input
                      type="text"
                      name="fullName"
                      value={resumeFormData.fullName}
                      onChange={handleResumeChange}
                      required
                      placeholder="Enter your full name"
                    />
                  </div>
                  <div className="form-group">
                    <label><FaEnvelope /> Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={resumeFormData.email}
                      onChange={handleResumeChange}
                      required
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label><FaPhone /> Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={resumeFormData.phone}
                      onChange={handleResumeChange}
                      required
                      placeholder="+91 XXXXX XXXXX"
                    />
                  </div>
                  <div className="form-group">
                    <label><FaBriefcase /> Desired Position</label>
                    <input
                      type="text"
                      name="position"
                      value={resumeFormData.position}
                      onChange={handleResumeChange}
                      placeholder="e.g., Full Stack Developer"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label><FaGraduationCap /> Years of Experience *</label>
                    <select name="experience" value={resumeFormData.experience} onChange={handleResumeChange} required>
                      <option value="">Select experience</option>
                      <option value="Fresher">Fresher</option>
                      <option value="1-2 years">1-2 years</option>
                      <option value="2-4 years">2-4 years</option>
                      <option value="4-6 years">4-6 years</option>
                      <option value="6+ years">6+ years</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label><FaDollarSign /> Current CTC (₹ LPA)</label>
                    <input
                      type="text"
                      name="currentCtc"
                      value={resumeFormData.currentCtc}
                      onChange={handleResumeChange}
                      placeholder="e.g., 5 LPA"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label><FaDollarSign /> Expected CTC (₹ LPA) *</label>
                    <input
                      type="text"
                      name="expectedCtc"
                      value={resumeFormData.expectedCtc}
                      onChange={handleResumeChange}
                      required
                      placeholder="e.g., 8 LPA"
                    />
                  </div>
                  <div className="form-group">
                    <label><FaCalendarAlt /> Notice Period *</label>
                    <select name="noticePeriod" value={resumeFormData.noticePeriod} onChange={handleResumeChange} required>
                      <option value="">Select notice period</option>
                      <option value="Immediate">Immediate</option>
                      <option value="15 days">15 days</option>
                      <option value="30 days">30 days</option>
                      <option value="45 days">45 days</option>
                      <option value="60 days">60 days</option>
                    </select>
                  </div>
                </div>

                <div className="form-group single-column-group">
                  <label><FaFileUpload /> Upload Resume (PDF/DOC/DOCX) *</label>
                  <div className="file-upload-wrapper">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleGeneralFileChange}
                      required
                      className="file-input"
                      ref={generalFileInputRef}
                    />
                    <span className="file-label" onClick={handleGeneralFileLabelClick}>Choose File</span>
                    <span className="file-name">{generalResumeFile ? generalResumeFile.name : 'No file chosen'}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label>Cover Letter / Message</label>
                  <textarea
                    name="coverLetter"
                    rows={4}
                    value={resumeFormData.coverLetter}
                    onChange={handleResumeChange}
                    placeholder="Tell us about yourself, your skills..."
                  ></textarea>
                </div>

                <button type="submit" className="submit-btn" disabled={isResumeSubmitting}>
                  {isResumeSubmitting ? (
                    <>Sending... <FaSpinner className="spinning" /></>
                  ) : (
                    <>Send Resume <FaPaperPlane /></>
                  )}
                </button>
              </form>
            )}
          
          </div>
        </div>
      )}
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

export default Careers;