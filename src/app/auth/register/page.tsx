import { RegisterForm } from "./register-form";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; r?: string }>;
}) {
  const { ref, r } = await searchParams;
  return <RegisterForm refCode={ref ?? ""} resellerSlug={r ?? ""} />;
}
