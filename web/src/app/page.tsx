
import Link from "next/link";

export default function Home() {
  return (
    <section>
      <div className="hero bg-base-200 min-h-screen">
        <div className="hero-content text-center">
          <div className="max-w-md">
            <h1 className="text-5xl font-bold">Hello there</h1>
            <p className="py-6">
              Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda excepturi exercitationem
              quasi. In deleniti eaque aut repudiandae et a id nisi.
            </p>
            <Link href="/auth/register" className="btn bg-[#C0C0C0] text-black hover:bg-[#E0E0E0]">Get Started</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
