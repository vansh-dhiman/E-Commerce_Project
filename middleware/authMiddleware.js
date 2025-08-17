import jwt from "jsonwebtoken";

export function verifyToken(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1] || null;

  if (!token) {
    return res.status(401).send("Access Denied! Please login first.");
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // user info save kar diya
    next(); // proceed to next middleware/route
  } catch (err) {
    return res.status(401).send("Invalid or expired token. Please login again.");
  }
}
