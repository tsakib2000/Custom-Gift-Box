import Link from "next/link";
import AuthShell from "@/Components/auth/AuthShell";
import SignInPanel from "@/Components/auth/SignInPanel";

export const metadata = {
  title: "Sign In — Box & tale",
  description: "Sign in to your Box & tale account",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  const returnTo = typeof next === "string" ? next : undefined;

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue curating your perfect gift box."
      quote={{
        text: "The details are not the details. They make the design.",
        author: "Charles Eames",
      }}
      footer={
        <>
          New here?{" "}
          <Link
            href={{ pathname: "/register", query: returnTo ? { next: returnTo } : {} }}
            className="font-medium text-[#2c2420] underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <SignInPanel
        label="Sign In"
        next={returnTo}
        error={typeof error === "string" ? error : undefined}
      />
    </AuthShell>
  );
}