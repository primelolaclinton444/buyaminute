import Link from "next/link";

export default function NewOfferPage() {
  return (
    <main style={{ padding: 32, maxWidth: 720, margin: "0 auto" }}>
      <h1>Create a call offer</h1>
      <p style={{ marginTop: 12 }}>
        Paid call offers are not open yet. They open at launch. Until then, you
        can call people who are already on BuyAMinute.
      </p>
      <p style={{ marginTop: 16 }}>
        <Link href="/browse">Browse who is live</Link>
      </p>
    </main>
  );
}
