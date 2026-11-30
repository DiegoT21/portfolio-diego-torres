import { ExternalLink, Mic } from 'lucide-react'
import { SITE } from '../data/portfolio'
import { useLanguage } from '../i18n/LanguageContext'
import { Reveal } from './Reveal'

export function Press() {
  const { t } = useLanguage()

  return (
    <section id="prensa" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal>
          <div className="mb-10">
            <p className="font-mono text-sm text-accent">{t.ui.pressSection}</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{t.ui.pressTitle}</h2>
            <p className="mt-3 max-w-2xl text-muted">{t.ui.pressSubtitle}</p>
          </div>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-5">
          {t.press.map((item, index) => (
            <Reveal
              key={item.id}
              delay={index * 100}
              className={item.featured ? 'lg:col-span-3' : 'lg:col-span-2'}
            >
              <article
                className={`card-hover flex h-full flex-col overflow-hidden rounded-2xl border bg-surface ${
                  item.featured ? 'border-accent/40' : 'border-border'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  width={480}
                  height={272}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-accent">
                    {item.featured && <Mic size={14} />}
                    {item.tag}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold">{item.title}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-muted">{item.description}</p>
                  <a
                    href={SITE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex items-center gap-1 self-start text-sm text-accent hover:underline"
                  >
                    {t.ui.viewOnLinkedin}
                    <ExternalLink size={14} />
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
