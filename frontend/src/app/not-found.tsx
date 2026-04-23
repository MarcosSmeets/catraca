import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";
import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <MainLayout>
      <div
        style={{
          minHeight: "calc(100vh - 4rem)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "80px 24px",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 480 }}>
          <p className="t-display" style={{ fontSize: 120, color: "var(--bg-4)", margin: "0 0 16px" }}>
            404
          </p>
          <h1 className="t-display" style={{ fontSize: 28, margin: "0 0 12px" }}>
            Página não encontrada
          </h1>
          <p style={{ color: "var(--fg-2)", marginBottom: 32 }}>
            A página que você está procurando não existe ou foi movida.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/">
              <Button>Ir para o início</Button>
            </Link>
            <Link href="/search">
              <Button variant="secondary">Explorar eventos</Button>
            </Link>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
