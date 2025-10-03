import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TalentManagement = () => {
  const [activeTab, setActiveTab] = useState('candidates');
  const [candidates, setCandidates] = useState([]);
  const [jobPostings, setJobPostings] = useState([]);
  const [shortlistedCandidates, setShortlistedCandidates] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [loading, setLoading] = useState(true);
  const [showAddCandidate, setShowAddCandidate] = useState(false);
  const [showAddJob, setShowAddJob] = useState(false);
  const [searchFilters, setSearchFilters] = useState({
    query: '',
    location: '',
    job_role: '',
    experience_level: '',
    availability: '',
    skills: []
  });

  const [newCandidate, setNewCandidate] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    current_location: '',
    target_role: 'Logistics',
    experience_years: 0,
    key_skills: [],
    availability: 'Immediate Joiner',
    current_company: '',
    current_position: '',
    target_salary: '',
    professional_summary: ''
  });

  const [newJob, setNewJob] = useState({
    title: '',
    company_name: '',
    job_role: 'Logistics',
    location: '',
    experience_required: '0-1 years',
    skills_required: [],
    job_description: '',
    salary_range: ''
  });

  const jobRoles = ['Logistics', 'Sales', 'Billing', 'Delivery', 'Store Management', 'Inventory', 'Customer Service'];
  const experienceLevels = ['0-1 years', '1-3 years', '3-5 years', '5+ years'];
  const availabilityOptions = ['Immediate Joiner', '1 Month Notice', '2 Months Notice', 'Negotiable'];
  const commonSkills = ['Excel', 'Inventory Management', 'Customer Service', 'Sales', 'Logistics', 'Billing', 'POS Systems', 'Tally', 'Communication', 'Leadership'];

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
      const [candidatesRes, jobsRes, shortlistedRes, statsRes] = await Promise.all([
        axios.get(`${API}/jobs/candidates/`, getAuthConfig()),
        axios.get(`${API}/jobs/postings/`, getAuthConfig()),
        axios.get(`${API}/jobs/candidates/shortlisted`, getAuthConfig()),
        axios.get(`${API}/jobs/statistics`, getAuthConfig())
      ]);
      
      setCandidates(candidatesRes.data);
      setJobPostings(jobsRes.data);
      setShortlistedCandidates(shortlistedRes.data);
      setStatistics(statsRes.data);
    } catch (error) {
      console.error('Error fetching talent data:', error);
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
      
      const response = await axios.get(`${API}/jobs/candidates/search?${params.toString()}`, getAuthConfig());
      setCandidates(response.data);
    } catch (error) {
      console.error('Error searching candidates:', error);
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/jobs/candidates/`, newCandidate, getAuthConfig());
      setShowAddCandidate(false);
      setNewCandidate({
        first_name: '', last_name: '', email: '', phone_number: '',
        current_location: '', target_role: 'Logistics', experience_years: 0,
        key_skills: [], availability: 'Immediate Joiner', current_company: '',
        current_position: '', target_salary: '', professional_summary: ''
      });
      fetchData();
      alert('Candidate added successfully!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Error adding candidate');
    }
  };

  const handleAddJob = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/jobs/postings/`, newJob, getAuthConfig());
      setShowAddJob(false);
      setNewJob({
        title: '', company_name: '', job_role: 'Logistics', location: '',
        experience_required: '0-1 years', skills_required: [], job_description: '', salary_range: ''
      });
      fetchData();
      alert('Job posting created successfully!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Error creating job posting');
    }
  };

  const handleShortlistCandidate = async (candidateId) => {
    try {
      await axios.post(`${API}/jobs/candidates/${candidateId}/shortlist`, {}, getAuthConfig());
      fetchData();
      alert('Candidate shortlisted successfully!');
    } catch (error) {
      alert(error.response?.data?.detail || 'Error shortlisting candidate');
    }
  };

  const addSkill = (skillsArray, setSkillsFunc, skill) => {
    if (skill && !skillsArray.includes(skill)) {
      setSkillsFunc([...skillsArray, skill]);
    }
  };

  const removeSkill = (skillsArray, setSkillsFunc, skillToRemove) => {
    setSkillsFunc(skillsArray.filter(skill => skill !== skillToRemove));
  };

  if (loading) return <div className="flex justify-center p-8"><div className="text-lg">Loading talent data...</div></div>;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Talent Management</h1>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">{statistics.total_candidates || 0}</div>
          <div className="text-sm text-gray-600">Total Candidates</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">{statistics.shortlisted_candidates || 0}</div>
          <div className="text-sm text-gray-600">Shortlisted</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-purple-600">{statistics.active_job_posts || 0}</div>
          <div className="text-sm text-gray-600">Active Jobs</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-orange-600">{statistics.immediate_joiners || 0}</div>
          <div className="text-sm text-gray-600">Immediate Joiners</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'candidates', label: 'Candidate Search' },
            { key: 'shortlisted', label: 'Shortlisted' },
            { key: 'jobs', label: 'Job Postings' }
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

      {/* Candidates Tab */}
      {activeTab === 'candidates' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Candidate Search</h2>
            <button
              onClick={() => setShowAddCandidate(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
            >
              Add Candidate
            </button>
          </div>

          {/* Search Filters */}
          <div className="bg-white p-4 rounded-lg shadow space-y-4">
            <h3 className="font-medium">Search Filters</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input
                type="text"
                placeholder="Search by name, email, company..."
                value={searchFilters.query}
                onChange={(e) => setSearchFilters({...searchFilters, query: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Location"
                value={searchFilters.location}
                onChange={(e) => setSearchFilters({...searchFilters, location: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={searchFilters.job_role}
                onChange={(e) => setSearchFilters({...searchFilters, job_role: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Roles</option>
                {jobRoles.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
              <select
                value={searchFilters.experience_level}
                onChange={(e) => setSearchFilters({...searchFilters, experience_level: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Experience Levels</option>
                {experienceLevels.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
              <select
                value={searchFilters.availability}
                onChange={(e) => setSearchFilters({...searchFilters, availability: e.target.value})}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Availability</option>
                {availabilityOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <button
                onClick={handleSearch}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
              >
                Search
              </button>
            </div>
          </div>

          {/* Candidates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidates.map((candidate) => (
              <div key={candidate.id} className="bg-white p-4 rounded-lg shadow border">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{candidate.first_name} {candidate.last_name}</h3>
                    <p className="text-sm text-gray-600">{candidate.target_role}</p>
                  </div>
                  {candidate.is_shortlisted && (
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                      Shortlisted
                    </span>
                  )}
                </div>
                
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Location:</span> {candidate.current_location}</p>
                  <p><span className="font-medium">Experience:</span> {candidate.experience_years} years</p>
                  <p><span className="font-medium">Availability:</span> {candidate.availability}</p>
                  {candidate.current_company && (
                    <p><span className="font-medium">Current:</span> {candidate.current_position} at {candidate.current_company}</p>
                  )}
                  <p><span className="font-medium">Email:</span> {candidate.email}</p>
                  <p><span className="font-medium">Phone:</span> {candidate.phone_number}</p>
                </div>

                {candidate.key_skills && candidate.key_skills.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-medium mb-1">Skills:</p>
                    <div className="flex flex-wrap gap-1">
                      {candidate.key_skills.slice(0, 3).map(skill => (
                        <span key={skill} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                          {skill}
                        </span>
                      ))}
                      {candidate.key_skills.length > 3 && (
                        <span className="text-xs text-gray-500">+{candidate.key_skills.length - 3} more</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => handleShortlistCandidate(candidate.id)}
                    disabled={candidate.is_shortlisted}
                    className={`flex-1 text-sm py-2 px-3 rounded-md font-medium ${
                      candidate.is_shortlisted 
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                    }`}
                  >
                    {candidate.is_shortlisted ? 'Shortlisted' : 'Shortlist'}
                  </button>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium px-3">
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shortlisted Tab */}
      {activeTab === 'shortlisted' && (
        <div className="space-y-4">
          <h2 className="text-lg font-medium">Shortlisted Candidates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shortlistedCandidates.map((candidate) => (
              <div key={candidate.id} className="bg-white p-4 rounded-lg shadow border border-yellow-200">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{candidate.first_name} {candidate.last_name}</h3>
                    <p className="text-sm text-gray-600">{candidate.target_role}</p>
                  </div>
                  <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded-full">
                    Shortlisted
                  </span>
                </div>
                
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Location:</span> {candidate.current_location}</p>
                  <p><span className="font-medium">Experience:</span> {candidate.experience_years} years</p>
                  <p><span className="font-medium">Availability:</span> {candidate.availability}</p>
                  <p><span className="font-medium">Email:</span> {candidate.email}</p>
                  <p><span className="font-medium">Phone:</span> {candidate.phone_number}</p>
                </div>

                <div className="mt-4">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 px-3 rounded-md font-medium">
                    Contact Candidate
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Jobs Tab */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium">Job Postings</h2>
            <button
              onClick={() => setShowAddJob(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium"
            >
              Post New Job
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Experience</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {jobPostings.map((job) => (
                  <tr key={job.id}>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{job.title}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{job.company_name}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{job.job_role}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{job.location}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{job.experience_required}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        job.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {job.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Candidate Modal */}
      {showAddCandidate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-96 overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">Add New Candidate</h3>
            <form onSubmit={handleAddCandidate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="First Name"
                  value={newCandidate.first_name}
                  onChange={(e) => setNewCandidate({...newCandidate, first_name: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={newCandidate.last_name}
                  onChange={(e) => setNewCandidate({...newCandidate, last_name: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="email"
                  placeholder="Email"
                  value={newCandidate.email}
                  onChange={(e) => setNewCandidate({...newCandidate, email: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={newCandidate.phone_number}
                  onChange={(e) => setNewCandidate({...newCandidate, phone_number: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Current Location"
                  value={newCandidate.current_location}
                  onChange={(e) => setNewCandidate({...newCandidate, current_location: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <select
                  value={newCandidate.target_role}
                  onChange={(e) => setNewCandidate({...newCandidate, target_role: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {jobRoles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <input
                  type="number"
                  placeholder="Experience Years"
                  value={newCandidate.experience_years}
                  onChange={(e) => setNewCandidate({...newCandidate, experience_years: parseInt(e.target.value) || 0})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                />
                <select
                  value={newCandidate.availability}
                  onChange={(e) => setNewCandidate({...newCandidate, availability: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {availabilityOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              <textarea
                placeholder="Professional Summary"
                value={newCandidate.professional_summary}
                onChange={(e) => setNewCandidate({...newCandidate, professional_summary: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-medium"
                >
                  Add Candidate
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddCandidate(false)}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 rounded-md font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Job Modal */}
      {showAddJob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-96 overflow-y-auto">
            <h3 className="text-lg font-medium mb-4">Post New Job</h3>
            <form onSubmit={handleAddJob} className="space-y-4">
              <input
                type="text"
                placeholder="Job Title"
                value={newJob.title}
                onChange={(e) => setNewJob({...newJob, title: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Company Name"
                  value={newJob.company_name}
                  onChange={(e) => setNewJob({...newJob, company_name: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={newJob.location}
                  onChange={(e) => setNewJob({...newJob, location: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <select
                  value={newJob.job_role}
                  onChange={(e) => setNewJob({...newJob, job_role: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {jobRoles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
                <select
                  value={newJob.experience_required}
                  onChange={(e) => setNewJob({...newJob, experience_required: e.target.value})}
                  className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {experienceLevels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                placeholder="Salary Range (Optional)"
                value={newJob.salary_range}
                onChange={(e) => setNewJob({...newJob, salary_range: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />

              <textarea
                placeholder="Job Description"
                value={newJob.job_description}
                onChange={(e) => setNewJob({...newJob, job_description: e.target.value})}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                required
              />

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md font-medium"
                >
                  Post Job
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddJob(false)}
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

export default TalentManagement;