import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AppShell from '../../components/AppShell';
import api from '../../api/client'; // Use default import instead of specific exports

const TYPE_ICON = { pdf: '📄', mp4: '🎬', mp3: '🎵', png: '🖼️', jpeg: '🖼️' };

export default function CoursePreviewPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCoursePreview = async () => {
      try {
        // Fetch course details
        const courseResponse = await api.get(`/courses/${courseId}/`);
        setCourse(courseResponse.data.course || courseResponse.data);
        
        // Fetch preview content (adjust endpoint as needed)
        // If your backend has a preview endpoint, use it; otherwise use course data
        try {
          const previewResponse = await api.get(`/courses/${courseId}/preview/`);
          setUnits(previewResponse.data.preview_units || []);
        } catch (previewErr) {
          // If preview endpoint doesn't exist, just show empty units
          console.log('No preview endpoint available');
          setUnits([]);
        }
      } catch (err) {
        console.error('Failed to load course:', err);
        setError('Course not found');
        navigate('/enrollment/courses');
      } finally {
        setLoading(false);
      }
    };

    if (courseId) {
      fetchCoursePreview();
    }
  }, [courseId, navigate]);

  if (loading) return (
    <AppShell title="Course Preview">
      <div className="loading-screen" style={{ minHeight: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div className="loading-spinner-lg" />
        <p className="loading-text">Loading preview…</p>
      </div>
    </AppShell>
  );

  if (error) return (
    <AppShell title="Course Preview">
      <div className="error-state" style={{ textAlign: 'center', padding: 50 }}>
        <h2>Course not found</h2>
        <button onClick={() => navigate('/enrollment/courses')}>Back to Courses</button>
      </div>
    </AppShell>
  );

  const isFree = course && parseFloat(course.course_fee) === 0;

  return (
    <AppShell title="Course Preview">
      {course && (
        <>
          <div className="preview-hero" style={{ padding: '30px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: 'white' }}>
            <div className="preview-hero-content">
              <span className="course-cat-badge" style={{ marginBottom: 12, display: 'inline-block', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px' }}>
                {course.course_category || 'General'}
              </span>
              <h2 style={{ marginTop: 16, marginBottom: 8 }}>{course.course_name}</h2>
              <p style={{ opacity: 0.9 }}>🏛️ {course.institution_name}</p>
              <div className="preview-hero-meta" style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                {course.course_duration && (
                  <span>⏱ {course.course_duration} {course.duration_unit}</span>
                )}
                <span>
                  {isFree
                    ? <span className="fee-free" style={{ background: '#4caf50', padding: '4px 12px', borderRadius: '20px' }}>FREE</span>
                    : <span className="fee-paid">{course.currency_code} {parseFloat(course.course_fee).toLocaleString('en-IN')}</span>
                  }
                </span>
              </div>
            </div>
            <button
              className="btn btn-primary"
              style={{ marginTop: 20, padding: '10px 24px', background: 'white', color: '#667eea', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              onClick={() => navigate(`/enrollment/courses/${courseId}/enroll`, { state: { course } })}
            >
              🎓 Enroll Now
            </button>
          </div>

          <div className="card" style={{ marginTop: 24, background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <div className="card-header" style={{ marginBottom: 20 }}>
              <div>
                <div className="card-title" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Free Preview Content</div>
                <div className="card-sub" style={{ color: '#666' }}>{units.length} unit{units.length !== 1 ? 's' : ''} available for preview</div>
              </div>
            </div>
            {units.length === 0 ? (
              <div className="empty-state" style={{ textAlign: 'center', padding: 40 }}>
                <div className="empty-state-icon" style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
                <h3 style={{ marginBottom: 8 }}>No preview content</h3>
                <p style={{ color: '#666' }}>Enroll to access full course material</p>
              </div>
            ) : (
              <div className="preview-units-list">
                {units.map((u, i) => (
                  <div className="preview-unit-row" key={u.learning_unit_id || i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px', borderBottom: '1px solid #eee' }}>
                    <div className="preview-unit-num" style={{ width: 30, fontWeight: 'bold' }}>{i + 1}</div>
                    <div className="preview-unit-icon" style={{ fontSize: 24 }}>{TYPE_ICON[u.lu_type] || '📁'}</div>
                    <div className="preview-unit-info" style={{ flex: 1 }}>
                      <div className="preview-unit-caption" style={{ fontWeight: 'bold' }}>{u.lu_caption}</div>
                      <div className="preview-unit-meta" style={{ fontSize: '0.8rem', color: '#666' }}>
                        {u.lu_type?.toUpperCase()} · {u.lu_mediatype}
                        {u.lu_duration && ` · ${u.lu_duration}`}
                      </div>
                    </div>
                    {u.lu_file_location && (
                      <a href={u.lu_file_location} target="_blank" rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm" style={{ padding: '4px 12px', background: '#f0f0f0', borderRadius: '4px', textDecoration: 'none', color: '#333' }}>
                        View
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </AppShell>
  );
}