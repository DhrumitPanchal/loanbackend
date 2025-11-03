import passport from "passport";

const authenticate = (req, res, next) => {
  // Normalize token sources so passport-jwt receives a clean 'Bearer <token>' header.
  // Some clients send the token in a cookie or with surrounding quotes which causes
  // the jwt library to report 'jwt malformed'. Prefer Authorization header, but
  // if absent, copy/normalize the accessToken cookie into it.
  try {
    const incomingAuth = req.headers && req.headers.authorization;
    const cookieToken = req.cookies && req.cookies.accessToken;

    if (!incomingAuth && cookieToken) {
      const raw =
        typeof cookieToken === "string"
          ? cookieToken.replace(/^"(.*)"$/, "$1").replace(/^Bearer\s+/i, "")
          : cookieToken;
      if (raw) {
        req.headers = req.headers || {};
        req.headers.authorization = `Bearer ${raw}`;
        // eslint-disable-next-line no-console
        console.debug(
          "Normalized accessToken cookie into Authorization header"
        );
      }
    } else if (incomingAuth) {
      // Strip surrounding quotes and normalize spacing
      const fixed =
        typeof incomingAuth === "string"
          ? incomingAuth
              .replace(/^"(.*)"$/, "$1")
              .replace(/\s+/g, " ")
              .trim()
          : incomingAuth;
      req.headers.authorization = fixed;
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn("Token normalization failed:", e && e.message);
  }

  // Safe debug: log authorization header length and a masked preview (don't log full token)
  try {
    const auth = req.headers && req.headers.authorization;
    if (auth && typeof auth === "string") {
      const len = auth.length;
      const preview = `${auth.slice(0, 10)}...${auth.slice(-10)}`;
      // eslint-disable-next-line no-console
      console.debug(`Authorization header length=${len}, preview=${preview}`);
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.debug("Failed to print auth header preview", e && e.message);
  }

  passport.authenticate("jwt", (err, user, info) => {
    console.log("user is ==> ", user);
    if (err) return next(err);

    if (!user) {
      // Check for token presence in Authorization header or accessToken cookie
      const authHeader = req.headers && req.headers.authorization;
      const cookieToken =
        req.headers.accessToken && req.headers["x-access-token"];

      console.log("authHeader:", authHeader);
      console.log("cookieToken:", cookieToken);

      if (!authHeader && !cookieToken) {
        return res
          .status(401)
          .json({ message: "Unauthorized: no token provided" });
      }

      // Log passport info on server for debugging, but don't expose internal errors to clients
      if (info && info.message) {
        // eslint-disable-next-line no-console
        console.warn(`JWT auth failed: ${info.message}`);
      }

      return res
        .status(401)
        .json({ message: "Unauthorized: invalid or expired token" });
    }

    req.user = user;
    next();
  })(req, res, next);
};

export { authenticate };
