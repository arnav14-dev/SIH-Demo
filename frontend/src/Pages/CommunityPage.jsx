import React, { useEffect, useState, useRef } from "react";
import { useChatStore } from "../stores/useChatStore.js";
import "../Styles/CommunityPage.css"; // Ensure this path is correct
import { Navbar } from "../components/navbar.jsx";
import { io } from "socket.io-client";
import { useAuthStore } from "../stores/useAuthStore.js";
import { Footer } from "../components/footer.jsx";

// Socket connection setup
const socket = io("http://localhost:3000", {
  withCredentials: true,
  autoConnect: false,
  reconnection: true,
  reconnectionAttempts: 3,
  reconnectionDelay: 1000,
});

export const CommunityPage = () => {
  const { authUser } = useAuthStore();
  const { messages, sendMessage, getMessages, addMessage, isSendingMsg } = useChatStore();
  
  // UI State
  const [message, setMessage] = useState("");
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('discussions');
  const [showPostModal, setShowPostModal] = useState(false);
  
  // Filtering and Sorting State
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  // New Post Modal State
  const [newPost, setNewPost] = useState({ 
    title: '', 
    content: '', 
    category: 'general',
    tags: []
  });

  const messageBoxRef = useRef(null);

  // --- MOCK DATA ---
  const [communityPosts, setCommunityPosts] = useState([
    {
      id: 1,
      title: "Best practices for organic tomato farming this season",
      content: "I've been experimenting with companion planting and natural pest control methods. The results have been amazing! Basil planted alongside tomatoes really helps with pest control and improves flavor.",
      author: { name: "Rajesh Kumar", avatar: "🧑‍🌾", location: "Punjab, India", verified: true, badge: "Expert Farmer" },
      time: "2 hours ago",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      category: "organic",
      likes: 24, comments: 8, shares: 5,
      tags: ["organic", "tomatoes", "pest-control"],
    },
    {
      id: 2,
      title: "Weather forecast shows heavy rains next week - crop protection tips needed",
      content: "Monsoon season is approaching and my wheat crop is at a critical stage. Looking for effective ways to protect against waterlogging and potential fungal diseases.",
      author: { name: "Priya Sharma", avatar: "👩‍🌾", location: "Haryana, India", verified: true, badge: "Weather Expert" },
      time: "4 hours ago",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      category: "weather",
      likes: 18, comments: 12, shares: 3,
      tags: ["weather", "monsoon", "wheat"],
    },
    {
      id: 3,
      title: "Successfully increased yield by 40% using precision farming techniques",
      content: "After implementing IoT sensors and data-driven irrigation, my cotton yield has improved significantly. Happy to share my experience and learnings with the community.",
      author: { name: "Arjun Singh", avatar: "👨‍🌾", location: "Gujarat, India", verified: true, badge: "Tech Pioneer" },
      time: "6 hours ago",
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      category: "technology",
      likes: 45, comments: 20, shares: 15,
      tags: ["iot", "cotton", "yield-improvement"],
    },
  ]);

  const [trendingTopics] = useState([
    { name: "Organic Farming", icon: "🌱", posts: 145 },
    { name: "Weather Updates", icon: "🌦️", posts: 89 },
    { name: "Market Prices", icon: "📈", posts: 67 },
    { name: "Government Schemes", icon: "🏛️", posts: 43 },
  ]);

  const [nearbyFarmers] = useState([
    { name: "Ram Krishna", avatar: "🧑‍🌾", distance: "2.3 km", crop: "Rice", online: true },
    { name: "Geeta Devi", avatar: "👩‍🌾", distance: "4.7 km", crop: "Wheat", online: false },
    { name: "Suresh Patel", avatar: "👨‍🌾", distance: "6.1 km", crop: "Cotton", online: true },
  ]);

  // Filter and Sort Posts
  const filteredPosts = communityPosts
    .filter(post => {
      const query = searchQuery.toLowerCase();
      return post.title.toLowerCase().includes(query) ||
             post.content.toLowerCase().includes(query) ||
             post.tags.some(tag => tag.toLowerCase().includes(query));
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "popular": return b.likes - a.likes;
        case "comments": return b.comments - a.comments;
        case "newest": 
        default: return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

  const loggedInUserId = authUser?._id;

  // Effect for Chat Initialization and Socket Management
  useEffect(() => {
    const initializeChat = async () => {
      try {
        setIsLoading(true);
        await getMessages();

        if (!socket.connected) {
            const token = localStorage.getItem("token");
            if (token) socket.auth = { token };
            socket.connect();
        }

        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);
        const onReceiveMessage = (newMsg) => addMessage(newMsg);
        const onConnectError = (err) => console.error("Socket connection error:", err);

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        socket.on("receiveMessage", onReceiveMessage);
        socket.on("connect_error", onConnectError);

        return () => {
          socket.off("connect", onConnect);
          socket.off("disconnect", onDisconnect);
          socket.off("receiveMessage", onReceiveMessage);
          socket.off("connect_error", onConnectError);
        };
      } catch (error) {
        console.error("Error initializing chat:", error);
      } finally {
        setIsLoading(false);
      }
    };
    initializeChat();
  }, [getMessages, addMessage]);

  // Auto-scroll chat to the bottom
  useEffect(() => {
    if (messageBoxRef.current) {
      messageBoxRef.current.scrollTop = messageBoxRef.current.scrollHeight;
    }
  }, [messages]);

  // Send Message Handler
  const handleSendMessage = async () => {
    if (message.trim() && isConnected) {
      try {
        const msgData = {
          msg: message,
          userId: loggedInUserId,
          timestamp: new Date().toISOString(),
        };
        await sendMessage(msgData);
        socket.emit("sendMessage", msgData);
        setMessage("");
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Create Post Handler
  const handleCreatePost = () => {
    if (newPost.title && newPost.content) {
      const newPostObject = {
        id: Date.now(),
        title: newPost.title,
        content: newPost.content,
        author: { 
            name: authUser?.username || "You", 
            avatar: "🧑‍🌾", 
            location: authUser?.location || "Your Location", 
            verified: true, 
            badge: "Community Member" 
        },
        time: "Just now",
        createdAt: new Date().toISOString(),
        category: newPost.category,
        likes: 0, comments: 0, shares: 0,
        tags: newPost.content.match(/#\w+/g)?.map(tag => tag.substring(1)) || [],
      };
      
      setCommunityPosts([newPostObject, ...communityPosts]);

      setShowPostModal(false);
      setNewPost({ title: '', content: '', category: 'general', tags: [] });
    }
  };

  return (
    <>
      <Navbar />
      <div className="community-page-container">
        <header className="community-hero-section">
          <div className="hero-content">
            <h1>Farmer's Community Hub</h1>
            <p>Connect, Share, and Grow with a network of passionate farmers.</p>
          </div>
        </header>

        <div className="community-body">
            <nav className="community-nav-slider">
                <div className="nav-tabs">
                    <button onClick={() => setActiveSection('discussions')} className={activeSection === 'discussions' ? 'active' : ''}>
                        💬 Discussions
                    </button>
                    <button onClick={() => setActiveSection('questions')} className={activeSection === 'questions' ? 'active' : ''}>
                        ❓ Q&A
                    </button>
                    <button onClick={() => setActiveSection('chat')} className={activeSection === 'chat' ? 'active' : ''}>
                        🎙️ Live Chat
                    </button>
                </div>
            </nav>

            <div className="community-main-content">
                <main className="content-feed">
                {activeSection === 'discussions' && (
                  <section className="discussions-section">
                    <div className="feed-header">
                        <div className="search-filter-bar">
                            <div className="search-container">
                                <span className="search-icon">🔍</span>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search posts..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                             <select
                                className="filter-dropdown"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="newest">📅 Newest</option>
                                <option value="popular">❤️ Popular</option>
                                <option value="comments">💬 Most Discussed</option>
                            </select>
                        </div>
                        <button className="create-post-btn" onClick={() => setShowPostModal(true)}>
                            ✍️ Create Post
                        </button>
                    </div>

                    <div className="posts-grid">
                      {filteredPosts.length > 0 ? (
                        filteredPosts.map((post) => (
                          <article key={post.id} className="post-card">
                            <div className="post-header">
                              <div className="author-info">
                                <div className="author-avatar">{post.author.avatar}</div>
                                <div>
                                  <span className="author-name">{post.author.name} {post.author.verified && <span title="Verified Farmer">✓</span>}</span>
                                  <span className="post-meta">{post.author.location} · {post.time}</span>
                                </div>
                              </div>
                              {post.author.badge && <span className="author-badge">{post.author.badge}</span>}
                            </div>
                            <div className="post-content">
                              <h3 className="post-title">{post.title}</h3>
                              <p className="post-text">{post.content}</p>
                              <div className="post-tags">
                                {post.tags.map((tag, i) => <span key={i} className="post-tag">#{tag}</span>)}
                              </div>
                            </div>
                            <div className="post-footer">
                                <div className="post-actions">
                                    <button className="action-btn">👍 <span className="action-count">{post.likes}</span></button>
                                    <button className="action-btn">💬 <span className="action-count">{post.comments}</span></button>
                                    <button className="action-btn">📤 <span className="action-count">{post.shares}</span></button>
                                </div>
                            </div>
                          </article>
                        ))
                      ) : (
                        <div className="empty-state">
                          <h3>No Posts Found</h3>
                          <p>Try adjusting your search or filters.</p>
                        </div>
                      )}
                    </div>
                  </section>
                )}
                
                {activeSection === 'questions' && (
                    <div className="empty-state">
                        <h3>Q&A Coming Soon!</h3>
                        <p>A dedicated space to ask questions and get expert answers is on the way.</p>
                    </div>
                )}
                
                {activeSection === 'chat' && (
                    <section className="chat-section">
                        <div className="chat-header">
                            <h3>Live Community Chat</h3>
                            <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
                                {isConnected ? 'Connected' : 'Disconnected'}
                            </div>
                        </div>
                        <div className="message-box" ref={messageBoxRef}>
                            {isLoading ? (
                                <p>Loading messages...</p>
                            ) : messages && messages.length > 0 ? (
                                messages.map((msg, index) => {
                                const isCurrentUser = msg.user?._id === loggedInUserId || msg.user === loggedInUserId;
                                return (
                                    <div key={msg._id || index} className={`message-wrapper ${isCurrentUser ? "sent" : "received"}`}>
                                    <div className="message-content">
                                        {!isCurrentUser && <div className="message-username">{msg.user?.username || 'Farmer'}</div>}
                                        <div className="message-text">{msg.text}</div>
                                        <div className="message-time">{formatTime(msg.createdAt || msg.timestamp)}</div>
                                    </div>
                                    </div>
                                );
                                })
                            ) : (
                                <div className="empty-state">
                                <h3>Welcome to the Chat!</h3>
                                <p>Start a conversation with fellow farmers.</p>
                                </div>
                            )}
                        </div>
                        <div className="chat-input-area">
                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Type your message here..."
                                className="message-input"
                                rows={1}
                                disabled={!isConnected}
                            />
                            <button onClick={handleSendMessage} className="send-button" disabled={!message.trim() || !isConnected || isSendingMsg}>
                                {isSendingMsg ? "..." : "Send"}
                            </button>
                        </div>
                    </section>
                )}
                </main>

                <aside className="community-sidebar">
                    <div className="sidebar-widget">
                        <h3 className="widget-title">🔥 Trending Topics</h3>
                        <ul className="trending-list">
                        {trendingTopics.map((topic, index) => (
                            <li key={index} className="trending-item">
                                <span className="topic-icon">{topic.icon}</span>
                                <div className="topic-info">
                                    <span className="topic-name">{topic.name}</span>
                                    <span className="topic-posts">{topic.posts} posts</span>
                                </div>
                            </li>
                        ))}
                        </ul>
                    </div>
                    <div className="sidebar-widget">
                        <h3 className="widget-title">📍 Nearby Farmers</h3>
                        <ul className="farmers-list">
                        {nearbyFarmers.map((farmer, index) => (
                            <li key={index} className="farmer-card">
                                <div className="farmer-avatar">
                                    {farmer.avatar}
                                    {farmer.online && <div className="online-indicator"></div>}
                                </div>
                                <div className="farmer-info">
                                    <h4 className="farmer-name">{farmer.name}</h4>
                                    <p className="farmer-details">{farmer.distance} away · {farmer.crop}</p>
                                </div>
                                <button className="follow-btn">Follow</button>
                            </li>
                        ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </div>

        {showPostModal && (
          <div className="modal-overlay" onClick={() => setShowPostModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Create a New Post</h3>
                <button className="close-btn" onClick={() => setShowPostModal(false)}>✕</button>
              </div>
              <div className="modal-body">
                <input
                  type="text"
                  placeholder="Post Title"
                  className="modal-input"
                  value={newPost.title}
                  onChange={(e) => setNewPost({...newPost, title: e.target.value})}
                />
                <textarea
                  placeholder="What's on your mind? Share your knowledge or ask a question..."
                  className="modal-textarea"
                  rows={6}
                  value={newPost.content}
                  onChange={(e) => setNewPost({...newPost, content: e.target.value})}
                />
                <select 
                    className="modal-input"
                    value={newPost.category}
                    onChange={(e) => setNewPost({...newPost, category: e.target.value})}
                >
                    <option value="general">General</option>
                    <option value="organic">Organic</option>
                    <option value="weather">Weather</option>
                    <option value="market">Market</option>
                </select>
              </div>
              <div className="modal-footer">
                <button className="modal-btn cancel" onClick={() => setShowPostModal(false)}>Cancel</button>
                <button className="modal-btn submit" onClick={handleCreatePost} disabled={!newPost.title || !newPost.content}>Post</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};