"use server";
import { BACKEND_URL_LOCAL, BACKEND_URL_LIVE, DEV_MODE } from "./constants"; import { redirect } from "next/navigation";
import { FormState, SignupFormSchema } from "./type";



const BACKEND_URL = DEV_MODE ? BACKEND_URL_LOCAL : BACKEND_URL_LIVE;


export async function signUp(
    state: FormState,
    formData: FormData
): Promise<FormState> {
    const validationFields = SignupFormSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
    });

    if (!validationFields.success) {
        return {
            error: validationFields.error.flatten().fieldErrors,
        };
    }

    try {
        const response = await fetch(
            `${BACKEND_URL}/auth/signup`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(validationFields.data),
            }
        );

        if (response.ok) {
            redirect("/auth/signin");
        }

        return {
            message:
                response.status === 409
                    ? "The user already exists!"
                    : `Signup failed: ${response.status} ${response.statusText}`,
        };

    } catch (error) {
        console.error("Signup request failed:", error);

        return {
            message: "Unable to connect to the server. Please try again.",
        };
    }
}
