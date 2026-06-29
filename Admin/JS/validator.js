/**
 * Form Validation & Utility Module
 * Provides validation functions and utilities for forms
 */

const VALIDATOR = {
  /**
   * Email validation
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Phone validation (supports various formats)
   */
  isValidPhone(phone) {
    const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  },

  /**
   * Password strength validation
   */
  isStrongPassword(password) {
    // Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return strongRegex.test(password);
  },

  /**
   * Username validation
   */
  isValidUsername(username) {
    // 3-20 chars, alphanumeric and underscore only
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  },

  /**
   * Date of Birth validation
   */
  isValidDOB(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const age = now.getFullYear() - date.getFullYear();
    
    // Check if date is valid and person is at least 5 years old
    if (isNaN(date.getTime())) return { valid: false, error: 'Invalid date format' };
    if (age < 5) return { valid: false, error: 'Student must be at least 5 years old' };
    if (age > 25) return { valid: false, error: 'Invalid date of birth' };
    
    return { valid: true };
  },

  /**
   * Empty field validation
   */
  isNotEmpty(value) {
    return value && value.trim().length > 0;
  },

  /**
   * Number validation
   */
  isValidNumber(value, min = null, max = null) {
    const num = parseFloat(value);
    if (isNaN(num)) return false;
    if (min !== null && num < min) return false;
    if (max !== null && num > max) return false;
    return true;
  },

  /**
   * Grade/Mark validation (0-100)
   */
  isValidGrade(value) {
    return this.isValidNumber(value, 0, 100);
  },

  /**
   * Student ID validation format
   */
  isValidStudentID(id) {
    // Format: STU-YYYYMM-00001
    const studentIDRegex = /^STU-\d{6}-\d{5}$/;
    return studentIDRegex.test(id) || /^\d+$/.test(id);
  },

  /**
   * Validate entire form
   */
  validateForm(formData, rules) {
    const errors = {};

    for (const [field, fieldRules] of Object.entries(rules)) {
      const value = formData[field];

      for (const rule of fieldRules) {
        const result = this.applyRule(value, rule);
        if (!result.valid) {
          errors[field] = result.error;
          break;
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  },

  /**
   * Apply validation rule
   */
  applyRule(value, rule) {
    if (rule.type === 'required') {
      if (!this.isNotEmpty(value)) {
        return { valid: false, error: rule.message || 'This field is required' };
      }
    }
    if (rule.type === 'email') {
      if (!this.isValidEmail(value)) {
        return { valid: false, error: rule.message || 'Please enter a valid email' };
      }
    }
    if (rule.type === 'phone') {
      if (!this.isValidPhone(value)) {
        return { valid: false, error: rule.message || 'Please enter a valid phone number' };
      }
    }
    if (rule.type === 'password') {
      if (!this.isStrongPassword(value)) {
        return { valid: false, error: rule.message || 'Password must contain uppercase, lowercase, number, and special character' };
      }
    }
    if (rule.type === 'minLength') {
      if (value.length < rule.value) {
        return { valid: false, error: rule.message || `Minimum ${rule.value} characters required` };
      }
    }
    if (rule.type === 'maxLength') {
      if (value.length > rule.value) {
        return { valid: false, error: rule.message || `Maximum ${rule.value} characters allowed` };
      }
    }
    if (rule.type === 'dob') {
      const dobResult = this.isValidDOB(value);
      if (!dobResult.valid) {
        return { valid: false, error: dobResult.error };
      }
    }
    if (rule.type === 'grade') {
      if (!this.isValidGrade(value)) {
        return { valid: false, error: rule.message || 'Grade must be between 0-100' };
      }
    }
    if (rule.type === 'custom') {
      const result = rule.validator(value);
      if (!result) {
        return { valid: false, error: rule.message || 'Validation failed' };
      }
    }

    return { valid: true };
  },

  /**
   * Display validation errors on form
   */
  displayErrors(form, errors) {
    // Clear previous error displays
    form.querySelectorAll('.error-message').forEach(el => el.remove());
    form.querySelectorAll('.form-group').forEach(el => el.classList.remove('error'));

    // Display new errors
    for (const [field, message] of Object.entries(errors)) {
      const input = form.querySelector(`[name="${field}"], #${field}`);
      if (input) {
        const formGroup = input.closest('.form-group');
        if (formGroup) {
          formGroup.classList.add('error');
          const errorEl = document.createElement('div');
          errorEl.className = 'error-message';
          errorEl.textContent = message;
          formGroup.appendChild(errorEl);
        }
      }
    }
  },

  /**
   * Clear all errors from form
   */
  clearErrors(form) {
    form.querySelectorAll('.error-message').forEach(el => el.remove());
    form.querySelectorAll('.form-group').forEach(el => el.classList.remove('error'));
  }
};

// Add error styling
const style = document.createElement('style');
style.textContent = `
  .form-group.error input,
  .form-group.error select,
  .form-group.error textarea {
    border-color: #ef4444 !important;
    background-color: rgba(239, 68, 68, 0.05);
  }
  
  .error-message {
    color: #ef4444;
    font-size: 12px;
    margin-top: 4px;
    display: block;
  }
`;
if (document.head) document.head.appendChild(style);
