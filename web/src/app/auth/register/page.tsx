"use client";
import { authClient, signUp } from "@/lib/auth";
import { showErrorAlert, showSuccessAlert } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import z from "zod";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { FRONTEND_URL } from "@/lib/constants";

const signUpSchema = z.object({
    name: z.string().min(2, "Name is required"),
    email: z.string("Invalid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    role: z.enum(["admin", "teacher", "student"]).default("student").optional(),
});
type SignUpSchema = z.infer<typeof signUpSchema>;

function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false);
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<SignUpSchema>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            role: "student",
        },
    });

    const router = useRouter();
    const submitHandler = async (data: SignUpSchema) => {
        console.log(data)
        await signUp.email(
            {
                name: data.name,
                email: data.email,
                password: data.password,
                role: data.role as "admin" | "teacher" | "student",
            },
            {
                onSuccess: () => {
                    showSuccessAlert(
                        "User created successfully",
                        "You can now login to your account",
                    );
                    router.push("/login");
                },
                onError: (error) => {
                    showErrorAlert("Error creating user", String(error?.error?.message));
                    console.error(
                        "Error in Signup ",
                        error?.error?.message || "Something went wrong",
                    );
                },
            },
        );
    };
    const onInvalid = (error: typeof errors) => {
        console.log("Validation errors:", error);
    };

    async function googleSignUp() {
        await authClient.signIn.social({
            provider: "google", // or any other provider id,
            callbackURL: `${FRONTEND_URL}/dashboard`,
        })
    }

    return (
        <main className="min-h-screen flex flex-col justify-center items-center m-5 gap-5">
            <h1>Register Page</h1>
            <form className="w-96 m-5 p-5 border border-[#828282] shadow-2xl rounded" onSubmit={handleSubmit(submitHandler, onInvalid)}>
                <fieldset className="fieldset">
                    <legend className="fieldset-legend">Sign Up</legend>
                    <div className="flex  justify-between items-center">
                        <h2>Sign up with Google</h2>
                        <button onClick={googleSignUp} className="btn btn-sm bg-[#C0C0C0] text-black hover:bg-[#E0E0E0] mt-2">Google</button>
                    </div>
                    <div className="divider">OR</div>
                    <div>
                        <h2>With Email</h2>
                    </div>
                    <label className="label" >Name</label>
                    <input {...register('name')} type="text" className="input" placeholder="Name goes here" />
                    {errors?.name && (
                        <p className="label text-red-500">{errors.name.message}</p>
                    )}
                    <label className="label" >Email</label>
                    <input {...register('email')} name="email" type="email" className="input" placeholder="Your email" />
                    {errors?.email && (
                        <p className="label text-red-500">{errors.email.message}</p>
                    )}
                    <label className="label" >Password</label>
                    <label className="input">

                        <input {...register('password')} type={showPassword ? "text" : "password"} className="grow" placeholder="Use a strong password" />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}

                        >
                            {showPassword ? (
                                <EyeOff size={20} />
                            ) : (
                                <Eye size={20} />
                            )}
                        </button>
                    </label>
                    {errors?.password && (
                        <p className="label text-red-500">{errors.password.message}</p>
                    )}
                    <label className="label" >Role</label>
                    <select name="role" defaultValue="student" className="select">
                        <option disabled={true}>Role</option>
                        <option value="admin">Admin</option>
                        <option value="teacher">Teacher</option>
                        <option value="student">Student</option>
                    </select>
                    <button type="submit" className="btn btn-sm bg-[#C0C0C0] text-black hover:bg-[#E0E0E0] mt-2"> {isSubmitting ? "Submitting..." : "Sign Up"}</button>
                    <span className="divider"></span>
                    <p>Already have an account? <Link className="link" href="/auth/login">Login</Link></p>
                </fieldset>
            </form>

        </main>
    )
}

export default RegisterPage