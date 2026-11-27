// Kinde's auth endpoints live here: /api/auth/login, /api/auth/register,
// /api/auth/logout and /api/auth/kinde_callback (where Kinde sends the user
// back after they sign in). The SDK expects this exact file location.
import { handleAuth } from "@kinde-oss/kinde-auth-nextjs/server";

export const GET = handleAuth();
