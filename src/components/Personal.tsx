import { Gamepad2 } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageContext'
import { Reveal } from './Reveal'

export function Personal() {
  const { t } = useLanguage()

  return (
    <section id="personal" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal>
          <div className="mb-10">
            <p className="font-mono text-sm text-accent">{t.ui.personalSection}</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{t.ui.personalTitle}</h2>
            <p className="mt-3 max-w-2xl text-muted">{t.ui.personalSubtitle}</p>
          </div>
        </Reveal>

        <div className="grid gap-6">
          {t.personal.map((item, index) => (
            <Reveal key={item.id} delay={index * 100}>
              <article className="card-hover grid overflow-hidden rounded-2xl border border-border bg-surface md:grid-cols-[220px_1fr]">
                <div className="flex items-center justify-center bg-bg p-6">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    width={512}
                    height={512}
                    loading="lazy"
                    decoding="async"
                    className="w-36 rounded-2xl shadow-2xl sm:w-44"
                  />
                </div>
                <div className="flex flex-col p-5 sm:p-8">
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-accent">
                    <Gamepad2 size={14} />
                    {item.tag}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold">{item.title}</h3>
                  <p className="mt-3 max-w-2xl leading-relaxed text-muted">{item.description}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {item.stack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-full border border-border bg-bg px-3 py-1 text-xs text-muted"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={item.playHref}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-bg"
                  >
                    <Gamepad2 size={16} />
                    {t.ui.play}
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
