import { SignJWT } from "jose";
import { JWT_SECRET } from "./getJwtSecret.js";

/**
 * Generate a JWT token
 * @param {Object} payload - Data to embed in the token
 * @param {string} expiresIn - The expiration time (e.g. "15min", "1h", "7d")
 */

export const generateToken = async (payload, expiresIn = "15min") => {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiresIn)
    .sign(JWT_SECRET);
};
