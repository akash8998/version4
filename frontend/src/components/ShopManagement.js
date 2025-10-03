import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ShopManagement = () => {
  const [activeTab, setActiveTab] = useState('directory');
  const [shops, setShops] = useState([]);
  const [shopsWithFeedback, setShopsWithFeedback] = useState([]);
  const [allFeedback, setAllFeedback] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddShop, setShowAddShop] = useState(false);
  const [showAddFeedback, setShowAddFeedback] = useState(false);
  const [selectedShop, setSelectedShop] = useState(null);
  const [searchFilters, setSearchFilters] = useState({
    query: '',
    city: '',
    state: '',
    deals_with: []
  });

  const [newShop, setNewShop] = useState({
    name: '',
    gst_number: '',
    phone_number: '',
    address: '',
    deals_with: [],
    owner_name: '',
    email: '',
    city: '',
    state: '',
    pincode: ''
  });

  const [newFeedback, setNewFeedback] = useState({
    feedback_text: '',
    feedback_type: 'Positive',
    is_recommended: true,
    rating: 5
  });

  const commonCategories = [
    'Groceries', 'Electronics', 'Clothing', 'Food & Beverages', 
    'Personal Care', 'Household Items', 'Mobile Phones', 'Laptops',
    'Fresh Vegetables', 'Dairy Products', 'Accessories', 'Footwear'
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    return {
      headers: { Authorization: `Bearer ${token}` }
    };
  };

  const fetchData = async () => {
    try {
      const [shopsRes, shopsWithFeedbackRes, allFeedbackRes, statsRes] = await Promise.all([
        axios.get(`${API}/shops/`, getAuthConfig()),
        axios.get(`${API}/shops/with-feedback`, getAuthConfig()),
        axios.get(`${API}/shops/feedback/all`, getAuthConfig()),
        axios.get(`${API}/shops/statistics`, getAuthConfig())
      ]);
      
      setShops(shopsRes.data);
      setShopsWithFeedback(shopsWithFeedbackRes.data);
      setAllFeedback(allFeedbackRes.data);
      setStatistics(statsRes.data);
    } catch (error) {
      console.error('Error fetching shop data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      const params = new URLSearchParams();
      Object.keys(searchFilters).forEach(key => {
        if (searchFilters[key] && searchFilters[key].length > 0) {
          if (Array.isArray(searchFilters[key])) {
            searchFilters[key].forEach(item => params.append(key, item));
          } else {
            params.append(key, searchFilters[key]);
          }
        }
      });
      
      const response = await axios.get(`${API}/shops/search?${params.toString()}`, getAuthConfig());
      setShops(response.data);
    } catch (error) {
      console.error('Error searching shops:', error);
    }
  };

  const handleAddShop = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/shops/`, newShop, getAuthConfig());
      setShowAddShop(false);
      setNewShop({
        name: '', gst_number: '', phone_number: '', address: '',
        deals_with: [], owner_name: '', email: '', city: '', state: '', pincode: ''
      });
      fetchData();
      alert('Shop added successfully!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Error adding shop');
    }
  };

  const handleAddFeedback = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/shops/${selectedShop.id}/feedback`, newFeedback, getAuthConfig());
      setShowAddFeedback(false);
      setSelectedShop(null);
      setNewFeedback({
        feedback_text: '', feedback_type: 'Positive', is_recommended: true, rating: 5
      });
      fetchData();
      alert('Feedback added successfully!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Error adding feedback');
    }
  };

  const addCategory = (category) => {
    if (category && !newShop.deals_with.includes(category)) {
      setNewShop({...newShop, deals_with: [...newShop.deals_with, category]});
    }
  };

  const removeCategory = (categoryToRemove) => {
    setNewShop({
      ...newShop, 
      deals_with: newShop.deals_with.filter(category => category !== categoryToRemove)
    });
  };

  const getRatingStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  if (loading) return <div className="flex justify-center p-8"><div className="text-lg">Loading shop data...</div></div>;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Shop Management</h1>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">{statistics.total_shops || 0}</div>
          <div className="text-sm text-gray-600">Total Shops</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">{statistics.active_shops || 0}</div>
          <div className="text-sm text-gray-600">Active Shops</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-purple-600">{statistics.total_feedback || 0}</div>
          <div className="text-sm text-gray-600">Total Feedback</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-orange-600">{statistics.recommended_shops || 0}</div>
          <div className="text-sm text-gray-600">Recommended</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'directory', label: 'Shop Directory' },
            { key: 'feedback', label: 'Feedback & Ratings' },
            { key: 'all-feedback', label: 'All Feedback' }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Shop Directory Tab */}
      {activeTab === 'directory' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Shop Directory</h2>
            <button
              onClick={() => setShowAddShop(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
            >
              Add Shop
            </button>
          </div>

          {/* Search Filters */}
          <div className="bg-white p-4 rounded-lg shadow space-y-4">
            <h3 className="font-medium">Search Shops</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Search by name, GST, owner..."
                value={searchFilters.query}
                onChange={(e) => setSearchFilters({...searchFilters, query: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="City"
                value={searchFilters.city}
                onChange={(e) => setSearchFilters({...searchFilters, city: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="State"
                value={searchFilters.state}
                onChange={(e) => setSearchFilters({...searchFilters, state: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSearch}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
              >
                Search
              </button>
            </div>
          </div>

          {/* Shop Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shops.map((shop) => (
              <div key={shop.id} className="bg-white p-4 rounded-lg shadow border">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-medium text-gray-900">{shop.name}</h3>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    shop.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {shop.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">GST:</span> {shop.gst_number}</p>
                  <p><span className="font-medium">Owner:</span> {shop.owner_name}</p>
                  <p><span className="font-medium">Phone:</span> {shop.phone_number}</p>
                  <p><span className="font-medium">Address:</span> {shop.address}</p>
                  <p><span className="font-medium">Location:</span> {shop.city}, {shop.state}</p>
                  {shop.email && <p><span className="font-medium">Email:</span> {shop.email}</p>}
                </div>

                {shop.deals_with && shop.deals_with.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-medium mb-1">Deals With:</p>
                    <div className="flex flex-wrap gap-1">
                      {shop.deals_with.slice(0, 3).map(category => (
                        <span key={category} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          {category}
                        </span>
                      ))}
                      {shop.deals_with.length > 3 && (
                        <span className="text-xs text-gray-500">+{shop.deals_with.length - 3} more</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => { setSelectedShop(shop); setShowAddFeedback(true); }}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm py-2 px-3 rounded-md font-medium"
                  >
                    Add Feedback
                  </button>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium px-3">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Feedback Tab */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Shops with Feedback & Ratings</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shopsWithFeedback.map((shopData) => (
              <div key={shopData.shop.id} className="bg-white p-4 rounded-lg shadow border">
                <h3 className="font-medium text-gray-900 mb-2">{shopData.shop.name}</h3>
                
                <div className="space-y-2 text-sm mb-4">
                  <p><span className="font-medium">Location:</span> {shopData.shop.city}, {shopData.shop.state}</p>
                  <p><span className="font-medium">GST:</span> {shopData.shop.gst_number}</p>
                </div>

                <div className="border-t pt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Total Feedback:</span>
                    <span className="font-bold text-blue-600">{shopData.total_feedbacks}</span>
                  </div>
                  
                  {shopData.average_rating && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Average Rating:</span>
                      <div className="flex items-center">
                        <span className="text-yellow-500 mr-1">{getRatingStars(Math.round(shopData.average_rating))}</span>
                        <span className="text-sm text-gray-600">({shopData.average_rating.toFixed(1)})</span>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-bold text-green-600">{shopData.positive_feedbacks}</div>
                      <div className="text-gray-500">Positive</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-yellow-600">{shopData.neutral_feedbacks}</div>
                      <div className="text-gray-500">Neutral</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-red-600">{shopData.negative_feedbacks}</div>
                      <div className="text-gray-500">Negative</div>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <button
                    onClick={() => { setSelectedShop(shopData.shop); setShowAddFeedback(true); }}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 px-3 rounded-md font-medium"
                  >
                    Add Feedback
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Feedback Tab */}
      {activeTab === 'all-feedback' && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium">All Feedback</h2>
          
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shop</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Feedback</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recommended</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {allFeedback.map((feedback) => (
                  <tr key={feedback.id}>
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">{feedback.shop_info?.name || 'Unknown Shop'}</div>
                        <div className="text-sm text-gray-500">{feedback.shop_info?.city}, {feedback.shop_info?.state}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">{feedback.feedback_text}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        feedback.feedback_type === 'Positive' ? 'bg-green-100 text-green-800' :
                        feedback.feedback_type === 'Negative' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {feedback.feedback_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {feedback.rating ? (
                        <div className="text-yellow-500">{getRatingStars(feedback.rating)}</div>
                      ) : (
                        <span className="text-gray-400">No rating</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        feedback.is_recommended ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {feedback.is_recommended ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(feedback.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Shop Modal */}
      {showAddShop && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-96 overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">Add New Shop</h3>
            <form onSubmit={handleAddShop} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Shop Name"
                  value={newShop.name}
                  onChange={(e) => setNewShop({...newShop, name: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="text"
                  placeholder="GST Number"
                  value={newShop.gst_number}
                  onChange={(e) => setNewShop({...newShop, gst_number: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Owner Name"
                  value={newShop.owner_name}
                  onChange={(e) => setNewShop({...newShop, owner_name: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={newShop.phone_number}
                  onChange={(e) => setNewShop({...newShop, phone_number: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <input
                type="email"
                placeholder="Email (Optional)"
                value={newShop.email}
                onChange={(e) => setNewShop({...newShop, email: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <textarea
                placeholder="Address"
                value={newShop.address}
                onChange={(e) => setNewShop({...newShop, address: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={2}
                required
              />

              <div className="grid grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="City"
                  value={newShop.city}
                  onChange={(e) => setNewShop({...newShop, city: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={newShop.state}
                  onChange={(e) => setNewShop({...newShop, state: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Pincode"
                  value={newShop.pincode}
                  onChange={(e) => setNewShop({...newShop, pincode: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Categories (Deals With):</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newShop.deals_with.map(category => (
                    <span key={category} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm flex items-center">
                      {category}
                      <button
                        type="button"
                        onClick={() => removeCategory(category)}
                        className="ml-1 text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <select
                  onChange={(e) => { if(e.target.value) addCategory(e.target.value); e.target.value = ''; }}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select category to add...</option>
                  {commonCategories.filter(cat => !newShop.deals_with.includes(cat)).map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-medium"
                >
                  Add Shop
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddShop(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 rounded-md font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Feedback Modal */}
      {showAddFeedback && selectedShop && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium mb-4">Add Feedback for {selectedShop.name}</h3>
            <form onSubmit={handleAddFeedback} className="space-y-4">
              <textarea
                placeholder="Write your feedback..."
                value={newFeedback.feedback_text}
                onChange={(e) => setNewFeedback({...newFeedback, feedback_text: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                required
              />

              <select
                value={newFeedback.feedback_type}
                onChange={(e) => setNewFeedback({...newFeedback, feedback_type: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Positive">Positive</option>
                <option value="Neutral">Neutral</option>
                <option value="Negative">Negative</option>
              </select>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating:</label>
                <select
                  value={newFeedback.rating}
                  onChange={(e) => setNewFeedback({...newFeedback, rating: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={5}>5 Stars - Excellent</option>
                  <option value={4}>4 Stars - Very Good</option>
                  <option value={3}>3 Stars - Good</option>
                  <option value={2}>2 Stars - Fair</option>
                  <option value={1}>1 Star - Poor</option>
                </select>
              </div>

              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-gray-700">Would you recommend this shop?</label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="recommended"
                    checked={newFeedback.is_recommended}
                    onChange={() => setNewFeedback({...newFeedback, is_recommended: true})}
                    className="mr-1"
                  />
                  Yes
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="recommended"
                    checked={!newFeedback.is_recommended}
                    onChange={() => setNewFeedback({...newFeedback, is_recommended: false})}
                    className="mr-1"
                  />
                  No
                </label>
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-md font-medium"
                >
                  Submit Feedback
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddFeedback(false)}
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

export default ShopManagement;