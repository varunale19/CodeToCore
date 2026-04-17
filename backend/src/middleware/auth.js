require('dotenv').config();
const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  const header = req.headers.authorization;
  console.log("Auth middleware - Authorization header:", header);
  
  if (!header || !header.startsWith("Bearer ")) {
    console.log("Auth middleware - No valid Bearer token found");
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = header.split(" ")[1];
  console.log("Auth middleware - Token extracted:", token.substring(0, 20) + "...");
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Auth middleware - Token decoded successfully:", decoded);
    console.log("Auth middleware - User attempting to access:", req.path);
    req.user = decoded;
    return next();
  } catch (error) {
    console.log("Auth middleware - Token verification failed:", error.message);
    console.log("Auth middleware - JWT_SECRET used:", process.env.JWT_SECRET);
    return res.status(401).json({ message: "Invalid token" });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: "Forbidden" });
    }
    return next();
  };
}

module.exports = { auth, requireRole };
