import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const LessonManagement = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    htmlContent: '',
    duration: '',
    order: 1,
  });

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data.data.course);
      
      // Check if user is the instructor
      if (response.data.data.course.instructor._id !== user._id && user.role !== 'admin') {
        setError('You are not authorized to manage lessons for this course');
      }
    } catch (err) {
      setError('Failed to fetch course details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${id}/lessons`, formData);
      setShowAddForm(false);
      setFormData({ title: '', content: '', htmlContent: '', duration: '', order: 1 });
      fetchCourse();
      alert('Lesson added successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add lesson');
    }
  };

  const handleUpdateLesson = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/courses/${id}/lessons/${editingLesson._id}`, formData);
      setEditingLesson(null);
      setFormData({ title: '', content: '', htmlContent: '', duration: '', order: 1 });
      fetchCourse();
      alert('Lesson updated successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update lesson');
    }
  };

  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Are you sure you want to delete this lesson?')) return;
    
    try {
      await api.delete(`/courses/${id}/lessons/${lessonId}`);
      fetchCourse();
      alert('Lesson deleted successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete lesson');
    }
  };

  const handleEditClick = (lesson) => {
    setEditingLesson(lesson);
    setFormData({
      title: lesson.title,
      content: lesson.content || '',
      htmlContent: lesson.htmlContent || '',
      duration: lesson.duration || '',
      order: lesson.order,
    });
    setShowAddForm(true);
  };

  const handleCancelEdit = () => {
    setEditingLesson(null);
    setShowAddForm(false);
    setFormData({ title: '', content: '', htmlContent: '', duration: '', order: 1 });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  if (loading) return <div className="loading">Loading course...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!course) return <div className="no-results">Course not found</div>;

  const sortedLessons = course.lessons ? [...course.lessons].sort((a, b) => a.order - b.order) : [];

  return (
    <div className="lesson-management-container">
      <div className="container">
        <button onClick={() => navigate(`/courses/${id}`)} className="btn-back">
          ← Back to Course
        </button>

        <div className="page-header">
          <h1>Manage Lessons</h1>
          <p>{course.title}</p>
        </div>

        <div className="lesson-management-header">
          <div className="lesson-stats">
            <span className="stat-badge">{sortedLessons.length} Lessons</span>
            <span className="stat-badge">{course.enrollmentCount || 0} Students Enrolled</span>
          </div>
          <button 
            onClick={() => setShowAddForm(!showAddForm)} 
            className="btn-primary"
          >
            {showAddForm ? 'Cancel' : '+ Add New Lesson'}
          </button>
        </div>

        {showAddForm && (
          <div className="lesson-form-card">
            <h2>{editingLesson ? 'Edit Lesson' : 'Add New Lesson'}</h2>
            <form onSubmit={editingLesson ? handleUpdateLesson : handleAddLesson} className="lesson-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="title">Lesson Title *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    maxLength="150"
                    placeholder="e.g., Introduction to React"
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="order">Order *</label>
                  <input
                    type="number"
                    id="order"
                    name="order"
                    value={formData.order}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="Lesson order"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="content">Content Description</label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Brief description of the lesson content..."
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="htmlContent">HTML Content *</label>
                <textarea
                  id="htmlContent"
                  name="htmlContent"
                  value={formData.htmlContent}
                  onChange={handleChange}
                  rows="10"
                  placeholder="<h1>Lesson Title</h1><p>Your lesson content here...</p><pre><code>Code examples...</code></pre>"
                  required
                  className="html-editor"
                />
                <small className="form-hint">You can use HTML tags for formatting, code blocks, images, etc.</small>
              </div>

              <div className="form-group">
                <label htmlFor="duration">Duration (minutes)</label>
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  min="0"
                  placeholder="e.g., 45"
                  className="form-input"
                />
              </div>

              <div className="form-actions">
                <button type="button" onClick={handleCancelEdit} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingLesson ? 'Update Lesson' : 'Add Lesson'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="lessons-list-section">
          <h2>Current Lessons</h2>
          {sortedLessons.length === 0 ? (
            <div className="no-results">
              <p>No lessons added yet. Create your first lesson to get started!</p>
            </div>
          ) : (
            <div className="lessons-management-list">
              {sortedLessons.map((lesson) => (
                <div key={lesson._id} className="lesson-management-item">
                  <div className="lesson-info">
                    <div className="lesson-order-badge">#{lesson.order}</div>
                    <div className="lesson-details">
                      <h3 className="lesson-title">{lesson.title}</h3>
                      {lesson.content && (
                        <p className="lesson-description">{lesson.content.substring(0, 150)}...</p>
                      )}
                      <div className="lesson-meta">
                        {lesson.duration && (
                          <span className="lesson-duration">Duration: {lesson.duration} min</span>
                        )}
                        {lesson.htmlContent && (
                          <span className="lesson-content-indicator">� HTML content</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="lesson-actions">
                    <button
                      onClick={() => handleEditClick(lesson)}
                      className="btn-secondary btn-small"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteLesson(lesson._id)}
                      className="btn-delete btn-small"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonManagement;
