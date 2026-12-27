import { cookies } from "next/headers";
import { SERVER_URL } from "./constants";

export async function getSession() {
    const cookieStore = await cookies();

    const response = await fetch(
        `${SERVER_URL}/api/auth/get-session`,
        {
            method: "GET",
            headers: {
                Cookie: cookieStore.toString(),
            },
            cache: "no-store",
        }
    );

    if (!response.ok) {
        return null;
    }

    return response.json();
}