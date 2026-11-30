import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/profile";
import { getResellerProfile } from "@/services/reseller";
import { BackLink } from "../back-link";
import { ShopForm } from "./shop-form";

export const metadata = { title: "Personnaliser ma boutique" };

export default async function CustomizePage() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const reseller = await getResellerProfile(profile.id);
  if (!reseller?.isReseller) redirect("/dashboard/revendeur");

  return (
    <div className="flex flex-col gap-6">
      <BackLink />
      <h1 className="font-display text-2xl font-bold tracking-tight">Personnaliser ma boutique</h1>
      <section className="rounded-2xl border border-brume bg-white p-5">
        <ShopForm shop={reseller.shop} />
      </section>
    </div>
  );
}
