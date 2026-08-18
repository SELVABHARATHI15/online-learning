import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [enrollmentData, setEnrollmentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [activeLesson, setActiveLesson] = useState(null);
  const [markingComplete, setMarkingComplete] = useState(false);

  useEffect(() => {
    fetchCourse();
    if (user) {
      checkEnrollment();
    }
  }, [id, user]);

  const fetchCourse = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data.data.course);
    } catch (err) {
      setError('Failed to fetch course details');
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const response = await api.get(`/enrollments/mine`);
      const enrollments = response.data.data.enrollments;
      const enrollment = enrollments.find(e => e.course._id === id);
      if (enrollment) {
        setEnrolled(true);
        setEnrollmentData(enrollment);
      }
    } catch (err) {
      setEnrolled(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setEnrolling(true);
    try {
      await api.post('/enrollments', { courseId: id });
      setEnrolled(true);
      alert('Successfully enrolled in the course!');
      checkEnrollment();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  const handleMarkComplete = async (lessonId) => {
    setMarkingComplete(true);
    try {
      await api.patch(`/enrollments/${enrollmentData._id}/lessons/${lessonId}/complete`);
      checkEnrollment();
      alert('Lesson marked as complete!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark lesson as complete');
    } finally {
      setMarkingComplete(false);
    }
  };

  const isLessonCompleted = (lessonId) => {
    return enrollmentData?.completedLessons?.includes(lessonId);
  };

  const handleLessonClick = async (lesson) => {
    if (enrolled) {
      setActiveLesson(lesson);
      // Auto-mark lesson as viewed when clicked
      if (!isLessonCompleted(lesson._id)) {
        try {
          await api.patch(`/enrollments/${enrollmentData._id}/lessons/${lesson._id}/complete`);
          checkEnrollment();
        } catch (err) {
          console.error('Failed to mark lesson as viewed:', err);
        }
      }
    }
  };

  const sortedLessons = course?.lessons ? [...course.lessons].sort((a, b) => a.order - b.order) : [];

  if (loading) return <div className="loading">Loading course...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!course) return <div className="no-results">Course not found</div>;

  return (
    <div className="course-detail-container">
      <div className="container">
        <button onClick={() => navigate('/courses')} className="btn-back">
          ← Back to Courses
        </button>

        <div className="course-header">
          {course.thumbnail && (
            <img src={course.thumbnail} alt={course.title} className="course-hero-image" />
          )}
          <div className="course-header-content">
            <span className="course-category">{course.category}</span>
            <h1 className="course-title">{course.title}</h1>
            <p className="course-description">{course.description}</p>
            
            <div className="course-meta">
              <span className="meta-item">
                <strong>Level:</strong> {course.level}
              </span>
              <span className="meta-item">
                <strong>Lessons:</strong> {course.lessons?.length || 0}
              </span>
              <span className="meta-item">
                <strong>Instructor:</strong> {course.instructor?.name || 'Unknown'}
              </span>
            </div>

            {enrolled && enrollmentData && (
              <div className="enrollment-progress-header">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${enrollmentData.progressPercent || 0}%` }}
                  ></div>
                </div>
                <span className="progress-text">{enrollmentData.progressPercent || 0}% Complete</span>
              </div>
            )}

            {!enrolled && user?.role === 'student' && (
              <button 
                onClick={handleEnroll} 
                disabled={enrolling}
                className="btn-primary btn-large"
              >
                {enrolling ? 'Enrolling...' : 'Enroll Now'}
              </button>
            )}

            {enrolled && (
              <div className="enrolled-badge">
                ✓ You are enrolled in this course
              </div>
            )}

            {user?.role === 'instructor' && course.instructor._id === user._id && (
              <button 
                onClick={() => navigate(`/courses/${id}/lessons`)} 
                className="btn-secondary"
              >
                Manage Lessons
              </button>
            )}
          </div>
        </div>

        {enrolled && activeLesson && (
          <div className="active-lesson-viewer">
            <div className="lesson-viewer-header">
              <button onClick={() => setActiveLesson(null)} className="btn-back">
                ← Back to Lessons
              </button>
              <h2>Lesson {activeLesson.order}: {activeLesson.title}</h2>
              <button
                onClick={() => handleMarkComplete(activeLesson._id)}
                disabled={markingComplete || isLessonCompleted(activeLesson._id)}
                className={`btn-primary ${isLessonCompleted(activeLesson._id) ? 'btn-completed' : ''}`}
              >
                {isLessonCompleted(activeLesson._id) ? '✓ Completed' : 'Mark as Complete'}
              </button>
            </div>
            
            <div className="lesson-viewer-content">
              {activeLesson.content && (
                <div className="lesson-content-text">
                  <h3>Lesson Description</h3>
                  <p>{activeLesson.content}</p>
                </div>
              )}
              
              {activeLesson.htmlContent ? (
                <div className="lesson-html-content">
                  <h3>Lesson Content</h3>
                  <div 
                    className="html-content-renderer"
                    dangerouslySetInnerHTML={{ __html: activeLesson.htmlContent }}
                  />
                </div>
              ) : (
                <div className="no-results">
                  <p>No HTML content available for this lesson.</p>
                </div>
              )}
              
              {activeLesson.duration && (
                <div className="lesson-duration-info">
                  <span>Duration: {activeLesson.duration} minutes</span>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="lessons-section">
          <h2>Course Lessons</h2>
          {sortedLessons.length > 0 ? (
            <div className="lessons-list">
              {sortedLessons.map((lesson) => (
                <div 
                  key={lesson._id} 
                  className={`lesson-item ${enrolled ? 'clickable' : ''} ${isLessonCompleted(lesson._id) ? 'completed' : ''}`}
                  onClick={() => enrolled && handleLessonClick(lesson)}
                >
                  <div className="lesson-number">
                    {isLessonCompleted(lesson._id) ? '✓' : `Lesson ${lesson.order}`}
                  </div>
                  <div className="lesson-content">
                    <h3 className="lesson-title">{lesson.title}</h3>
                    {lesson.content && <p className="lesson-description">{lesson.content.substring(0, 150)}...</p>}
                    {lesson.duration && (
                      <span className="lesson-duration">Duration: {lesson.duration} min</span>
                    )}
                    {lesson.htmlContent && (
                      <span className="lesson-content-indicator">� HTML content</span>
                    )}
                    {enrolled && (
                      <span className="click-hint">Click to view lesson</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-lessons">No lessons available yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
