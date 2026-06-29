/**
 * Notification & Error Handling Module
 * Provides unified notification system across the application
 */

const NOTIFY = {
  TYPES: {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info'
  },

  DURATIONS: {
    SHORT: 2500,
    MEDIUM: 4000,
    LONG: 6000,
    PERMANENT: 0
  },

  /**
   * Show notification/toast message
   */
  show(message, type = 'info', duration = 4000) {
    const container = this.getOrCreateContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast-alert toast-${type}`;
    
    const icon = this.getIcon(type);
    toast.innerHTML = `
      <div class="notification-content">
        <i class="notification-icon ${icon}"></i>
        <div class="notification-message">${this.escapeHtml(message)}</div>
      </div>
      <button class="notification-close" aria-label="Close notification">
        <i class="fa-solid fa-times"></i>
      </button>
    `;

    container.appendChild(toast);

    // Add animation
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove notification
    const close = () => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    };

    toast.querySelector('.notification-close').addEventListener('click', close);

    if (duration > 0) {
      setTimeout(close, duration);
    }

    return toast;
  },

  /**
   * Show success notification
   */
  success(message, duration = 2500) {
    return this.show(message, this.TYPES.SUCCESS, duration);
  },

  /**
   * Show error notification
   */
  error(message, duration = 4000) {
    console.error(message);
    return this.show(message, this.TYPES.ERROR, duration);
  },

  /**
   * Show warning notification
   */
  warning(message, duration = 4000) {
    console.warn(message);
    return this.show(message, this.TYPES.WARNING, duration);
  },

  /**
   * Show info notification
   */
  info(message, duration = 4000) {
    return this.show(message, this.TYPES.INFO, duration);
  },

  /**
   * Show confirmation dialog
   */
  confirm(title, message, options = {}) {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="confirm-modal">
          <div class="modal-header">
            <h3>${this.escapeHtml(title)}</h3>
          </div>
          <div class="modal-body">
            <p>${this.escapeHtml(message)}</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" id="confirm-cancel">
              ${options.cancelText || 'Cancel'}
            </button>
            <button class="btn btn-danger" id="confirm-ok">
              ${options.confirmText || 'Confirm'}
            </button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      modal.querySelector('#confirm-cancel').addEventListener('click', () => {
        modal.remove();
        resolve(false);
      });

      modal.querySelector('#confirm-ok').addEventListener('click', () => {
        modal.remove();
        resolve(true);
      });

      // Close on background click
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.remove();
          resolve(false);
        }
      });

      // Close on Escape key
      const handleEscape = (e) => {
        if (e.key === 'Escape') {
          document.removeEventListener('keydown', handleEscape);
          modal.remove();
          resolve(false);
        }
      };
      document.addEventListener('keydown', handleEscape);
    });
  },

  /**
   * Show alert dialog
   */
  alert(title, message) {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="alert-modal">
          <div class="modal-header">
            <h3>${this.escapeHtml(title)}</h3>
          </div>
          <div class="modal-body">
            <p>${this.escapeHtml(message)}</p>
          </div>
          <div class="modal-footer">
            <button class="btn btn-primary" id="alert-ok">OK</button>
          </div>
        </div>
      `;

      document.body.appendChild(modal);

      const handleClose = () => {
        modal.remove();
        resolve();
      };

      modal.querySelector('#alert-ok').addEventListener('click', handleClose);
      
      const handleEscape = (e) => {
        if (e.key === 'Escape') {
          document.removeEventListener('keydown', handleEscape);
          handleClose();
        }
      };
      document.addEventListener('keydown', handleEscape);
    });
  },

  /**
   * Get notification container
   */
  getOrCreateContainer() {
    let container = document.getElementById('notification-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'notification-container';
      container.className = 'notification-container';
      document.body.appendChild(container);
    }
    return container;
  },

  /**
   * Get icon for notification type
   */
  getIcon(type) {
    const icons = {
      success: 'fa-solid fa-check-circle',
      error: 'fa-solid fa-exclamation-circle',
      warning: 'fa-solid fa-warning',
      info: 'fa-solid fa-info-circle'
    };
    return icons[type] || icons.info;
  },

  /**
   * Escape HTML to prevent XSS
   */
  escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
};

// Add notification styles
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
  .notification-container {
    position: fixed;
    top: 100px;
    right: 20px;
    z-index: 2000;
    max-width: 400px;
  }

  .notification {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
    margin-bottom: 10px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    background: white;
    border-left: 4px solid;
    opacity: 0;
    transform: translateX(400px);
    transition: all 0.3s ease;
    animation: slideIn 0.3s ease forwards;
  }

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(400px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  .notification.show {
    opacity: 1;
    transform: translateX(0);
  }

  .notification-success {
    border-left-color: #22c55e;
    background: #f0fdf4;
  }

  .notification-error {
    border-left-color: #ef4444;
    background: #fef2f2;
  }

  .notification-warning {
    border-left-color: #f59e0b;
    background: #fffbeb;
  }

  .notification-info {
    border-left-color: #3b82f6;
    background: #eff6ff;
  }

  .notification-content {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    flex: 1;
  }

  .notification-icon {
    font-size: 20px;
    margin-top: 2px;
    flex-shrink: 0;
  }

  .notification-success .notification-icon { color: #22c55e; }
  .notification-error .notification-icon { color: #ef4444; }
  .notification-warning .notification-icon { color: #f59e0b; }
  .notification-info .notification-icon { color: #3b82f6; }

  .notification-message {
    font-size: 14px;
    color: #1f2937;
    line-height: 1.4;
  }

  .notification-close {
    background: none;
    border: none;
    color: #6b7280;
    cursor: pointer;
    padding: 0;
    font-size: 18px;
    flex-shrink: 0;
  }

  .notification-close:hover {
    color: #1f2937;
  }

  /* Modal Overlay */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 3000;
  }

  .confirm-modal,
  .alert-modal {
    background: white;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    max-width: 400px;
    width: 90%;
    overflow: hidden;
  }

  .modal-header {
    padding: 20px;
    border-bottom: 1px solid #e5e7eb;
  }

  .modal-header h3 {
    margin: 0;
    font-size: 18px;
    color: #1f2937;
  }

  .modal-body {
    padding: 20px;
    color: #6b7280;
    font-size: 14px;
    line-height: 1.6;
  }

  .modal-footer {
    padding: 16px 20px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    gap: 10px;
    justify-content: flex-end;
  }

  .btn {
    padding: 8px 16px;
    border: none;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .btn-primary {
    background: #3b82f6;
    color: white;
  }

  .btn-primary:hover {
    background: #2563eb;
  }

  .btn-secondary {
    background: #e5e7eb;
    color: #1f2937;
  }

  .btn-secondary:hover {
    background: #d1d5db;
  }

  .btn-danger {
    background: #ef4444;
    color: white;
  }

  .btn-danger:hover {
    background: #dc2626;
  }

  @media (max-width: 600px) {
    .notification-container {
      left: 10px;
      right: 10px;
      max-width: none;
      top: 80px;
    }
  }
`;
if (document.head) document.head.appendChild(notificationStyle);
