// RegisterPage.jsx — Controlled registration form with live validation

import { useState } from 'react';
import { Link } from 'react-router-dom';
import InputField from '../components/common/InputField';
import { useToast } from '../context/ToastContext';
import './RegisterPage.css';

const INITIAL_FORM = { fullName: '', email: '', password: '', confirmPassword: '', role: 'Student / Developer' };
const FIELDS = [
  { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'e.g. Ada Lovelace', icon: '👤' },
  { name: 'email', label: 'Email Address', type: 'email', placeholder: 'e.g. ada@example.com', icon: '✉️' },
  { name: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 chars, 1 number', helperText: 'At least 6 characters and 1 number.', icon: '🔒' },
  { name: 'confirmPassword', label: 'Confirm Password', type: 'password', placeholder: 'Re-enter password', icon: '🔑' },
];

function validateField(name, value, allValues) {
  if (name === 'fullName') return !value.trim() ? 'Full name is required.' : value.trim().length < 2 ? 'Minimum 2 characters.' : '';
  if (name === 'email') return !value.trim() ? 'Email is required.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? 'Enter a valid email.' : '';
  if (name === 'password') return !value ? 'Password is required.' : value.length < 6 ? 'Minimum 6 characters.' : !/\d/.test(value) ? 'Must contain 1 number.' : '';
  if (name === 'confirmPassword') return !value ? 'Confirm your password.' : value !== allValues.password ? 'Passwords do not match.' : '';
  return '';
}

function RegisterPage() {
  const { addToast } = useToast();
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submittedData, setSubmittedData] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    const next = { ...formData, [name]: value };
    setFormData(next);
    if (touched[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: validateField(name, value, next),
        ...(name === 'password' && touched.confirmPassword ? { confirmPassword: validateField('confirmPassword', next.confirmPassword, next) } : {}),
      }));
    }
  }

  function handleBlur(e) {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value, formData) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    FIELDS.forEach(({ name }) => {
      const err = validateField(name, formData[name], formData);
      if (err) nextErrors[name] = err;
    });
    setErrors(nextErrors);
    setTouched({ fullName: true, email: true, password: true, confirmPassword: true });

    if (Object.keys(nextErrors).length > 0) {
      addToast('Please fix the form validation errors.', 'error');
      return;
    }

    setSubmittedData({
      fullName: formData.fullName,
      email: formData.email,
      role: formData.role,
      registeredAt: new Date().toLocaleTimeString(),
    });
    addToast(`Welcome, ${formData.fullName}!`, 'success');
  }

  function handleReset() {
    setFormData(INITIAL_FORM);
    setTouched({});
    setErrors({});
    setSubmittedData(null);
  }

  return (
    <div className="register-page-container fade-in">
      <div className="register-header">
        <h1 className="register-title"><span>📝</span> User Registration</h1>
        <p className="register-subtitle">Controlled React form demonstration with real-time validation.</p>
      </div>

      {!submittedData ? (
        <div className="register-card glass-card">
          <form onSubmit={handleSubmit} noValidate className="register-form">
            {FIELDS.map((f) => (
              <InputField
                key={f.name}
                id={f.name}
                name={f.name}
                label={f.label}
                type={f.type}
                placeholder={f.placeholder}
                helperText={f.helperText}
                icon={f.icon}
                value={formData[f.name]}
                onChange={handleChange}
                onBlur={handleBlur}
                error={touched[f.name] ? errors[f.name] : ''}
                required
              />
            ))}

            <div className="form-field-group">
              <label htmlFor="role" className="form-label">User Role</label>
              <select id="role" name="role" value={formData.role} onChange={handleChange} className="reusable-input form-select">
                <option value="Student / Developer">🎓 Student / Developer</option>
                <option value="Open Source Contributor">💻 Open Source Contributor</option>
                <option value="Team Lead / Recruiter">🏢 Team Lead / Recruiter</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary submit-btn">Complete Registration 🚀</button>
              <button type="button" className="btn-secondary" onClick={handleReset}>Clear Form</button>
            </div>
          </form>
        </div>
      ) : (
        <div className="registration-success-card glass-card fade-in">
          <span className="success-icon">🎉</span>
          <h2>Registration Successful!</h2>
          <div className="submitted-details-box">
            <div className="detail-row"><span className="detail-label">Name:</span><span className="detail-val">{submittedData.fullName}</span></div>
            <div className="detail-row"><span className="detail-label">Email:</span><span className="detail-val">{submittedData.email}</span></div>
            <div className="detail-row"><span className="detail-label">Role:</span><span className="detail-val">{submittedData.role}</span></div>
            <div className="detail-row"><span className="detail-label">Time:</span><span className="detail-val">{submittedData.registeredAt}</span></div>
          </div>
          <div className="success-actions">
            <button type="button" className="btn-primary" onClick={handleReset}>Register Another</button>
            <Link to="/" className="btn-secondary">Go to Dashboard</Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default RegisterPage;
