import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaPlus, FaEdit, FaTrash, FaSearch, FaTimes, 
  FaSpinner, FaDownload
} from 'react-icons/fa';
import '../../Style/Adminproduct.css';

// 1. Define Product Interface
interface Product {
  id: number;
  name: string;
  category: string;
  price: string;
  originalPrice?: string;
  description?: string;
  features: string[] | string;
  stock: string;
  sku: string;
  status: 'active' | 'inactive';
}

// 2. Define Form Data Interface
interface ProductFormData {
  name: string;
  category: string;
  price: string;
  originalPrice: string;
  description: string;
  features: string[];
  stock: string;
  sku: string;
  status: 'active' | 'inactive';
}

const AdminProducts: React.FC = () => {
  // State Management
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<ProductFormData>({
    name: '', category: '', price: '', originalPrice: '', 
    description: '', features: [], stock: '', sku: '', status: 'active'
  });

  const API_BASE_URL = 'http://localhost:5000/api';

  const getAuthHeaders = useCallback((): HeadersInit | null => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      window.location.href = '/admin/login';
      return null;
    }
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = getAuthHeaders();
      if (!headers) return;
      
      const response = await fetch(`${API_BASE_URL}/products`, { headers });
      if (!response.ok) throw new Error('Failed to fetch products');

      const data: Product[] = await response.json();
      setProducts(data);
      setFilteredProducts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, getAuthHeaders]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    const result = products.filter(product => {
      const matchesSearch = 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || product.status === filterStatus;
      const matchesCategory = filterCategory === 'all' || product.category === filterCategory;

      return matchesSearch && matchesStatus && matchesCategory;
    });
    setFilteredProducts(result);
  }, [searchTerm, filterStatus, filterCategory, products]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const headers = getAuthHeaders();
      const url = editingProduct 
        ? `${API_BASE_URL}/products/${editingProduct.id}`
        : `${API_BASE_URL}/products`;
      
      const method = editingProduct ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: headers as HeadersInit,
        body: JSON.stringify({
          ...formData,
          features: JSON.stringify(formData.features)
        })
      });

      if (response.ok) {
        await fetchProducts();
        setShowModal(false);
        resetForm();
      }
    } catch (error) {
      alert('Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '', category: '', price: '', originalPrice: '', 
      description: '', features: [], stock: '', sku: '', status: 'active'
    });
    setEditingProduct(null);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice || '',
      description: product.description || '',
      features: typeof product.features === 'string' 
        ? JSON.parse(product.features) 
        : (product.features || []),
      stock: product.stock,
      sku: product.sku,
      status: product.status as 'active' | 'inactive' 
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const headers = getAuthHeaders();
      await fetch(`${API_BASE_URL}/products/${id}`, { method: 'DELETE', headers: headers as HeadersInit });
      fetchProducts();
    } catch (error) {
      alert('Delete failed');
    }
  };

  return (
    <div className="admin-container">
      {/* Dynamic Content Frame Headers */}
      <header className="admin-header-inline">
        <div className="header-title">
          <h1>Product Inventory</h1>
          <p>Overview of your catalog and stock levels</p>
        </div>
        <div className="header-action-group">
          <button className="btn-export-outline">
            <FaDownload /> Export Data
          </button>
          <button className="btn-add-dark" onClick={() => { resetForm(); setShowModal(true); }}>
            <FaPlus /> Add Product
          </button>
        </div>
      </header>

      {/* Synchronized Toolbar (Search & Filters) */}
      <div className="toolbar-container">
        <div className="search-box-modern">
          <FaSearch className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by product name or SKU..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
          />
        </div>
        <div className="filter-box-group">
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {[...new Set(products.map(p => p.category))].filter(Boolean).map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">Filter Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Asynchronous State UI Rendering */}
      {loading ? (
        <div className="admin-loading-screen-inline">
          <FaSpinner className="spinner-icon" />
          <p>Synchronizing inventory ledger data...</p>
        </div>
      ) : error ? (
        <div className="admin-error-banner">
          <p>System Error: {error}</p>
        </div>
      ) : (
        <main className="inventory-grid">
          {filteredProducts.map(product => (
            <div key={product.id} className="inventory-card">
              <span className="inventory-category-tag">{product.category}</span>
              <h3 className="inventory-name">{product.name}</h3>
              <div className="inventory-meta">
                <span>SKU: {product.sku || '--'}</span>
                <span className={Number(product.stock) < 10 ? 'stock-text alert' : 'stock-text'}>
                  Stock Remaining: {product.stock || '0'}
                </span>
              </div>
              <div className="inventory-price">₹{product.price}</div>
              <div className="inventory-card-footer">
                <span className={`status-label ${product.status}`}>
                  {product.status}
                </span>
                <div className="inventory-actions">
                  <FaEdit className="icon-btn edit" onClick={() => handleEdit(product)} />
                  <FaTrash className="icon-btn delete" onClick={() => handleDelete(product.id)} />
                </div>
              </div>
            </div>
          ))}
        </main>
      )}

      {/* Input Modal Form Layout Override */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduct ? 'Update Product Record' : 'Create Inventory Entry'}</h2>
              <FaTimes className="close-icon" onClick={() => setShowModal(false)} />
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-field">
                  <label>Product Name</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                  />
                </div>
                <div className="form-field">
                  <label>SKU Registry Code</label>
                  <input 
                    type="text" 
                    value={formData.sku} 
                    onChange={e => setFormData({...formData, sku: e.target.value})} 
                  />
                </div>
                <div className="form-field">
                  <label>Category</label>
                  <input 
                    required 
                    type="text" 
                    value={formData.category} 
                    onChange={e => setFormData({...formData, category: e.target.value})} 
                  />
                </div>
                <div className="form-field">
                  <label>Stock Quantity Available</label>
                  <input 
                    type="number" 
                    value={formData.stock} 
                    onChange={e => setFormData({...formData, stock: e.target.value})} 
                  />
                </div>
                <div className="form-field">
                  <label>Unit Price (₹)</label>
                  <input 
                    required 
                    type="number" 
                    value={formData.price} 
                    onChange={e => setFormData({...formData, price: e.target.value})} 
                  />
                </div>
                <div className="form-field">
                  <label>Publish Status</label>
                  <select 
                    value={formData.status} 
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      status: e.target.value as 'active' | 'inactive' 
                    })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-save-full" disabled={submitting}>
                {submitting ? 'Committing Changes...' : 'Save Product Record'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;