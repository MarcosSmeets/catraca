import { getTranslations } from "@/lib/i18n-server";
import MainLayout from "@/components/features/MainLayout";

export async function generateMetadata() {
  const { m } = await getTranslations();
  return { title: `${m.content.termsTitle} — Catraca` };
}

export default async function TermosPage() {
  const { m } = await getTranslations();
  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <p className="text-xs font-body uppercase tracking-widest text-on-surface/40 mb-1">
            Legal
          </p>
          <h1 className="font-display font-black text-3xl md:text-4xl text-on-surface tracking-tight uppercase">
            {m.ui.termosDeUso}
          </h1>
          <p className="text-sm font-body text-on-surface/40 mt-2">
            {m.content.lastUpdated}
          </p>
        </div>

        <div className="prose prose-sm max-w-none font-body text-on-surface/80 leading-relaxed space-y-8">
          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.terms1Title}
            </h2>
            <p>
              {m.content.terms1Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.terms2Title}
            </h2>
            <p>
              {m.content.terms2Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.terms3Title}
            </h2>
            <p>
              {m.content.terms3Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.terms4Title}
            </h2>
            <p>
              {m.content.terms4Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.terms5Title}
            </h2>
            <p>
              {m.content.terms5Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.terms6Title}
            </h2>
            <p>
              {m.content.terms6Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              7. Contato
            </h2>
            <p>
              {m.content.contactByEmail}{" "}
              <a href="mailto:suporte@catraca.com.br" className="text-accent hover:underline">
                {m.ui.suporteCatracaComBr}
              </a>.
            </p>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
