import React, { useState, useEffect } from 'react';

const DiscussionForum = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState('discussions');
  const [discussions, setDiscussions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedDiscussion, setSelectedDiscussion] = useState(null);
  const [showNewDiscussion, setShowNewDiscussion] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  
  const [newDiscussion, setNewDiscussion] = useState({
    title: '',
    category: 'General',
    description: '',
    tags: []
  });

  const categories = [
    'General', 'Business Tips', 'Market Trends', 'Suppliers', 
    'Customer Service', 'Technology', 'Regulations', 'Partnership'
  ];

  const sampleDiscussions = [
    {
      id: '1',
      title: 'Best practices for inventory management in retail',
      category: 'Business Tips',
      author: 'Rajesh Kumar',
      author_role: 'Owner',
      created_at: new Date().toISOString(),
      last_activity: new Date().toISOString(),
      replies_count: 12,
      views: 45,
      tags: ['inventory', 'retail', 'management'],
      description: 'Looking for advice on optimizing inventory turnover and reducing wastage in grocery retail business.',
      is_pinned: false,
      is_solved: false
    },
    {
      id: '2',
      title: 'GST compliance for small retailers - Need help',
      category: 'Regulations',
      author: 'Priya Singh',
      author_role: 'Owner',
      created_at: new Date(Date.now() - 24*60*60*1000).toISOString(),
      last_activity: new Date(Date.now() - 2*60*60*1000).toISOString(),
      replies_count: 8,
      views: 23,
      tags: ['gst', 'compliance', 'taxation'],
      description: 'Struggling with GST filing and compliance requirements. What are the best practices and tools?',
      is_pinned: true,
      is_solved: true
    },
    {
      id: '3',
      title: 'Reliable suppliers for electronic goods in Mumbai',
      category: 'Suppliers',
      author: 'Amit Sharma',
      author_role: 'Company',
      created_at: new Date(Date.now() - 3*24*60*60*1000).toISOString(),
      last_activity: new Date(Date.now() - 1*60*60*1000).toISOString(),
      replies_count: 15,
      views: 67,
      tags: ['suppliers', 'electronics', 'mumbai'],
      description: 'Looking for recommendations for wholesale electronics suppliers in Mumbai area with good credit terms.',
      is_pinned: false,
      is_solved: false
    },
    {
      id: '4',
      title: 'Digital payment integration - Which platform is best?',
      category: 'Technology',
      author: 'Sunita Patel',
      author_role: 'Owner',
      created_at: new Date(Date.now() - 5*24*60*60*1000).toISOString(),
      last_activity: new Date(Date.now() - 30*60*1000).toISOString(),
      replies_count: 20,
      views: 89,
      tags: ['payments', 'technology', 'pos'],
      description: 'Comparing different digital payment solutions for small retail shops. Need real user experiences.',
      is_pinned: false,
      is_solved: true
    }
  ];

  const sampleMessages = [
    {
      id: '1',
      discussion_id: '1',
      author: 'Mohan Das',
      author_role: 'Owner',
      message: 'Great topic! I\'ve been using ABC Inventory software for 2 years now. It has automated reorder points and helps track expiry dates.',
      created_at: new Date(Date.now() - 2*60*60*1000).toISOString(),
      likes: 5,
      is_solution: false
    },
    {
      id: '2',
      discussion_id: '1',
      author: 'Kavita Joshi',
      author_role: 'Company',
      message: 'For grocery retail, I recommend implementing FIFO (First In, First Out) strictly. Also, weekly stock audits help identify slow-moving items early.',
      created_at: new Date(Date.now() - 1*60*60*1000).toISOString(),
      likes: 8,
      is_solution: true
    },
    {
      id: '3',
      discussion_id: '1',
      author: 'Ravi Kumar',
      author_role: 'Owner',
      message: 'Don\'t forget about seasonal trends! I maintain separate inventory levels for festival seasons vs regular periods.',
      created_at: new Date(Date.now() - 30*60*1000).toISOString(),
      likes: 3,
      is_solution: false
    }
  ];

  useEffect(() => {
    // Initialize with sample data
    setDiscussions(sampleDiscussions);
    setMessages(sampleMessages);
  }, []);

  const handleCreateDiscussion = (e) => {
    e.preventDefault();
    
    const newDiscussionData = {
      id: Date.now().toString(),
      ...newDiscussion,
      author: `${currentUser.first_name} ${currentUser.last_name}`,
      author_role: currentUser.role,
      created_at: new Date().toISOString(),
      last_activity: new Date().toISOString(),
      replies_count: 0,
      views: 0,
      is_pinned: false,
      is_solved: false
    };
    
    setDiscussions([newDiscussionData, ...discussions]);
    setShowNewDiscussion(false);
    setNewDiscussion({
      title: '', category: 'General', description: '', tags: []
    });
    alert('Discussion created successfully!');
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedDiscussion) return;

    const messageData = {
      id: Date.now().toString(),
      discussion_id: selectedDiscussion.id,
      author: `${currentUser.first_name} ${currentUser.last_name}`,
      author_role: currentUser.role,
      message: newMessage,
      created_at: new Date().toISOString(),
      likes: 0,
      is_solution: false
    };

    setMessages([...messages, messageData]);
    setNewMessage('');
    
    // Update discussion reply count
    setDiscussions(discussions.map(d => 
      d.id === selectedDiscussion.id 
        ? { ...d, replies_count: d.replies_count + 1, last_activity: new Date().toISOString() }
        : d
    ));
  };

  const filteredMessages = messages.filter(msg => 
    selectedDiscussion ? msg.discussion_id === selectedDiscussion.id : false
  );

  const addTag = (tag) => {
    if (tag && !newDiscussion.tags.includes(tag.toLowerCase())) {
      setNewDiscussion({
        ...newDiscussion, 
        tags: [...newDiscussion.tags, tag.toLowerCase()]
      });
    }
  };

  const removeTag = (tagToRemove) => {
    setNewDiscussion({
      ...newDiscussion,
      tags: newDiscussion.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Business Discussion Forum</h1>
        <button
          onClick={() => setShowNewDiscussion(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
        >
          Start New Discussion
        </button>
      </div>

      {/* Forum Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">{discussions.length}</div>
          <div className="text-sm text-gray-600">Total Discussions</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {discussions.filter(d => d.is_solved).length}
          </div>
          <div className="text-sm text-gray-600">Solved</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-purple-600">
            {discussions.reduce((sum, d) => sum + d.replies_count, 0)}
          </div>
          <div className="text-sm text-gray-600">Total Replies</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-orange-600">
            {discussions.reduce((sum, d) => sum + d.views, 0)}
          </div>
          <div className="text-sm text-gray-600">Total Views</div>
        </div>
      </div>

      {/* Main Forum Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Discussions List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center space-x-4 mb-4">
            <select className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="latest">Latest Activity</option>
              <option value="most_replies">Most Replies</option>
              <option value="most_views">Most Views</option>
              <option value="unsolved">Unsolved</option>
            </select>
          </div>

          <div className="space-y-3">
            {discussions.map((discussion) => (
              <div 
                key={discussion.id} 
                className={`bg-white p-4 rounded-lg shadow border cursor-pointer hover:shadow-md transition-shadow ${
                  selectedDiscussion?.id === discussion.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
                onClick={() => setSelectedDiscussion(discussion)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {discussion.is_pinned && (
                        <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                          Pinned
                        </span>
                      )}
                      {discussion.is_solved && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                          Solved
                        </span>
                      )}
                      <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                        {discussion.category}
                      </span>
                    </div>
                    
                    <h3 className="font-medium text-gray-900 mb-1">{discussion.title}</h3>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{discussion.description}</p>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>By {discussion.author} ({discussion.author_role})</span>
                      <span>{formatTimeAgo(discussion.created_at)}</span>
                      <span>{discussion.replies_count} replies</span>
                      <span>{discussion.views} views</span>
                    </div>

                    {discussion.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {discussion.tags.map(tag => (
                          <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="text-right text-sm text-gray-500">
                    <div>Last activity</div>
                    <div>{formatTimeAgo(discussion.last_activity)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Discussion Messages */}
        <div className="bg-white rounded-lg shadow">
          {selectedDiscussion ? (
            <div className="h-96 flex flex-col">
              {/* Discussion Header */}
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-medium text-gray-900 mb-1">{selectedDiscussion.title}</h3>
                <p className="text-sm text-gray-600">{selectedDiscussion.description}</p>
                <div className="flex items-center space-x-2 mt-2">
                  <span className="text-xs text-gray-500">
                    Started by {selectedDiscussion.author} • {formatTimeAgo(selectedDiscussion.created_at)}
                  </span>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4">
                {filteredMessages.map((message) => (
                  <div key={message.id} className={`p-3 rounded-lg ${
                    message.is_solution ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-sm text-gray-900">{message.author}</span>
                        <span className="text-xs text-gray-500">({message.author_role})</span>
                        {message.is_solution && (
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                            Solution
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-gray-500">{formatTimeAgo(message.created_at)}</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{message.message}</p>
                    <div className="flex items-center space-x-2">
                      <button className="text-xs text-blue-600 hover:text-blue-800">
                        👍 {message.likes}
                      </button>
                      {!message.is_solution && currentUser.role === 'Admin' && (
                        <button className="text-xs text-green-600 hover:text-green-800">
                          Mark as Solution
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Form */}
              <div className="p-4 border-t border-gray-200">
                <form onSubmit={handleSendMessage} className="space-y-3">
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Write your reply..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    rows={3}
                    required
                  />
                  <button
                    type="submit"
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md text-sm font-medium"
                  >
                    Reply
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <div className="text-4xl mb-4">💬</div>
              <h3 className="text-lg font-medium mb-2">Select a Discussion</h3>
              <p className="text-sm">Click on any discussion from the left to view and participate in the conversation.</p>
            </div>
          )}
        </div>
      </div>

      {/* Create Discussion Modal */}
      {showNewDiscussion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-96 overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">Start New Discussion</h3>
            <form onSubmit={handleCreateDiscussion} className="space-y-4">
              <input
                type="text"
                placeholder="Discussion Title"
                value={newDiscussion.title}
                onChange={(e) => setNewDiscussion({...newDiscussion, title: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />

              <select
                value={newDiscussion.category}
                onChange={(e) => setNewDiscussion({...newDiscussion, category: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              <textarea
                placeholder="Describe your question or topic in detail..."
                value={newDiscussion.description}
                onChange={(e) => setNewDiscussion({...newDiscussion, description: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags (optional):</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newDiscussion.tags.map(tag => (
                    <span key={tag} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm flex items-center">
                      #{tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Add tags (press Enter to add)"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag(e.target.value);
                      e.target.value = '';
                    }
                  }}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-medium"
                >
                  Start Discussion
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewDiscussion(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 rounded-md font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscussionForum;