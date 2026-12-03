import { AccountBand } from "@/components/account/AccountBand";
import { AccountSettings } from "@/components/account/AccountSettings";
import { accountCopy } from "@/data/account";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/account",
  title: accountCopy.title,
  noindex: true,
});

// The band is static; the forms load in the browser for the signed-in mentee.
export default function AccountPage() {
  return (
    <>
      <AccountBand id="account-title" eyebrow={accountCopy.eyebrow} title={accountCopy.title} subtitle={accountCopy.subtitle} />
      <section className="bg-surface py-14 md:py-20 lg:py-24">
        <div className="container-page">
          <AccountSettings />
        </div>
      </section>
    </>
  );
}
