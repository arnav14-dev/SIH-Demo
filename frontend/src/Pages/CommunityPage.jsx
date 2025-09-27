import React, { useEffect, useState, useRef } from "react";
import { useChatStore } from "../stores/useChatStore.js";
import "../Styles/CommunityPage.css";
import { Navbar } from "../components/navbar.jsx";
import { io } from "socket.io-client";
import { useAuthStore } from "../stores/useAuthStore.js";
import { Footer } from "../components/footer.jsx";

const socket = io("http://localhost:3000", {
  withCredentials: true,
  autoConnect: false, // Disable autoConnect for manual control
  reconnection: true, // Enable automatic reconnection
  reconnectionAttempts: 3, // Retry up to 3 times
  reconnectionDelay: 1000, // Delay between retries (1 second)
});

export const CommunityPage = () => {
  const { authUser } = useAuthStore();
  const { messages, sendMessage, getMessages, addMessage, isSendingMsg } =
    useChatStore();
  const [message, setMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('discussions');
  const [showPostModal, setShowPostModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: 'general' });
  const messageBoxRef = useRef(null);

  // Sample community data
  const [communityPosts] = useState([
    {
      id: 1,
      author: {
        name: "Rajesh Kumar",
        avatar: "👨‍🌾",
        location: "Punjab, India",
        verified: true
      },
      title: "Best time to plant wheat this season?",
      content: "Looking for advice on wheat planting timing. Weather seems unpredictable this year.",
      category: "crops",
      likes: 12,
      comments: 8,
      time: "2 hours ago",
      trending: true,
      nearby: true
    },
    {
      id: 2,
      author: {
        name: "Priya Sharma",
        avatar: "👩‍🌾",
        location: "Maharashtra, India",
        verified: true
      },
      title: "Organic pest control for tomatoes",
      content: "Sharing my successful organic pest control methods that increased yield by 40%!",
      category: "organic",
      likes: 25,
      comments: 15,
      time: "4 hours ago",
      trending: true,
      nearby: false
    },
    {
      id: 3,
      author: {
        name: "Amit Patel",
        avatar: "👨‍🌾",
        location: "Gujarat, India",
        verified: false
      },
      title: "Weather forecast for this week",
      content: "Heavy rains expected. Farmers in my area are preparing for waterlogging prevention.",
      category: "weather",
      likes: 8,
      comments: 5,
      time: "6 hours ago",
      trending: false,
      nearby: true
    }
  ]);

  const [trendingTopics] = useState([
    { name: "Wheat Planting", posts: 45, icon: "🌾" },
    { name: "Organic Farming", posts: 32, icon: "🌱" },
    { name: "Weather Updates", posts: 28, icon: "🌤️" },
    { name: "Pest Control", posts: 24, icon: "🐛" }
  ]);

  const [nearbyFarmers] = useState([
    { name: "Sunil Kumar", distance: "2 km", crop: "Rice", avatar: "👨‍🌾", online: true },
    { name: "Meera Singh", distance: "5 km", crop: "Cotton", avatar: "👩‍🌾", online: true },
    { name: "Vikram Joshi", distance: "8 km", crop: "Wheat", avatar: "👨‍🌾", online: false }
  ]);

  // Get the current user ID from localStorage or your auth context
  const loggedInUserId = authUser?._id || "defaultUserId";

  // Initial load of messages and socket setup
  useEffect(() => {
    const initializeChat = async () => {
      try {
        setIsLoading(true);
        
        // Load existing messages
        await getMessages();

        // Socket event handlers
        const token = localStorage.getItem("token");
        if (token) {
          socket.auth = { token };
        }
        socket.connect();

        socket.on("connect", () => {
          console.log("Socket connected");
          setIsConnected(true);
        });

        socket.on("disconnect", () => {
          console.log("Socket disconnected");
          setIsConnected(false);
        });

        // Handle incoming messages - make sure this event name matches what your server emits
        socket.on("receiveMessage", (newMsg) => {
          addMessage(newMsg);
        });

        socket.on("connect_error", (error) => {
          console.error("Socket connection error:", error);
          setIsConnected(false);
        });

      } catch (error) {
        console.error("Error initializing chat:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeChat();

    // Cleanup on unmount
    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("receiveMessage");
      socket.off("connect_error");
    };
  }, [getMessages, addMessage, sendMessage]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (messageBoxRef.current) {
      messageBoxRef.current.scrollTop = messageBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // Send message handler
  const handleSendMessage = async () => {
    if (message.trim() && isConnected) {
      try {
        // Prepare message data
        const msgData = {
          msg: message,
          userId: loggedInUserId,
          timestamp: new Date().toISOString(),
        };

        // Send to backend through the store
        // The backend will save to DB and broadcast to all clients including sender
        await sendMessage(msgData);
        socket.emit("sendMessage",msgData);
        getMessages();
        // Clear input
        setMessage("");
      } catch (error) {
        console.error("Error in handleSendMessage:", error);
      }
    }
  };

  // Handle enter key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); // Prevent default to avoid new line
      handleSendMessage();
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Handle post creation
  const handleCreatePost = () => {
    if (newPost.title && newPost.content) {
      // Here you would typically send the post to your backend
      console.log('Creating new post:', newPost);
      setShowPostModal(false);
      setNewPost({ title: '', content: '', category: 'general' });
    }
  };

  // Handle like post
  const handleLikePost = (postId) => {
    console.log('Liking post:', postId);
    // Here you would typically update the like count in your backend
  };

  // Handle follow farmer
  const handleFollowFarmer = (farmerName) => {
    console.log('Following farmer:', farmerName);
    // Here you would typically update the follow status in your backend
  };

  // Show loading state
  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="community-page">
            <header className="community-header">
              <div className="header-content">
                <div className="header-icon">🌾</div>
                <h1>Farmer's Community</h1>
                <p>Connect with fellow farmers and share your experiences</p>
              </div>
            </header>
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading community chat...</p>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="community-page">
          {/* Hero Header */}
          <header className="community-hero">
            <div className="hero-content">
              <div className="hero-icon">🌾</div>
              <h1>Farmer's Community</h1>
              <p>Connect, share, and grow with fellow farmers in your area</p>
              <div className="hero-stats">
                <div className="stat">
                  <span className="stat-number">1,247</span>
                  <span className="stat-label">Active Farmers</span>
                </div>
                <div className="stat">
                  <span className="stat-number">89</span>
                  <span className="stat-label">Online Now</span>
                </div>
                <div className="stat">
                  <span className="stat-number">156</span>
                  <span className="stat-label">Posts Today</span>
                </div>
              </div>
            </div>
          </header>

          {/* Navigation Tabs */}
          <nav className="community-nav">
            <button 
              className={`nav-btn ${activeSection === 'discussions' ? 'active' : ''}`}
              onClick={() => setActiveSection('discussions')}
            >
              💬 Discussions
            </button>
            <button 
              className={`nav-btn ${activeSection === 'questions' ? 'active' : ''}`}
              onClick={() => setActiveSection('questions')}
            >
              ❓ Questions
            </button>
            <button 
              className={`nav-btn ${activeSection === 'chat' ? 'active' : ''}`}
              onClick={() => setActiveSection('chat')}
            >
              💭 Live Chat
            </button>
          </nav>

          <div className="community-content">
            {/* Main Content Area */}
            <main className="main-content">
              {activeSection === 'discussions' && (
                <section className="discussions-section">
                  <div className="section-header">
                    <h2>Community Discussions</h2>
                    <button 
                      className="post-btn"
                      onClick={() => setShowPostModal(true)}
                    >
                      <span className="btn-icon">✍️</span>
                      Create Post
                    </button>
                  </div>

                  <div className="posts-grid">
                    {communityPosts.map((post) => (
                      <article key={post.id} className={`post-card ${post.trending ? 'trending' : ''} ${post.nearby ? 'nearby' : ''}`}>
                        {post.trending && <div className="trending-badge">🔥 Trending</div>}
                        {post.nearby && <div className="nearby-badge">📍 Nearby</div>}
                        
                        <div className="post-header">
                          <div className="author-info">
                            <div className="author-avatar">{post.author.avatar}</div>
                            <div className="author-details">
                              <h4 className="author-name">
                                {post.author.name}
                                {post.author.verified && <span className="verified-badge">✓</span>}
                              </h4>
                              <p className="author-location">{post.author.location}</p>
                            </div>
                          </div>
                          <div className="post-meta">
                            <span className="post-time">{post.time}</span>
                            <span className={`post-category ${post.category}`}>{post.category}</span>
                          </div>
                        </div>

                        <div className="post-content">
                          <h3 className="post-title">{post.title}</h3>
                          <p className="post-text">{post.content}</p>
                        </div>

                        <div className="post-actions">
                          <button 
                            className="action-btn like-btn"
                            onClick={() => handleLikePost(post.id)}
                          >
                            <span className="action-icon">👍</span>
                            <span className="action-count">{post.likes}</span>
                          </button>
                          <button className="action-btn comment-btn">
                            <span className="action-icon">💬</span>
                            <span className="action-count">{post.comments}</span>
                          </button>
                          <button className="action-btn share-btn">
                            <span className="action-icon">📤</span>
                            <span>Share</span>
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {activeSection === 'questions' && (
                <section className="questions-section">
                  <div className="section-header">
                    <h2>Ask & Answer</h2>
                    <button 
                      className="post-btn"
                      onClick={() => setShowPostModal(true)}
                    >
                      <span className="btn-icon">❓</span>
                      Ask Question
                    </button>
                  </div>
                  <div className="questions-grid">
                    {/* Questions content would go here */}
                    <div className="empty-state">
                      <div className="empty-icon">❓</div>
                      <h3>No questions yet</h3>
                      <p>Be the first to ask a question to the community!</p>
                    </div>
                  </div>
                </section>
              )}

              {activeSection === 'chat' && (
                <section className="chat-section">
                  <div className="chat-container">
                    <div className="chat-header">
                      <h3>Live Community Chat</h3>
                      <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
                        <span className="status-icon">{isConnected ? '🟢' : '🔴'}</span>
                        <span className="status-text">{isConnected ? 'Connected' : 'Disconnected'}</span>
                      </div>
                    </div>

                    <div className="message-box" ref={messageBoxRef}>
                      {messages && messages.length > 0 ? (
                        messages.map((msg, index) => {
                          const isCurrentUser = msg.user?._id === loggedInUserId || msg.user === loggedInUserId;
                          return (
                            <article
                              key={msg._id || index}
                              className={`message-wrapper ${isCurrentUser ? "sent-wrapper" : "received-wrapper"}`}
                            >
                              <div className={`message ${isCurrentUser ? "sent" : "received"}`}>
                                {!isCurrentUser && msg.user?.username && (
                                  <div className="message-username">
                                    <span className="user-icon">👨‍🌾</span>
                                    {msg.user.username}
                                  </div>
                                )}
                                <div className="message-text">{msg.text}</div>
                                <div className="message-time">
                                  {formatTime(msg.createdAt || msg.timestamp)}
                                </div>
                              </div>
                            </article>
                          );
                        })
                      ) : (
                        <div className="no-messages">
                          <div className="no-messages-icon">🌱</div>
                          <h3>Welcome to the Community!</h3>
                          <p>Start the conversation with your farming community!</p>
                        </div>
                      )}
                    </div>

                    <div className="input-container">
                      <div className="input-wrapper">
                        <textarea
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Share your farming experience..."
                          className="message-input"
                          rows={1}
                          disabled={isSendingMsg || !isConnected}
                        />
                        <button
                          onClick={handleSendMessage}
                          className="send-button"
                          disabled={!message.trim() || !isConnected || isSendingMsg}
                        >
                          <span className="button-icon">📤</span>
                          <span className="button-text">
                            {isSendingMsg ? "Sending..." : "Send"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </main>

            {/* Sidebar */}
            <aside className="community-sidebar">
              {/* Trending Topics */}
              <div className="sidebar-widget">
                <h3 className="widget-title">🔥 Trending Topics</h3>
                <div className="trending-list">
                  {trendingTopics.map((topic, index) => (
                    <div key={index} className="trending-item">
                      <span className="topic-icon">{topic.icon}</span>
                      <div className="topic-info">
                        <span className="topic-name">{topic.name}</span>
                        <span className="topic-posts">{topic.posts} posts</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nearby Farmers */}
              <div className="sidebar-widget">
                <h3 className="widget-title">📍 Nearby Farmers</h3>
                <div className="farmers-list">
                  {nearbyFarmers.map((farmer, index) => (
                    <div key={index} className="farmer-card">
                      <div className="farmer-avatar">
                        {farmer.avatar}
                        {farmer.online && <div className="online-indicator"></div>}
                      </div>
                      <div className="farmer-info">
                        <h4 className="farmer-name">{farmer.name}</h4>
                        <p className="farmer-distance">{farmer.distance} away</p>
                        <p className="farmer-crop">{farmer.crop} farmer</p>
                      </div>
                      <button 
                        className="follow-btn"
                        onClick={() => handleFollowFarmer(farmer.name)}
                      >
                        Follow
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </aside>
          </div>

          {/* Post Modal */}
          {showPostModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div className="modal-header">
                  <h3>Create New Post</h3>
                  <button 
                    className="close-btn"
                    onClick={() => setShowPostModal(false)}
                  >
                    ✕
                  </button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Title</label>
                    <input
                      type="text"
                      value={newPost.title}
                      onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                      placeholder="What's your question or topic?"
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      value={newPost.category}
                      onChange={(e) => setNewPost({...newPost, category: e.target.value})}
                      className="form-select"
                    >
                      <option value="general">General</option>
                      <option value="crops">Crops</option>
                      <option value="weather">Weather</option>
                      <option value="organic">Organic Farming</option>
                      <option value="pest">Pest Control</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Content</label>
                    <textarea
                      value={newPost.content}
                      onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                      placeholder="Share your experience, ask a question, or provide advice..."
                      className="form-textarea"
                      rows={4}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button 
                    className="cancel-btn"
                    onClick={() => setShowPostModal(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="submit-btn"
                    onClick={handleCreatePost}
                    disabled={!newPost.title || !newPost.content}
                  >
                    Post to Community
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};
