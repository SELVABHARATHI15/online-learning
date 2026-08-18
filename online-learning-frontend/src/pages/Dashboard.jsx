import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [enrollments, setEnrollments] = useState([]);
  const [myCourses, setMyCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(user?.role === 'instructor' ? 'courses' : 'enrollments');

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (user.role === 'student') {
        const response = await api.get('/enrollments/mine');
        setEnrollments(response.data.data.enrollments);
      } else if (user.role === 'instructor') {
        const response = await api.get('/courses/mine/list');
        setMyCourses(response.data.data.courses);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleTogglePublish = async (course) => {
    try {
      await api.put(`/courses/${course._id}`, { isPublished: !course.isPublished });
      fetchData();
      alert(`Course ${course.isPublished ? 'unpublished' : 'published'} successfully!`);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update course status');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    try {
      await api.delete(`/courses/${courseId}`);
      setMyCourses(myCourses.filter(course => course._id !== courseId));
      alert('Course deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete course');
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <div className="user-info">
            <h1>Welcome, {user?.name}!</h1>
            <p className="user-role">{user?.role?.toUpperCase()}</p>
          </div>
          <button onClick={handleLogout} className="btn-secondary">Logout</button>
        </div>

        {user?.role === 'student' && (
          <>
            <div className="tabs">
              <button
                className={activeTab === 'enrollments' ? 'tab-active' : ''}
                onClick={() => setActiveTab('enrollments')}
              >
                My Enrollments
              </button>
            </div>

            <div className="dashboard-content">
              {activeTab === 'enrollments' && (
                <div className="enrollments-section">
                  <h2>My Enrolled Courses</h2>
                  {enrollments.length === 0 ? (
                    <div className="no-results">
                      <p>You haven't enrolled in any courses yet.</p>
                      <button onClick={() => navigate('/courses')} className="btn-primary">
                        Browse Courses
                      </button>
                    </div>
                  ) : (
                    <div className="enrollments-grid">
                      {enrollments.map((enrollment) => (
                        <div key={enrollment._id} className="enrollment-card">
                          <div className="enrollment-course">
                            <h3>{enrollment.course?.title || 'Unknown Course'}</h3>
                            <p>{enrollment.course?.description?.substring(0, 100)}...</p>
                          </div>
                          <div className="enrollment-progress">
                            <div className="progress-bar">
                              <div
                                className="progress-fill"
                                style={{ width: `${enrollment.progressPercent}%` }}
                              ></div>
                            </div>
                            <span className="progress-text">{enrollment.progressPercent}% Complete</span>
                          </div>
                          <div className="enrollment-meta">
                            <span className="enrollment-status">{enrollment.status}</span>
                            <span className="enrollment-lessons">
                              {enrollment.completedLessons?.length || 0} / {enrollment.course?.lessons?.length || 0} lessons
                            </span>
                          </div>
                          <button
                            onClick={() => navigate(`/courses/${enrollment.course?._id}`)}
                            className="btn-primary"
                          >
                            Continue Learning
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {user?.role === 'instructor' && (
          <>
            <div className="tabs">
              <button
                className={activeTab === 'courses' ? 'tab-active' : ''}
                onClick={() => setActiveTab('courses')}
              >
                My Courses
              </button>
            </div>

            <div className="dashboard-content">
              {activeTab === 'courses' && (
                <div className="instructor-courses-section">
                  <div className="section-header">
                    <h2>My Courses</h2>
                    <button onClick={() => navigate('/courses/create')} className="btn-primary">
                      Create New Course
                    </button>
                  </div>
                  {myCourses.length === 0 ? (
                    <div className="no-results">
                      <p>You haven't created any courses yet.</p>
                      <button onClick={() => navigate('/courses/create')} className="btn-primary">
                        Create Your First Course
                      </button>
                    </div>
                  ) : (
                    <div className="courses-grid">
                      {myCourses.map((course) => (
                        <div key={course._id} className="course-card">
                          <button
                            className="delete-course-btn"
                            onClick={() => handleDeleteCourse(course._id)}
                            title="Delete course"
                          >
                            ×
                          </button>
                          {course.thumbnail && (
                            <img src={course.thumbnail} alt={course.title} className="course-thumbnail" />
                          )}
                          <div className="course-content">
                            <span className={`course-status ${course.isPublished ? 'published' : 'draft'}`}>
                              {course.isPublished ? 'Published' : 'Draft'}
                            </span>
                            <h3 className="course-title">{course.title}</h3>
                            <p className="course-description">{course.description.substring(0, 100)}...</p>
                            <div className="course-meta">
                              <span className="course-lessons">{course.lessons?.length || 0} lessons</span>
                              <span className="course-enrollments">{course.enrollmentCount || 0} students</span>
                              <span className="course-price">${course.price}</span>
                            </div>
                            <div className="course-actions">
                              <button
                                onClick={() => handleTogglePublish(course)}
                                className={`btn-secondary ${course.isPublished ? 'btn-unpublish' : 'btn-publish'}`}
                              >
                                {course.isPublished ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                onClick={() => navigate(`/courses/${course._id}/lessons`)}
                                className="btn-secondary"
                              >
                                Manage Lessons
                              </button>
                              <button
                                onClick={() => navigate(`/courses/${course._id}`)}
                                className="btn-primary"
                              >
                                View
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
