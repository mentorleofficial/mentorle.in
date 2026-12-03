import { AccountBand } from "@/components/account/AccountBand";
import { MyOrders } from "@/components/orders/MyOrders";
import { ordersCopy } from "@/data/books";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  path: "/orders",
  title: ordersCopy.title,
  noindex: true,
});

// The band is static; orders are read in the browser for the signed-in student.
export default function OrdersPage() {
  return (
    <>
      <AccountBand id="orders-title" eyebrow={ordersCopy.eyebrow} title={ordersCopy.title} subtitle={ordersCopy.subtitle} />
      <section className="bg-surface py-14 md:py-20 lg:py-24">
        <div className="container-page">
          <MyOrders />
        </div>
      </section>
    </>
  );
}
