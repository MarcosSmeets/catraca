"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import MainLayout from "@/components/features/MainLayout";
import Icon from "@/components/ui/Icon";
import { formatCurrencyLocale, formatDateLocale, sportLabelLocale } from "@/lib/i18n";
import { useTranslations } from "@/components/i18n/LocaleProvider";
import { type ResaleSort, useResaleListingsMarketplacePage } from "@/lib/resale-api";
import styles from "./resale.module.css";

const COPY = { title: "Revenda verificada", intro: "Ingressos emitidos pela Catraca, com pagamento protegido e um novo QR para quem compra.", search: "Buscar time ou evento", empty: "Nenhum ingresso corresponde aos filtros.", error: "Não foi possível carregar os anúncios.", verified: "Ingresso Catraca verificado" } as const;
const SORTS: Array<[ResaleSort,string]> = [["soonest","Mais próximos"],["price_asc","Menor preço"],["price_desc","Maior preço"],["newest","Mais recentes"]];
const cents = (value: string) => { const n = Number(value.replace(",",".")); return Number.isFinite(n) && n >= 0 ? Math.round(n*100) : undefined; };

export default function RevendaMarketplacePage() {
  const { locale } = useTranslations();
  const en = locale === "en";
  const router=useRouter(), pathname=usePathname(), sp=useSearchParams();
  const page=Math.max(1,Number(sp.get("page"))||1); const sort=(sp.get("sort") as ResaleSort)||"soonest";
  const params={q:sp.get("q")||undefined,sport:sp.get("sport")||undefined,section:sp.get("section")||undefined,minPriceCents:cents(sp.get("min")||""),maxPriceCents:cents(sp.get("max")||""),sort,page,limit:12};
  const {data,isLoading,isFetching,isError,refetch}=useResaleListingsMarketplacePage(params);
  const [form,setForm]=useState({q:sp.get("q")||"",sport:sp.get("sport")||"",section:sp.get("section")||"",min:sp.get("min")||"",max:sp.get("max")||"",sort});
  const [filtersOpen,setFiltersOpen]=useState(false);
  const [priceError,setPriceError]=useState("");
  const activeFilterCount=[sp.get("q"),sp.get("sport"),sp.get("section"),sp.get("min"),sp.get("max"),sp.get("sort")&&sp.get("sort")!=="soonest"].filter(Boolean).length;
  const hasFilters=activeFilterCount>0;
  const totalPages=Math.max(1,Math.ceil((data?.total??0)/(data?.pageSize??12)));
  function navigate(next:Record<string,string|number|undefined>){const q=new URLSearchParams(sp.toString());Object.entries(next).forEach(([k,v])=>v===undefined||v===""?q.delete(k):q.set(k,String(v)));router.push(`${pathname}?${q.toString()}`);}
  function submit(e:React.FormEvent){e.preventDefault();const min=cents(form.min),max=cents(form.max);if((form.min&&min===undefined)||(form.max&&max===undefined)){setPriceError(en?"Enter valid prices using numbers greater than or equal to zero.":"Informe preços válidos, usando apenas números maiores ou iguais a zero.");return;}if(min!=null&&max!=null&&max<min){setPriceError(en?"Maximum price must be greater than or equal to minimum price.":"O preço máximo deve ser maior ou igual ao preço mínimo.");return;}setPriceError("");navigate({...form,page:1});setFiltersOpen(false);}
  function clear(){setForm({q:"",sport:"",section:"",min:"",max:"",sort:"soonest"});setPriceError("");router.push(pathname);}
  return <MainLayout><div className={styles.page}>
    <header className={styles.header}><div><h1>{en?"Verified resale":COPY.title}</h1><p>{en?"Catraca-issued tickets, protected payment, and a new QR code for every buyer.":COPY.intro}</p></div><Link href="/tickets" className="btn btn-primary">{en?"Resell my ticket":"Revender meu ingresso"}</Link></header>
    <div className={styles.inventory}><div className={styles.resultsMeta} aria-live="polite"><strong>{data ? `${data.total} ingresso${data.total===1?"":"s"} disponível${data.total===1?"":"is"}` : "Carregando inventário"}</strong>{isFetching&&!isLoading&&<span>Atualizando…</span>}</div><button className={`btn btn-outline ${styles.filtersToggle}`} type="button" aria-expanded={filtersOpen} aria-controls="resale-filters" onClick={()=>setFiltersOpen(v=>!v)}><Icon.filter size={16} aria-hidden="true"/>Filtros{activeFilterCount>0&&<span className={styles.filterCount}>{activeFilterCount}</span>}</button></div>
    <form id="resale-filters" className={`${styles.filters} ${filtersOpen?styles.filtersOpen:""}`} onSubmit={submit} aria-label="Filtrar ingressos">
      <label className={styles.search}><span>{COPY.search}</span><div><Icon.search size={17} aria-hidden="true"/><input value={form.q} onChange={e=>setForm({...form,q:e.target.value})} placeholder="Ex.: time ou campeonato" /></div></label>
      <label><span>{en?"Sport":"Esporte"}</span><select value={form.sport} onChange={e=>setForm({...form,sport:e.target.value})}><option value="">{en?"All":"Todos"}</option><option value="automobilismo">{sportLabelLocale("automobilismo",locale)}</option></select></label>
      <label><span>Setor</span><input value={form.section} onChange={e=>setForm({...form,section:e.target.value})} placeholder="Ex.: Leste" /></label>
      <label><span>Preço mínimo</span><input inputMode="decimal" aria-invalid={!!priceError} aria-describedby={priceError?"price-help resale-price-error":"price-help"} value={form.min} onChange={e=>setForm({...form,min:e.target.value})} placeholder="R$ 0" /></label>
      <label><span>Preço máximo</span><input inputMode="decimal" aria-invalid={!!priceError} aria-describedby={priceError?"price-help resale-price-error":"price-help"} value={form.max} onChange={e=>setForm({...form,max:e.target.value})} placeholder="R$ 500" /></label>
      <label><span>Ordenar</span><select value={form.sort} onChange={e=>setForm({...form,sort:e.target.value as ResaleSort})}>{SORTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <p id="price-help" className={styles.help}>Use reais, por exemplo 120 ou 120,50.</p>{priceError&&<p id="resale-price-error" className={styles.formError} role="alert">{priceError}</p>}<div className={styles.filterActions}><button className="btn btn-primary" type="submit">Aplicar filtros</button><button className="btn btn-ghost" type="button" onClick={clear}>Limpar</button></div>
    </form>
    {isLoading&&<div className={styles.loading} role="status" aria-busy="true"><span>Carregando ingressos verificados…</span><div className={styles.grid}>{Array.from({length:6}).map((_,i)=><div className={styles.skeleton} aria-hidden="true" key={i}/>)}</div></div>}
    {isError&&<div className={styles.state} role="alert"><Icon.shield size={30}/><h2>{COPY.error}</h2><p>Verifique sua conexão e tente novamente.</p><button className="btn btn-outline" onClick={()=>void refetch()}>Tentar novamente</button></div>}
    {!isLoading&&!isError&&data?.items.length===0&&(hasFilters?<div className={styles.state} role="status"><Icon.ticket size={32} aria-hidden="true"/><h2>{COPY.empty}</h2><p>Remova alguns filtros para ampliar a busca.</p><button className="btn btn-primary" onClick={clear}>Limpar filtros</button></div>:<div className={`${styles.state} ${styles.globalEmpty}`} role="status"><div><Icon.ticket size={32} aria-hidden="true"/><h2>Ainda não há ingressos em revenda</h2><p>Explore os próximos eventos enquanto novos ingressos verificados chegam ao marketplace.</p></div><Link href="/search" className="btn btn-primary">Explorar eventos</Link></div>)}
    {!isLoading&&!isError&&data&&data.items.length>0&&<><section className={styles.grid} aria-label={en?"Resale tickets":"Ingressos em revenda"}>{data.items.map(l=><article className={styles.card} key={l.id}><div className={styles.verified}><Icon.shield size={13}/>{en?"Verified Catraca ticket":COPY.verified}</div><h2>{l.homeTeam} <span>vs</span> {l.awayTeam}</h2><p className={styles.date}><Icon.calendar size={14}/>{formatDateLocale(l.eventStartsAt,locale)}</p><dl><div><dt>{en?"Section":"Setor"}</dt><dd>{l.section||(en?"General admission":"Livre")}</dd></div><div><dt>{en?"Row":"Fileira"}</dt><dd>{l.row||"—"}</dd></div><div><dt>{en?"Seat":"Assento"}</dt><dd>{l.number||"—"}</dd></div></dl><div className={styles.cardFooter}><div><small>{en?"Final price":"Preço final"}</small><strong>{formatCurrencyLocale(l.priceCents,locale)}</strong></div><Link className="btn btn-primary" href={`/checkout/resale/${encodeURIComponent(l.id)}`}>{en?"Buy":"Comprar"}</Link></div><Link className={styles.eventLink} href={`/e/${encodeURIComponent(l.organizationSlug)}/events/${encodeURIComponent(l.eventId)}`}>{en?"View event":"Ver evento"} <Icon.arrow size={13}/></Link></article>)}</section><nav className={styles.pagination} aria-label={en?"Pagination":"Paginação"}><button className="btn btn-outline" disabled={page<=1} onClick={()=>navigate({page:page-1})}>{en?"Previous":"Anterior"}</button><span>{en?"Page":"Página"} {page} {en?"of":"de"} {totalPages}</span><button className="btn btn-outline" disabled={page>=totalPages} onClick={()=>navigate({page:page+1})}>{en?"Next":"Próxima"}</button></nav></>}
    <section className={styles.guarantees} aria-label="Garantias da revenda Catraca"><div><Icon.shield size={23} aria-hidden="true"/><span><strong>Ingresso verificado</strong><small>Só ingressos emitidos pela Catraca.</small></span></div><div><Icon.qr size={23} aria-hidden="true"/><span><strong>Novo QR</strong><small>O código anterior perde a validade.</small></span></div><div><Icon.user size={23} aria-hidden="true"/><span><strong>Suporte humano 24/7</strong><small>Ajuda disponível quando você precisar.</small></span></div></section>
  </div></MainLayout>;
}
