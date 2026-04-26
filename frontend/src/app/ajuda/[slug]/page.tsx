"use client";

import React from "react";
import Link from "next/link";
import MainLayout from "@/components/features/MainLayout";

const ARTICLES: Record<string, { title: string; category: string; body: string[] }> = {
  "como-comprar": {
    title: "Como comprar um ingresso",
    category: "Compra",
    body: [
      "Encontre o jogo pela busca ou pela home, clique em Comprar e escolha seu assento no mapa.",
      "Complete seus dados (CPF obrigatório para meia-entrada), escolha o cartão de crédito ou débito e finalize.",
      "Seu ingresso fica disponível imediatamente em Meus ingressos com o QR Code.",
    ],
  },
  "revenda-funciona": {
    title: "Como funciona a revenda",
    category: "Revenda",
    body: [
      "Você pode revender um ingresso que já comprou a qualquer momento, respeitando o teto de preço definido pelo clube.",
      "Assim que alguém compra, o valor é repassado pra você descontando uma taxa de operação.",
      "O ingresso é automaticamente invalidado no seu app e emitido no nome do novo comprador.",
    ],
  },
  reembolso: {
    title: "Como solicitar reembolso",
    category: "Reembolso",
    body: [
      "Acesse o pedido em Meus pedidos e clique em Solicitar reembolso.",
      "Informe o motivo e, se houver, anexe uma evidência.",
      "A análise leva até 72h úteis. Aprovado, o estorno aparece no cartão em até 10 dias.",
    ],
  },
  "transferir-ingresso": {
    title: "Transferir ingresso para amigo",
    category: "Ingresso",
    body: [
      "Abra o ingresso e toque em Transferir.",
      "Envie por e-mail, telefone ou copie um link para compartilhar no WhatsApp.",
      "Quando o amigo aceita, o QR antigo é invalidado e um novo é emitido no nome dele.",
    ],
  },
  "meia-entrada": {
    title: "Meia-entrada e dependentes",
    category: "Compra",
    body: [
      "A meia-entrada é garantida por lei e é validada pelo CPF cadastrado.",
      "Se você vai levar um filho, idoso ou alguém que tenha direito, cadastre como dependente no seu perfil.",
      "Na portaria pode ser exigido o documento original.",
    ],
  },
  "qr-nao-funciona": {
    title: "QR não está funcionando na portaria",
    category: "Ingresso",
    body: [
      "Primeiro verifique se o brilho está no máximo e a tela está limpa.",
      "Se o leitor indicar ingresso cancelado, pode ser que você tenha ativado a revenda. Cancele o anúncio e tente novamente.",
      "Persistindo o problema, procure a bilheteria com seu CPF e documento.",
    ],
  },
};

interface Props {
  params: Promise<{ slug: string }>;
}

export default function AjudaArticlePage({ params }: Props) {
  const { slug } = React.use(params);
  const article = ARTICLES[slug];

  if (!article) {
    return (
      <MainLayout>
        <div style={{ padding: 48, textAlign: "center" }}>
          <h1>Artigo não encontrado</h1>
          <Link href="/ajuda">← Voltar à central</Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <article style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px 96px" }}>
        <Link href="/ajuda" style={{ fontSize: 12, color: "var(--fg-2)" }}>
          ← Central de ajuda
        </Link>
        <div className="t-eyebrow" style={{ color: "var(--brand-magenta)", marginTop: 20 }}>
          {article.category}
        </div>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(36px, 5vw, 56px)",
            textTransform: "uppercase",
            letterSpacing: "0.02em",
            fontWeight: 500,
            margin: "8px 0 24px",
            lineHeight: 0.95,
          }}
        >
          {article.title}
        </h1>
        {article.body.map((p, i) => (
          <p
            key={i}
            style={{
              color: "var(--fg-1)",
              fontSize: 15,
              lineHeight: 1.7,
              marginBottom: 16,
            }}
          >
            {p}
          </p>
        ))}
      </article>
    </MainLayout>
  );
}
