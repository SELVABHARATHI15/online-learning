import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const CourseList = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    level: '',
  });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const topics = [
    'Web Development', 'Mobile Development', 'Data Science', 'Machine Learning',
    'Artificial Intelligence', 'Cloud Computing', 'Cybersecurity', 'DevOps',
    'UI/UX Design', 'Graphic Design', 'Digital Marketing', 'Business',
    'Finance', 'Project Management', 'Leadership', 'Communication'
  ];

  const filteredTopics = topics.filter(topic =>
    topic.toLowerCase().includes(filters.search.toLowerCase())
  );

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.level) params.append('level', filters.level);

      const response = await api.get(`/courses?${params.toString()}`);
      setCourses(response.data.data.courses);
    } catch (err) {
      setError('Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCourses();
    setShowSuggestions(false);
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    if (e.target.name === 'search') {
      setShowSuggestions(e.target.value.length > 0);
    }
  };

  const handleTopicSelect = (topic) => {
    setFilters({ ...filters, search: topic });
    setShowSuggestions(false);
    fetchCourses();
  };

  const handleDeleteCourse = async (e, courseId) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    try {
      await api.delete(`/courses/${courseId}`);
      setCourses(courses.filter(course => course._id !== courseId));
    } catch (err) {
      setError('Failed to delete course');
    }
  };

  const isInstructor = user?.role === 'instructor' || user?.role === 'admin';

  return (
    <div className="course-list-container">
      <div className="hero-section">
        <div className="container hero-content">
          <h1>Unlock Your Potential</h1>
          <p>Discover world-class courses taught by industry experts. Start your learning journey today.</p>
        </div>
      </div>
      
      <div className="container">
        <div className="page-header">
          <h1>Explore Courses</h1>
          <p>Find the perfect course to advance your skills</p>
        </div>

        <div className="filters-section">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-wrapper">
              <input
                type="text"
                name="search"
                placeholder="Search courses or topics..."
                value={filters.search}
                onChange={handleFilterChange}
                onFocus={() => setShowSuggestions(filters.search.length > 0)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                className="search-input"
              />
              {showSuggestions && filteredTopics.length > 0 && (
                <div className="search-suggestions">
                  {filteredTopics.map((topic, index) => (
                    <div
                      key={index}
                      className="suggestion-item"
                      onClick={() => handleTopicSelect(topic)}
                    >
                      {topic}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button type="submit" className="btn-primary">Search</button>
          </form>

          <div className="filter-options">
            <select name="category" value={filters.category} onChange={handleFilterChange} className="filter-select">
              <option value="">All Categories</option>
              <option value="web development">Web Development</option>
              <option value="mobile development">Mobile Development</option>
              <option value="data science">Data Science</option>
              <option value="design">Design</option>
              <option value="business">Business</option>
            </select>

            <select name="level" value={filters.level} onChange={handleFilterChange} className="filter-select">
              <option value="">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>

            <button onClick={fetchCourses} className="btn-secondary">Apply Filters</button>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading courses...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : courses.length === 0 ? (
          <div className="no-results">
            <p>No courses found</p>
            <button onClick={() => { setFilters({ search: '', category: '', level: '' }); fetchCourses(); }} className="btn-primary">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="courses-grid">
            {courses.map((course) => (
              <div key={course._id} className="course-card" onClick={() => navigate(`/courses/${course._id}`)}>
                {isInstructor && (
                  <button
                    className="delete-course-btn"
                    onClick={(e) => handleDeleteCourse(e, course._id)}
                    title="Delete course"
                  >
                    ×
                  </button>
                )}
                {course.thumbnail && (
                  <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />
                )}
                <div className="course-content">
                  <span className="course-category">{course.category}</span>
                  <h3 className="course-title">{course.title}</h3>
                  <p className="course-description">{course.description.substring(0, 150)}...</p>
                  <div className="course-meta">
                    <span className="course-level">{course.level}</span>
                    <span className="course-lessons">{course.lessons?.length || 0} lessons</span>
                  </div>
                  <div className="course-instructor">
                    <span>By {course.instructor?.name || 'Unknown'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseList;
