
import {
  json,
  method,
  userFromRequest
} from "../lib/server.js";

const platforms = [
  "facebook",
  "pinterest",
  "reddit",
  "linkedin",
  "x",
  "instagram",
  "telegram",
  "whatsapp",
  "tumblr",
  "threads"
];

export default async function handler(req, res) {
  if (!method(req, res, ["GET"])) return;

  const user = await userFromRequest(req);

  if (!user) {
    return json(res, 401, {
      error: "Please sign in first"
    });
  }

  return json(res, 200, {
    platforms: platforms.map(platform => ({
      name: platform,
      connected: false,
      status: "not_configured",
      mode: "official_api_required"
    }))
  });
}
