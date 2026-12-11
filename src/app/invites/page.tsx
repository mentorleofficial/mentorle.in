import { AccountBand } from "@/components/account/AccountBand";
import { MyInvites } from "@/components/invites/MyInvites";
import { invitesCopy } from "@/data/invites";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/invites",
  title: invitesCopy.title,
  noindex: true,
});

// The band is static; the invitations are read in the browser for the signed-in mentee.
export default function InvitesPage() {
  return (
    <>
      <AccountBand id="invites-title" eyebrow={invitesCopy.eyebrow} title={invitesCopy.title} subtitle={invitesCopy.subtitle} />
      <section className="bg-surface py-14 md:py-20 lg:py-24">
        <div className="container-page">
          <MyInvites />
        </div>
      </section>
    </>
  );
}
