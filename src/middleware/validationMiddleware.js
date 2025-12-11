// Input validation middleware
const validateSignup = (req, res, next) => {
  const { email, password, first_name, last_name, phone } = req.body;
  
  // Check if required fields exist
  if (!email || !password) {
    return res.status(400).json({
      status: 'error',
      message: 'Email and password are required'
    });
  }
  
  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide a valid email address'
    });
  }
  
  // Password validation (min 6 characters)
  if (password.length < 6) {
    return res.status(400).json({
      status: 'error',
      message: 'Password must be at least 6 characters long'
    });
  }
  
   // Firstname & lastname validations:
  if (!first_name || !last_name) {
    return res.status(400).json({
      status: 'error',
      message: 'First name and last name are required' 
    });
  }

  // Phone validation (optional)
  if (phone && !/^[\+]?[1-9][\d]{0,15}$/.test(phone.replace(/[\s\-\(\)]/g, ''))) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide a valid phone number' 
    });
  }

   // Name length validation
  if (first_name.length < 2 || last_name.length < 2) {
    return res.status(400).json({
      status: 'error',
      message: 'Names must be at least 2 characters long' 
    });
  }

  next();
};

const validateSignin = (req, res, next) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({
      status: 'error',
      message: 'Email and password are required'
    });
  }
  
  next();
};

module.exports = {
  validateSignup,
  validateSignin
};