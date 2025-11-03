import jwt from "jsonwebtoken";

const isTokenExpired = (token) => {
  if (!token) return true;

  // Accept tokens like 'Bearer <token>' and possibly quoted strings
  const rawToken =
    typeof token === "string"
      ? token.replace(/^Bearer\s+/i, "").replace(/^"(.*)"$/, "$1")
      : token;

  console.log("Checking if token is expired:", rawToken);

  const decodedToken = jwt.decode(rawToken);
  const currentTime = Math.floor(Date.now() / 1000);
  console.log("Decoded Token:", decodedToken);

  // If decode failed or exp is missing/invalid, treat token as expired
  if (!decodedToken || typeof decodedToken.exp !== "number") {
    return true;
  }

  return decodedToken.exp < currentTime;
};

export { isTokenExpired };
