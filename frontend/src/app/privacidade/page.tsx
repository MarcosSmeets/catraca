import { getTranslations } from "@/lib/i18n-server";
import MainLayout from "@/components/features/MainLayout";

export async function generateMetadata() {
  const { m } = await getTranslations();
  return { title: m.content.privacyMetaTitle };
}

export default async function PrivacidadePage() {
  const { m } = await getTranslations();
  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-6 py-12">
        <div className="mb-10">
          <p className="text-xs font-body uppercase tracking-widest text-on-surface/40 mb-1">
            Legal
          </p>
          <h1 className="font-display font-black text-3xl md:text-4xl text-on-surface tracking-tight uppercase">
            {m.content.privacyTitle}
          </h1>
          <p className="text-sm font-body text-on-surface/40 mt-2">
            {m.content.lastUpdated}
          </p>
        </div>

        <div className="prose prose-sm max-w-none font-body text-on-surface/80 leading-relaxed space-y-8">
          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.ui.k1DadosColetados}
            </h2>
            <p>{m.content.privacy1Intro}</p>
            <ul className="list-disc list-inside space-y-1 mt-2 text-on-surface/70">
              <li>{m.content.privacy1ItemIdentity}</li>
              <li>{m.content.privacy1ItemPayment}</li>
              <li>{m.content.privacy1ItemUsage}</li>
              <li>{m.content.privacy1ItemTechnical}</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.ui.k2UsoDosDados}
            </h2>
            <p>{m.content.privacy2Intro}</p>
            <ul className="list-disc list-inside space-y-1 mt-2 text-on-surface/70">
              <li>{m.content.privacy2ItemOrders}</li>
              <li>{m.content.privacy2ItemComms}</li>
              <li>{m.content.privacy2ItemPersonalize}</li>
              <li>{m.content.privacy2ItemLegal}</li>
              <li>{m.content.privacy2ItemFraud}</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.ui.k3CompartilhamentoDeDados}
            </h2>
            <p>
              {m.content.privacy3Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.privacy4Title}
            </h2>
            <p>
              {m.content.privacy4Intro}
            </p>
            <ul className="list-disc list-inside space-y-1 mt-2 text-on-surface/70">
              <li>{m.content.privacy4ItemAccess}</li>
              <li>{m.content.privacy4ItemPortability}</li>
              <li>{m.ui.revogarOConsentimentoParaTratamento}</li>
              <li>{m.ui.oporSeAoTratamentoDe}</li>
            </ul>
            <p className="mt-3">
              {m.ui.paraExercerEstesDireitosEntre}{" "}
              <a href="mailto:privacidade@catraca.com.br" className="text-accent hover:underline">
                privacidade@catraca.com.br
              </a>.
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              {m.content.privacy5Title}
            </h2>
            <p>
              {m.content.privacy5Body}
            </p>
          </section>

          <section>
            <h2 className="font-display font-bold text-lg text-on-surface tracking-tight mb-3">
              6. Contato — DPO
            </h2>
            <p>
              {m.content.dpoContact}{" "}
              <a href="mailto:dpo@catraca.com.br" className="text-accent hover:underline">
                dpo@catraca.com.br
              </a>.
            </p>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
