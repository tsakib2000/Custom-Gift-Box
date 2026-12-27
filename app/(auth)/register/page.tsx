import Link from "next/link";
import AuthShell from "@/Components/auth/AuthShell";
import SignInPanel from "@/Components/auth/SignInPanel";

export const metadata = {
  title: "Create Account — Box & tale",
  description: "Create your Box & tale account",
};

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { next, error } = await searchParams;
  const returnTo = typeof next === "string" ? next : undefined;

  return (
    <AuthShell
      title="Create your account"
      subtitle="Save your gift boxes, revisit past orders, and get early access to seasonal collections."
      quote={{
        text: "A gift is not a thing you give. It is a way of showing care.",
        author: "Box & tale",
      }}
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={{ pathname: "/login", query: returnTo ? { next: returnTo } : {} }}
            className="font-medium text-[#2c2420] underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignInPanel
        label="Create Account"
        next={returnTo}
        error={typeof error === "string" ? error : undefined}
      />
    </AuthShell>
  );
}