/**
 * Role-based access control middleware
 * Usage: authorize('admin'), authorize('teacher','coordinator','supervisor')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}`,
      });
    }
    next();
  };
};

// Convenience helpers
const isAdmin = authorize('admin');
const isTeacher = authorize('teacher', 'coordinator', 'supervisor', 'admin');
const isStudent = authorize('student');
const isStaff = authorize('teacher', 'coordinator', 'supervisor', 'admin');

module.exports = { authorize, isAdmin, isTeacher, isStudent, isStaff };
