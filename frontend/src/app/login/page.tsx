import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Masuk | mise" };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <AuthForm mode="login" error={error} />;
}