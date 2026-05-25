import React, { useEffect, useState } from 'react';
import { FaBox, FaBriefcase } from 'react-icons/fa';
import api from '../../../services/api';
import '../../Style/AdminDashboard.css';

// 1. Define Interfaces for data
interface Product {
  id ?: number | string;
  name: string;
  category?: string;
  price?: number | string;
  status?: string;
}

interface JobApplication {
  id?: number | string;
  jobId?: number | string;
  applicantName: string;
  applicantEmail: string;
  resumeUrl?: string;
  appliedDate: string;
}

interface Stat {
  title: string;
  value: string | number;
  change: string;
  icon: React.ReactNode;
  color: string;
}

const Dashboard: React.FC = () => {
  const [productCount, setProductCount] = useState<number>(0);
  const [jobCount, setJobCount] = useState<number>(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [loadingJobs, setLoadingJobs] = useState<boolean>(true);
  const [loadingApplications, setLoadingApplications] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      // Products
      try {
        const productsList = await api.getProducts();
        if (Array.isArray(productsList)) {
          setProducts(productsList.slice(0, 5) as Product[]);
          setProductCount(productsList.length);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoadingProducts(false);
      }

      // Jobs
      try {
        const jobsList = await api.getJobs();
        setJobCount(Array.isArray(jobsList) ? jobsList.length : 0);
      } catch (error) {
        console.error('Error fetching jobs:', error);
      } finally {
        setLoadingJobs(false);
      }

      // Applications
      try {
        const appsList = await api.getApplications();
        if (Array.isArray(appsList)) {
          setApplications(appsList.slice(0, 5) as JobApplication[]);
        }
      } catch (error) {
        console.error('Error fetching applications:', error);
      } finally {
        setLoadingApplications(false);
      }
    };

    fetchData();
  }, []);

  const stats: Stat[] = [
    { 
      title: 'Total Products', 
      value: loadingProducts ? 'Loading...' : productCount, 
      change: '+5%', 
      icon: <FaBox />, 
      color: '#3b82f6' // Fallback icon color handled clean in CSS overrides below
    },
    { 
      title: 'Total Jobs', 
      value: loadingJobs ? 'Loading...' : jobCount, 
      change: '+12%', 
      icon: <FaBriefcase />, 
      color: '#a855f7' 
    }
  ];

  return (
    <div className="admin-dashboard">
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div className="stat-card" key={idx}>
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <h3>{stat.value}</h3>
              <p>{stat.title}</p>
              <span className="stat-change positive">{stat.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Products */}
      <div className="recent-section">
        <h3>Recent Products</h3>
        {loadingProducts ? (
          <p>Loading...</p>
        ) : products.length === 0 ? (
          <p>No products available</p>
        ) : (
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="highlight-text">{product.name}</td>
                  <td>{product.category || 'N/A'}</td>
                  <td>{product.price ? `$${product.price}` : 'N/A'}</td>
                  <td><span className="status-badge">{product.status || 'Active'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Recent Job Applications */}
      <div className="recent-section">
        <h3>Recent Job Applications</h3>
        {loadingApplications ? (
          <p>Loading...</p>
        ) : applications.length === 0 ? (
          <p>No applications received</p>
        ) : (
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Candidate Name</th>
                <th>Email</th>
                <th>Job ID</th>
                <th>Applied Date</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="highlight-text">{app.applicantName || 'N/A'}</td>
                  <td>{app.applicantEmail || 'N/A'}</td>
                  <td>{app.jobId ?? 'N/A'}</td>
                  <td>{app.appliedDate ? new Date(app.appliedDate).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;