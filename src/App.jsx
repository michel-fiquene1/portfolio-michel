import Header from "./components/layout/Header.jsx";
import Footer from "./components/layout/Footer.jsx";
import Hero from "./components/sections/Hero.jsx";
import About from "./components/sections/About.jsx";
import Skills from "./components/sections/Skills.jsx";
import Projects from "./components/sections/Projects.jsx";
import Experience from "./components/sections/Experience.jsx";
import Certifications from "./components/sections/Certifications.jsx";
import Contact from "./components/sections/Contact.jsx";
import Assistant from "./components/assistant/Assistant.jsx";
import MichelRally from "./components/game/MichelRally.jsx";
import { IconLibrary } from "./components/ui/Icon.jsx";
import usePageEffects from "./hooks/usePageEffects.js";
export default function App() {
  const barRef = usePageEffects();
  return (
    <>
      <IconLibrary />
      <div id="bar" ref={barRef} />
      <Header />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Certifications />
        <MichelRally />
        <Contact />
      </main>
      <Footer />
      <Assistant />
    </>
  );
}
