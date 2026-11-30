import { About } from './components/About'
import { Contact } from './components/Contact'
import { Background3D, TiltController } from './components/Effects3D'
import { EasterEgg } from './components/EasterEgg'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { MouseGlow } from './components/MouseGlow'
import { Personal } from './components/Personal'
import { Press } from './components/Press'
import { Projects } from './components/Projects'
import { ScrollProgressBar } from './components/ScrollProgressBar'
import { Services } from './components/Services'
import { Skills } from './components/Skills'
import { LanguageProvider } from './i18n/LanguageContext'
import { ThemeProvider } from './theme/ThemeContext'

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <div className="relative min-h-screen text-text">
          <Background3D />
          <TiltController />
          <MouseGlow />
          <ScrollProgressBar />
          <Header />
          <main id="main-content" className="relative z-10">
            <Hero />
            <About />
            <Services />
            <Projects />
            <Press />
            <Personal />
            <Skills />
            <Contact />
          </main>
          <div className="relative z-10">
            <Footer />
          </div>
          <EasterEgg />
        </div>
      </LanguageProvider>
    </ThemeProvider>
  )
}

export default App