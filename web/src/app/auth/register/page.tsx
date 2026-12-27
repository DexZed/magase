"use client";

import { signUp } from "@/lib/auth";
import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";


type Props = {}

function RegisterPage({ }: Props) {
    const { pending } = useFormStatus();
    const [state, action] = useActionState(signUp, undefined)
    return (
        <main className="min-h-screen flex flex-col justify-center items-center m-5 gap-5">
            <h1>Register Page</h1>
            <form className=" m-5 p-5 border border-[#828282] shadow-2xl rounded" action={action}>
                <fieldset className="fieldset">
                    <legend className="fieldset-legend">Sign Up</legend>
                    {state?.message && (
                        <p className="label text-red-500">{state.message}</p>
                    )}
                    <label className="label" >Name</label>
                    <input name="name" type="text" className="input" placeholder="Name goes here" />
                    {state?.error?.name && (
                        <p className="label text-red-500">{state.error.name}</p>
                    )}
                    <label className="label" >Email</label>
                    <input name="email" type="email" className="input" placeholder="Your email" />
                    {state?.error?.email && (
                        <p className="label text-red-500">{state.error.email}</p>
                    )}
                    <label className="label" >Password</label>
                    <input name="password" type='password' className="input" placeholder="Use a strong password" />
                    {state?.error?.password && (
                        <div className="label text-red-500 items-start flex flex-col">
                            <p className="justify-start">Password must:</p>
                            <ul>
                                {state.error.password.map((error) => (
                                    <li key={error}>{error}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <label className="label" >Role</label>
                    <select name="role" defaultValue="student" className="select">
                        <option disabled={true}>Role</option>
                        <option value="admin">Admin</option>
                        <option value="teacher">Teacher</option>
                        <option value="student">Student</option>
                    </select>
                    <button type="submit" className="btn btn-sm bg-[#C0C0C0] text-black hover:bg-[#E0E0E0] mt-2"> {pending ? "Submitting..." : "Sign Up"}</button>
                    <span className="divider"></span>
                    <p>Already have an account? <Link className="link" href="/auth/login">Login</Link></p>
                </fieldset>
            </form>

        </main>
    )
}

export default RegisterPage