import React, { useState, useEffect } from 'react';
import { 
  FaPlus, FaEdit, FaTrash, FaSearch, FaMapMarkerAlt, 
  FaBriefcase, FaCheck, FaEyeSlash, FaUsers, 
  FaTimes, FaChevronDown, FaChevronUp,
  FaExclamationTriangle, FaSpinner
} from 'react-icons/fa';
import '../../Style/jobs.css';

// 1. Interfaces
interface Job {
  id: number;
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  salary: string;
  description: string;
  requirements: string[] | string;
  responsibilities: string[] | string;
  benefits: string[] | string;
  status: 'active' | 'inactive';
  created_at: string;
}

interface Application {
  id: number;
  position: string;
  full_name: string;
  email: string;
  phone: string;
  status: string;
  applied_date: string;
  experience?: string;
  current_ctc?: string;
  expected_ctc?: string;
  notice_period?: string;
  cover_letter?: string;
}

interface JobFormData {
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  salary: string;
  description: string;
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  status: 'active' | 'inactive';
}

const Jobs: React.FC = () => {
  // State Management
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});
  const [applications, setApplications] = useState<Application[]>([]);
  const [loadingApplications, setLoadingApplications] = useState<boolean>(true);
  const [expandedApplications, setExpandedApplications] = useState<Record<number, boolean>>({});

  const [formData, setFormData] = useState<JobFormData>({
    title: '', department: '', location: '', type: 'Full-time',
    experience: '', salary: '', description: '', 
    requirements: [], responsibilities: [], benefits: [], status: 'active'
  });

  const [reqInput, setReqInput] = useState<string>('');
  const [respInput, setRespInput] = useState<string>('');
  const [benefitInput, setBenefitInput] = useState<string>('');

  const API_BASE_URL = 'http://localhost:5000/api';

  // Helper: Parse JSON fields from DB
  const parseJobField = (field: string[] | string): string[] => {
    if (!field) return [];
    if (Array.isArray(field)) return field;
    try {
      const parsed = JSON.parse(field);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return field.split(',').map(item => item.trim()).filter(Boolean);
    }
  };

  // Get dynamic color values for job types
  const getJobTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      'Full-time': '#1b5e20',
      'Part-time': '#2e7d32',
      'Contract': '#43a047',
      'Internship': '#66bb6a',
      'Remote': '#0d1b14'
    };
    return colors[type] || '#475569';
  };

  // Fetch all jobs
  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_BASE_URL}/jobs/all`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      if (!response.ok) throw new Error('Failed to fetch jobs');
      
      const data = await response.json();
      const parsedJobs = data.map((job: Job) => ({
        ...job,
        requirements: parseJobField(job.requirements),
        responsibilities: parseJobField(job.responsibilities),
        benefits: parseJobField(job.benefits)
      }));
      setJobs(parsedJobs);
    } catch (err) {
      setError('Could not connect to the server. Please check your backend.');
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch applications
  const fetchApplications = async () => {
    setLoadingApplications(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_BASE_URL}/jobs/applications`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      if (!response.ok) throw new Error('Failed to fetch applications');
      
      const data = await response.json();
      setApplications(data);
    } catch (err) {
      console.error('Error fetching applications:', err);
    } finally {
      setLoadingApplications(false);
    }
  };

  // Toggle job status
  const handleToggleStatus = async (job: Job) => {
    try {
      const token = localStorage.getItem('adminToken');
      const newStatus = job.status === 'active' ? 'inactive' : 'active';
      const response = await fetch(`${API_BASE_URL}/jobs/${job.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...job, status: newStatus })
      });
      
      if (!response.ok) throw new Error('Failed to update status');
      
      setJobs(jobs.map(j => j.id === job.id ? { ...j, status: newStatus } : j));
    } catch (err) {
      console.error('Error updating status:', err);
      setError('Failed to update job status');
    }
  };

  // Handle edit job
  const handleEdit = (job: Job) => {
    setEditingJob(job);
    setFormData({
      title: job.title,
      department: job.department,
      location: job.location,
      type: job.type,
      experience: job.experience,
      salary: job.salary,
      description: job.description,
      requirements: Array.isArray(job.requirements) ? job.requirements : parseJobField(job.requirements),
      responsibilities: Array.isArray(job.responsibilities) ? job.responsibilities : parseJobField(job.responsibilities),
      benefits: Array.isArray(job.benefits) ? job.benefits : parseJobField(job.benefits),
      status: job.status
    });
    setShowModal(true);
  };

  // Handle delete job
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
        method: 'DELETE',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      
      if (!response.ok) throw new Error('Failed to delete job');
      
      setJobs(jobs.filter(job => job.id !== id));
    } catch (err) {
      console.error('Error deleting job:', err);
      setError('Failed to delete job');
    }
  };

  // Handle form submit
  // Handle form submit
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitting(true);
  setError(null);
  
  // Add this debug log
  console.log("Submitting job data:", JSON.stringify(formData, null, 2));
  
  try {
    const token = localStorage.getItem('adminToken');
    const url = editingJob 
      ? `${API_BASE_URL}/jobs/${editingJob.id}`
      : `${API_BASE_URL}/jobs`;
    const method = editingJob ? 'PUT' : 'POST';
    
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    });
    
    // Add this to see the actual error response
    const responseText = await response.text();
    console.log("Response status:", response.status);
    console.log("Response body:", responseText);
    
    if (!response.ok) {
      throw new Error(`Failed to save job: ${response.status} - ${responseText}`);
    }
    
    await fetchJobs();
    setShowModal(false);
    resetForm();
  } catch (err: unknown) {
    console.error('Error saving job:', err);
    const errorMessage = err instanceof Error ? err.message : String(err);
    setError(`Failed to save job: ${errorMessage}`);
  } finally {
    setSubmitting(false);
  }
};

  // Add item to array
  const addItem = (field: keyof JobFormData, value: string, setter: React.Dispatch<React.SetStateAction<string>>) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...(prev[field] as string[]), value.trim()]
      }));
      setter('');
    }
  };

  // Remove item from array
  const removeItem = (field: keyof JobFormData, index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: (prev[field] as string[]).filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setFormData({
      title: '', department: '', location: '', type: 'Full-time',
      experience: '', salary: '', description: '', 
      requirements: [], responsibilities: [], benefits: [], status: 'active'
    });
    setReqInput('');
    setRespInput('');
    setBenefitInput('');
    setEditingJob(null);
  };

  // Filter jobs based on search and status
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = 
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || job.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Load data on mount
  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spin spinner-icon" />
        <p>Loading jobs dashboard...</p>
      </div>
    );
  }

  return (
    <div className="jobs-container">
      {/* Header Section */}
      <div className="jobs-header">
        <div className="header-title">
          <h1>Job Management</h1>
          <p>Create and manage job postings</p>
        </div>
        <button 
          className="btn-primary" 
          type="button" 
          onClick={() => { 
            console.log("Opening modal...");
            resetForm(); 
            setShowModal(true); 
          }}
        >
          <FaPlus /> Post New Job
        </button>
      </div>

      {/* Metrics Row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total"><FaBriefcase /></div>
          <div className="stat-info">
            <h3>{jobs.length}</h3>
            <p>Total Jobs</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon active"><FaCheck /></div>
          <div className="stat-info">
            <h3>{jobs.filter(j => j.status === 'active').length}</h3>
            <p>Active Jobs</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon inactive"><FaEyeSlash /></div>
          <div className="stat-info">
            <h3>{jobs.filter(j => j.status === 'inactive').length}</h3>
            <p>Inactive Jobs</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon apps"><FaUsers /></div>
          <div className="stat-info">
            <h3>{loadingApplications ? '...' : applications.length}</h3>
            <p>Applications</p>
          </div>
        </div>
      </div>

      {/* Error Alert Box */}
      {error && (
        <div className="error-banner">
          <FaExclamationTriangle />
          <span>{error}</span>
          <button type="button" onClick={fetchJobs}>Retry Connections</button>
        </div>
      )}

      {/* Control Filters */}
      <div className="search-section">
        <div className="search-box">
          <FaSearch />
          <input
            type="text"
            placeholder="Search by title, department or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All Jobs</option>
          <option value="active">Active Jobs</option>
          <option value="inactive">Inactive Jobs</option>
        </select>
      </div>

      <div className="results-count">
        Showing {filteredJobs.length} of {jobs.length} jobs
      </div>

      {/* Job Postings Grid/Table */}
      {filteredJobs.length === 0 ? (
        <div className="empty-state">
          <FaBriefcase className="empty-icon" />
          <h3>No jobs found</h3>
          <p>Click the "Post New Job" button to create your first job posting.</p>
          <button className="btn-outline" type="button" onClick={() => { resetForm(); setShowModal(true); }}>
            <FaPlus /> Post New Job
          </button>
        </div>
      ) : (
        <div className="jobs-table-wrapper">
          <table className="jobs-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Department</th>
                <th>Location</th>
                <th>Type</th>
                <th>Status</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map(job => (
                <React.Fragment key={job.id}>
                  <tr>
                    <td>
                      <div className="title-cell">
                        <button type="button" className="expand-toggle" onClick={() => setExpandedRows(prev => ({...prev, [job.id]: !prev[job.id]}))}>
                          {expandedRows[job.id] ? <FaChevronUp /> : <FaChevronDown />}
                        </button>
                        <div>
                          <strong>{job.title}</strong>
                          <div className="title-meta">
                            <span>{job.experience}</span>
                            <span>{job.salary}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="dept-tag">{job.department}</span></td>
                    <td><FaMapMarkerAlt /> {job.location}</td>
                    <td>
                      <span className="type-tag" style={{ background: getJobTypeColor(job.type) }}>
                        {job.type}
                      </span>
                    </td>
                    <td>
                      <button type="button" className={`status-badge ${job.status}`} onClick={() => handleToggleStatus(job)}>
                        {job.status === 'active' ? <FaCheck /> : <FaEyeSlash />}
                        {job.status === 'active' ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>{new Date(job.created_at).toLocaleDateString()}</td>
                    <td className="action-buttons">
                      <button type="button" className="edit-btn" onClick={() => handleEdit(job)}><FaEdit /></button>
                      <button type="button" className="delete-btn" onClick={() => handleDelete(job.id)}><FaTrash /></button>
                    </td>
                  </tr>
                  
                  {expandedRows[job.id] && (
                    <tr className="expanded-row">
                      <td colSpan={7}>
                        <div className="expanded-content">
                          <h4>Description</h4>
                          <p>{job.description}</p>
                          <h4>Requirements</h4>
                          <ul>
                            {(Array.isArray(job.requirements) ? job.requirements : parseJobField(job.requirements)).map((req, i) => (
                              <li key={i}>{req}</li>
                            ))}
                          </ul>
                          <h4>Responsibilities</h4>
                          <ul>
                            {(Array.isArray(job.responsibilities) ? job.responsibilities : parseJobField(job.responsibilities)).map((resp, i) => (
                              <li key={i}>{resp}</li>
                            ))}
                          </ul>
                          <h4>Benefits</h4>
                          <ul>
                            {(Array.isArray(job.benefits) ? job.benefits : parseJobField(job.benefits)).map((ben, i) => (
                              <li key={i}>{ben}</li>
                            ))}
                          </ul>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Applications Module */}
      <section className="applications-section">
        <div className="applications-header">
          <div>
            <h2>Candidate Applications</h2>
            <p>{loadingApplications ? 'Loading applications...' : `${applications.length} application(s) received`}</p>
          </div>
        </div>

        {loadingApplications ? (
          <div className="loading-apps">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="empty-apps">
            <FaUsers className="empty-icon" />
            <p>No applications have been received yet.</p>
          </div>
        ) : (
          <div className="applications-table-wrapper">
            <table className="applications-table">
              <thead>
                <tr>
                  <th>Position</th>
                  <th>Candidate</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Applied</th>
                  <th>View</th>
                </tr>
              </thead>
              <tbody>
                {applications.map(app => (
                  <React.Fragment key={app.id}>
                    <tr>
                      <td>{app.position}</td>
                      <td>{app.full_name}</td>
                      <td>{app.email}</td>
                      <td>{app.phone}</td>
                      <td>{app.status || 'pending'}</td>
                      <td>{app.applied_date ? new Date(app.applied_date).toLocaleDateString() : 'N/A'}</td>
                      <td>
                        <button
                          type="button"
                          className="view-btn"
                          onClick={() => setExpandedApplications(prev => ({
                            ...prev,
                            [app.id]: !prev[app.id]
                          }))}
                        >
                          {expandedApplications[app.id] ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>
                    {expandedApplications[app.id] && (
                      <tr className="expanded-row">
                        <td colSpan={7}>
                          <div className="expanded-content">
                            <div className="application-detail-grid">
                              <div><strong>Experience:</strong> {app.experience || 'Not specified'}</div>
                              <div><strong>Current CTC:</strong> {app.current_ctc || 'Not specified'}</div>
                              <div><strong>Expected CTC:</strong> {app.expected_ctc || 'Not specified'}</div>
                              <div><strong>Notice Period:</strong> {app.notice_period || 'Not specified'}</div>
                            </div>
                            <div className="application-cover-letter">
                              <strong>Cover Letter:</strong>
                              <p>{app.cover_letter || 'No cover letter provided.'}</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal - Fixed Version with Inline Styles */}
      {showModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999999,
            backdropFilter: 'blur(4px)'
          }}
          onClick={() => setShowModal(false)}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '20px',
              width: '90%',
              maxWidth: '700px',
              maxHeight: '85vh',
              overflow: 'auto',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '24px',
              borderBottom: '1px solid #e2e8f0',
              position: 'sticky',
              top: 0,
              background: 'white',
              zIndex: 10
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#0d1b14', margin: 0 }}>
                {editingJob ? 'Edit Job' : 'Post New Job'}
              </h2>
              <button 
                type="button" 
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '20px',
                  cursor: 'pointer',
                  color: '#94a3b8',
                  padding: '4px'
                }}
              >
                <FaTimes />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Job Title *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})} 
                    placeholder="e.g. Senior Developer"
                    style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Department *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.department} 
                    onChange={e => setFormData({...formData, department: e.target.value})} 
                    placeholder="e.g. Engineering"
                    style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Location *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.location} 
                    onChange={e => setFormData({...formData, location: e.target.value})} 
                    placeholder="e.g. City, State"
                    style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Experience *</label>
                  <input 
                    type="text" 
                    required 
                    value={formData.experience} 
                    onChange={e => setFormData({...formData, experience: e.target.value})} 
                    placeholder="e.g. 3-5 years"
                    style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Job Type *</label>
                  <select 
                    value={formData.type} 
                    onChange={e => setFormData({...formData, type: e.target.value})}
                    style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                    <option>Remote</option>
                  </select>
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Salary Range</label>
                  <input 
                    type="text" 
                    value={formData.salary} 
                    onChange={e => setFormData({...formData, salary: e.target.value})} 
                    placeholder="e.g. ₹5L - ₹10L"
                    style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Job Description *</label>
                <textarea 
                  rows={4} 
                  required 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                  placeholder="Describe the role..."
                  style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit' }}
                />
              </div>

              {/* Requirements */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Requirements</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <input
                    type="text"
                    value={reqInput}
                    onChange={e => setReqInput(e.target.value)}
                    placeholder="Type a requirement"
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem('requirements', reqInput, setReqInput))}
                    style={{ flex: 1, padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                  <button 
                    type="button" 
                    onClick={() => addItem('requirements', reqInput, setReqInput)}
                    style={{ background: '#0d1b14', color: 'white', border: 'none', padding: '0 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    Add
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {formData.requirements.map((item, i) => (
                    <span key={i} style={{ background: '#e8f5e9', color: '#2e7d32', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {item}
                      <button type="button" onClick={() => removeItem('requirements', i)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#2e7d32' }}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Responsibilities */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Responsibilities</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <input
                    type="text"
                    value={respInput}
                    onChange={e => setRespInput(e.target.value)}
                    placeholder="Type a responsibility"
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem('responsibilities', respInput, setRespInput))}
                    style={{ flex: 1, padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                  <button 
                    type="button" 
                    onClick={() => addItem('responsibilities', respInput, setRespInput)}
                    style={{ background: '#0d1b14', color: 'white', border: 'none', padding: '0 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    Add
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {formData.responsibilities.map((item, i) => (
                    <span key={i} style={{ background: '#e8f5e9', color: '#2e7d32', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {item}
                      <button type="button" onClick={() => removeItem('responsibilities', i)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#2e7d32' }}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Benefits */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Benefits & Perks</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <input
                    type="text"
                    value={benefitInput}
                    onChange={e => setBenefitInput(e.target.value)}
                    placeholder="Type a benefit"
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addItem('benefits', benefitInput, setBenefitInput))}
                    style={{ flex: 1, padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                  />
                  <button 
                    type="button" 
                    onClick={() => addItem('benefits', benefitInput, setBenefitInput)}
                    style={{ background: '#0d1b14', color: 'white', border: 'none', padding: '0 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    Add
                  </button>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {formData.benefits.map((item, i) => (
                    <span key={i} style={{ background: '#e8f5e9', color: '#2e7d32', padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {item}
                      <button type="button" onClick={() => removeItem('benefits', i)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: '#2e7d32' }}>×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', fontSize: '13px', color: '#334155' }}>Status</label>
                <select 
                  value={formData.status} 
                  onChange={e => setFormData({...formData, status: e.target.value as 'active' | 'inactive'})}
                  style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '10px', fontSize: '14px' }}
                >
                  <option value="active">Active - Show on Careers Page</option>
                  <option value="inactive">Inactive - Hide from Careers Page</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  style={{ background: 'white', border: '1px solid #cbd5e1', padding: '10px 24px', borderRadius: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', color: '#475569' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={submitting}
                  style={{ background: '#0d1b14', color: 'white', border: 'none', padding: '10px 28px', borderRadius: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', opacity: submitting ? 0.6 : 1 }}
                >
                  {submitting && <FaSpinner className="spin" />}
                  {submitting ? 'Saving...' : (editingJob ? 'Update Job' : 'Post Job')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;