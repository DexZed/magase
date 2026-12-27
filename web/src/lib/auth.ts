import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { DEV_MODE, BACKEND_URL_LOCAL, BACKEND_URL_LIVE, SERVER_URL } from "./constants";



export const authClient = createAuthClient({
  baseURL: SERVER_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    inferAdditionalFields({
      user: {
        role: {
          type: ["student", "teacher", "admin"],
          required: true,
          defaultValue: "student",
          input: true, // Allow role to be set during registration
        },
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
