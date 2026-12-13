import Link from "next/link";

export default function SupportPage() {
  return (
    <main style={{ padding: 32, maxWidth: 720, margin: "0 auto" }}>
      <h1>Support</h1>
      <p style={{ marginTop: 12 }}>
        Need help with a call, a payment or your account? Email
        support@buyaminute.com.
      </p>
      <ul style={{ marginTop: 16, lineHeight: 1.6 }}>
        <li>Write from the email address on your account.</li>
        <li>For a call or a payment, include the date and the amount.</li>
        <li>For a deposit or a withdrawal, include the TRON transaction ID.</li>
        <li>Never send your password or a wallet recovery phrase.</li>
      </ul>
      <p style={{ marginTop: 16 }}>
        See also our <Link href="/terms">Terms of Service</Link> and{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </main>
  );
}
