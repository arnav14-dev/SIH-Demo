import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, 
  faFilter, 
  faDownload, 
  faExternalLinkAlt,
  faRupeeSign,
  faCalendarAlt,
  faMapMarkerAlt,
  faCheckCircle,
  faClock,
  faTimesCircle
} from '@fortawesome/free-solid-svg-icons';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import '../Styles/GovernmentSchemesPage.css';

const GovernmentSchemesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedState, setSelectedState] = useState('all');
  const [downloading, setDownloading] = useState(false);

  const handleDownloadApplication = async () => {
    try {
      setDownloading(true);
      const response = await fetch('/scheme_overview.txt');
      if (!response.ok) {
        throw new Error('Failed to fetch scheme overview');
      }
      const text = await response.text();

      const doc = new jsPDF();
      const margin = 20;
      const pageWidth = doc.internal.pageSize.getWidth();
      const usableWidth = pageWidth - margin * 2;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);
      const lines = doc.splitTextToSize(text, usableWidth);
      doc.text(lines, margin, margin);

      doc.save('scheme_overview.pdf');
    } catch (error) {
      console.error('Download failed:', error);
      alert('Unable to download the application PDF. Please try again later.');
    } finally {
      setDownloading(false);
    }
  };

  const schemes = [
    {
      id: 1,
      title: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
      description: 'Direct income support of ₹6,000 per year to small and marginal farmer families',
      category: 'Income Support',
      state: 'All India',
      amount: '₹6,000 per year',
      deadline: 'Ongoing',
      status: 'Active',
      eligibility: 'Small and marginal farmers with landholding up to 2 hectares',
      benefits: ['Direct cash transfer', 'No middlemen', 'Quarterly installments'],
      documents: ['Aadhaar Card', 'Land Records', 'Bank Account Details'],
      link: 'https://pmkisan.gov.in'
    },
    {
      id: 2,
      title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
      description: 'Crop insurance scheme to provide financial support to farmers in case of crop failure',
      category: 'Insurance',
      state: 'All India',
      amount: 'Up to ₹2 lakh per hectare',
      deadline: 'March 31, 2024',
      status: 'Active',
      eligibility: 'All farmers growing notified crops',
      benefits: ['Premium subsidy', 'Quick claim settlement', 'Weather-based insurance'],
      documents: ['Land Records', 'Crop Details', 'Bank Account'],
      link: 'https://pmfby.gov.in'
    },
    {
      id: 3,
      title: 'Soil Health Card Scheme',
      description: 'Issue soil health cards to farmers every 2 years to improve soil fertility',
      category: 'Soil Health',
      state: 'All India',
      amount: 'Free of cost',
      deadline: 'Ongoing',
      status: 'Active',
      eligibility: 'All farmers',
      benefits: ['Free soil testing', 'Nutrient recommendations', 'Crop-specific advice'],
      documents: ['Land Records', 'Aadhaar Card'],
      link: 'https://soilhealth.dac.gov.in'
    },
    {
      id: 4,
      title: 'Maharashtra Krishi Pump Yojana',
      description: 'Subsidy for solar pumps and irrigation equipment for farmers',
      category: 'Irrigation',
      state: 'Maharashtra',
      amount: 'Up to 90% subsidy',
      deadline: 'December 31, 2024',
      status: 'Active',
      eligibility: 'Farmers in Maharashtra with valid land records',
      benefits: ['High subsidy rate', 'Solar energy', 'Reduced electricity costs'],
      documents: ['Land Records', 'Aadhaar Card', 'Bank Account'],
      link: 'https://mahakrishi.maharashtra.gov.in'
    },
    {
      id: 5,
      title: 'Kisan Credit Card (KCC)',
      description: 'Credit facility for farmers to meet their agricultural and allied needs',
      category: 'Credit',
      state: 'All India',
      amount: 'Up to ₹3 lakh',
      deadline: 'Ongoing',
      status: 'Active',
      eligibility: 'All farmers including tenant farmers',
      benefits: ['Low interest rate', 'Flexible repayment', 'Insurance coverage'],
      documents: ['Land Records', 'Aadhaar Card', 'Income Certificate'],
      link: 'https://kcc.gov.in'
    },
    {
      id: 6,
      title: 'National Mission for Sustainable Agriculture',
      description: 'Promote sustainable agriculture practices and climate-resilient farming',
      category: 'Sustainability',
      state: 'All India',
      amount: 'Up to ₹50000 per hect.',
      deadline: 'March 31, 2025',
      status: 'Active',
      eligibility: 'Farmers adopting sustainable practices',
      benefits: ['Financial assistance', 'Training programs', 'Technology support'],
      documents: ['Land Records', 'Project Proposal', 'Bank Account'],
      link: 'https://nmsa.dac.gov.in'
    }
  ];

  const categories = ['all', 'Income Support', 'Insurance', 'Soil Health', 'Irrigation', 'Credit', 'Sustainability'];
  const states = ['all', 'All India', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 'Punjab', 'Haryana'];

  const filteredSchemes = schemes.filter(scheme => {
    const matchesSearch = scheme.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || scheme.category === selectedCategory;
    const matchesState = selectedState === 'all' || scheme.state === selectedState;
    
    return matchesSearch && matchesCategory && matchesState;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Active':
        return <FontAwesomeIcon icon={faCheckCircle} className="status-icon active" />;
      case 'Upcoming':
        return <FontAwesomeIcon icon={faClock} className="status-icon upcoming" />;
      case 'Closed':
        return <FontAwesomeIcon icon={faTimesCircle} className="status-icon closed" />;
      default:
        return <FontAwesomeIcon icon={faClock} className="status-icon upcoming" />;
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="government-schemes-page">
          <div className="page-header">
            <h1>Government Schemes for Farmers</h1>
            <p>Discover and apply for various government schemes and benefits</p>
          </div>

          {/* Search and Filter Section */}
          <div className="search-filter-section">
            <div className="search-bar">
              <FontAwesomeIcon icon={faSearch} className="search-icon" />
              <input
                type="text"
                placeholder="Search schemes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="filters">
              <div className="filter-group">
                <FontAwesomeIcon icon={faFilter} className="filter-icon" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="filter-select"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="filter-group">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="filter-icon" />
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="filter-select"
                >
                  {states.map(state => (
                    <option key={state} value={state}>
                      {state === 'all' ? 'All States' : state}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Schemes Grid */}
          <div className="schemes-grid">
            {filteredSchemes.map(scheme => (
              <div key={scheme.id} className="scheme-card">
                <div className="scheme-header">
                  <div className="scheme-title">
                    <h3>{scheme.title}</h3>
                    <div className="scheme-status">
                      {getStatusIcon(scheme.status)}
                      <span className={`status-text ${scheme.status.toLowerCase()}`}>
                        {scheme.status}
                      </span>
                    </div>
                  </div>
                  <div className="scheme-amount">
                    <FontAwesomeIcon icon={faRupeeSign} />
                    <span>{scheme.amount}</span>
                  </div>
                </div>

                <div className="scheme-content">
                  <p className="scheme-description">{scheme.description}</p>
                  
                  <div className="scheme-details">
                    <div className="detail-item">
                      <FontAwesomeIcon icon={faMapMarkerAlt} />
                      <span>{scheme.state}</span>
                    </div>
                    <div className="detail-item">
                      <FontAwesomeIcon icon={faCalendarAlt} />
                      <span>{scheme.deadline}</span>
                    </div>
                    <div className="detail-item">
                      <span className="category-tag">{scheme.category}</span>
                    </div>
                  </div>

                  <div className="scheme-info">
                    <div className="info-section">
                      <h4>Eligibility</h4>
                      <p>{scheme.eligibility}</p>
                    </div>
                    
                    <div className="info-section">
                      <h4>Benefits</h4>
                      <ul>
                        {scheme.benefits.map((benefit, index) => (
                          <li key={index}>{benefit}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div className="info-section">
                      <h4>Required Documents</h4>
                      <ul>
                        {scheme.documents.map((doc, index) => (
                          <li key={index}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="scheme-actions">
                    <button className="action-btn primary" onClick={handleDownloadApplication} disabled={downloading}>
                      <FontAwesomeIcon icon={faDownload} />
                      {downloading ? 'Downloading...' : 'Download Application'}
                    </button>
                    <a 
                      href={scheme.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="action-btn secondary"
                    >
                      <FontAwesomeIcon icon={faExternalLinkAlt} />
                      Apply Online
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredSchemes.length === 0 && (
            <div className="no-results">
              <FontAwesomeIcon icon={faSearch} />
              <h3>No schemes found</h3>
              <p>Try adjusting your search criteria or filters</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default GovernmentSchemesPage;
