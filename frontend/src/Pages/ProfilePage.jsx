import React, { useState, useEffect } from "react";
import "../Styles/profile.css";
import { Navbar } from "../components/navbar";
import { Footer } from "../components/footer";
import { Link } from "react-router-dom";
import { useAuthStore } from "../stores/useAuthStore.js";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faUser, 
  faEnvelope, 
  faPhone, 
  faMapMarkerAlt, 
  faEdit, 
  faSave, 
  faTimes,
  faChartLine,
  faShoppingCart,
  faLeaf,
  faCog,
  faHistory,
  faHeart
} from '@fortawesome/free-solid-svg-icons';
import toast, { Toaster } from "react-hot-toast";

const ProfilePage = () => {
  // Access authentication store (authUser and checkAuth function)
  const { authUser, checkAuth,updateUser } = useAuthStore();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    name: authUser?.name || "",
    phone: authUser?.phone || "",
    email: authUser?.email || "",
    state: authUser?.state || "",
    district: authUser?.district || "",
  });

  // Mock data for user stats
  const userStats = {
    totalOrders: 24,
    totalSpent: 15600,
    favoriteCrops: ['Tomatoes', 'Rice', 'Wheat'],
    recentActivity: [
      { action: 'Purchased Organic Seeds', date: '2024-01-15', amount: 2500 },
      { action: 'Applied for PM-KISAN', date: '2024-01-10', amount: 0 },
      { action: 'Sold Wheat Crop', date: '2024-01-05', amount: 45000 },
    ]
  };

  // Fetch user data when the component mounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        await checkAuth(); // Ensure user authentication check
        setIsLoading(false);
      } catch (err) {
        setError("Failed to load user data.");
        setIsLoading(false);
      }
    };

    fetchData();
  }, [checkAuth]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle update click event (for navigation or modal trigger)
  const handleUpdateClick = async () => {
    const res = await updateUser(formData);
    if (res) {
      toast.success("User Updated");
      setIsEditing(false);
    } else {
      toast.error("Update Failed");
    }
  };

  // Handle edit toggle
  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setFormData({
      name: authUser?.name || "",
      phone: authUser?.phone || "",
      email: authUser?.email || "",
      state: authUser?.state || "",
      district: authUser?.district || "",
    });
    setIsEditing(false);
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="profile-container loading">
        Loading profile information...
      </div>
    );
  }

  // Error state
  if (error) {
    return <div className="profile-container error">{error}</div>;
  }

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="profile-container">
          <div className="profile-header">
            <h1>User Profile</h1>
            <div className="profile-tabs">
              <button 
                className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                <FontAwesomeIcon icon={faUser} />
                Profile
              </button>
              <button 
                className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                <FontAwesomeIcon icon={faChartLine} />
                Dashboard
              </button>
              <button 
                className={`tab-btn ${activeTab === 'activity' ? 'active' : ''}`}
                onClick={() => setActiveTab('activity')}
              >
                <FontAwesomeIcon icon={faHistory} />
                Activity
              </button>
            </div>
          </div>

          {activeTab === 'profile' && (
            <div className="profile-card">
              <div className="profile-avatar">
                <FontAwesomeIcon icon={faUser} />
              </div>
              
              <div className="profile-fields">
                <div className="profile-field">
                  <label className="field-label">
                    <FontAwesomeIcon icon={faUser} />
                    Name
                  </label>
                  {isEditing ? (
                    <input
                      className="field-input"
                      type="text"
                      name="name"
                      value={formData.name}
                      placeholder="Enter your name"
                      onChange={handleChange}
                    />
                  ) : (
                    <span className="field-value">{formData.name || 'Not provided'}</span>
                  )}
                </div>

                <div className="profile-field">
                  <label className="field-label">
                    <FontAwesomeIcon icon={faEnvelope} />
                    Email
                  </label>
                  {isEditing ? (
                    <input
                      className="field-input"
                      type="email"
                      name="email"
                      value={formData.email}
                      placeholder="Enter your email"
                      onChange={handleChange}
                    />
                  ) : (
                    <span className="field-value">{formData.email || 'Not provided'}</span>
                  )}
                </div>

                <div className="profile-field">
                  <label className="field-label">
                    <FontAwesomeIcon icon={faPhone} />
                    Phone
                  </label>
                  {isEditing ? (
                    <input
                      className="field-input"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      placeholder="Enter your phone"
                      onChange={handleChange}
                    />
                  ) : (
                    <span className="field-value">{formData.phone || 'Not provided'}</span>
                  )}
                </div>

                <div className="profile-field">
                  <label className="field-label">
                    <FontAwesomeIcon icon={faMapMarkerAlt} />
                    Location
                  </label>
                  {isEditing ? (
                    <div className="location-inputs">
                      <input
                        className="field-input"
                        type="text"
                        name="state"
                        value={formData.state}
                        placeholder="State"
                        onChange={handleChange}
                      />
                      <input
                        className="field-input"
                        type="text"
                        name="district"
                        value={formData.district}
                        placeholder="District"
                        onChange={handleChange}
                      />
                    </div>
                  ) : (
                    <span className="field-value">
                      {formData.state && formData.district 
                        ? `${formData.district}, ${formData.state}` 
                        : 'Not provided'
                      }
                    </span>
                  )}
                </div>
              </div>

              <div className="profile-actions">
                {isEditing ? (
                  <>
                    <button className="action-btn save" onClick={handleUpdateClick}>
                      <FontAwesomeIcon icon={faSave} />
                      Save Changes
                    </button>
                    <button className="action-btn cancel" onClick={handleCancelEdit}>
                      <FontAwesomeIcon icon={faTimes} />
                      Cancel
                    </button>
                  </>
                ) : (
                  <button className="action-btn edit" onClick={handleEditToggle}>
                    <FontAwesomeIcon icon={faEdit} />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <div className="dashboard-grid">
              <div className="dashboard-card">
                <h3>Order Statistics</h3>
                <div className="stat-item">
                  <FontAwesomeIcon icon={faShoppingCart} />
                  <div>
                    <span className="stat-value">{userStats.totalOrders}</span>
                    <span className="stat-label">Total Orders</span>
                  </div>
                </div>
                <div className="stat-item">
                  <FontAwesomeIcon icon={faRupeeSign} />
                  <div>
                    <span className="stat-value">₹{userStats.totalSpent.toLocaleString()}</span>
                    <span className="stat-label">Total Spent</span>
                  </div>
                </div>
              </div>

              <div className="dashboard-card">
                <h3>Favorite Crops</h3>
                <div className="crops-list">
                  {userStats.favoriteCrops.map((crop, index) => (
                    <div key={index} className="crop-item">
                      <FontAwesomeIcon icon={faLeaf} />
                      <span>{crop}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="dashboard-card">
                <h3>Quick Actions</h3>
                <div className="quick-actions">
                  <Link to="/marketplace" className="quick-action-btn">
                    <FontAwesomeIcon icon={faShoppingCart} />
                    Browse Marketplace
                  </Link>
                  <Link to="/disease-detection" className="quick-action-btn">
                    <FontAwesomeIcon icon={faLeaf} />
                    Disease Detection
                  </Link>
                  <Link to="/yield-prediction" className="quick-action-btn">
                    <FontAwesomeIcon icon={faChartLine} />
                    Yield Prediction
                  </Link>
                  <Link to="/schemes" className="quick-action-btn">
                    <FontAwesomeIcon icon={faHeart} />
                    Government Schemes
                  </Link>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="activity-card">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                {userStats.recentActivity.map((activity, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-icon">
                      <FontAwesomeIcon icon={faHistory} />
                    </div>
                    <div className="activity-content">
                      <span className="activity-action">{activity.action}</span>
                      <span className="activity-date">{activity.date}</span>
                    </div>
                    {activity.amount > 0 && (
                      <span className="activity-amount">₹{activity.amount.toLocaleString()}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <Toaster position="top-center"/>
      <Footer />
    </>
  );
};
export default ProfilePage;