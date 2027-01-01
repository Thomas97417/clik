import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  FolderOpen,
  Monitor,
  Plus,
} from "lucide-react";
import HomeRobot from "./robot";
import "./hero.css";

export default function HomeHero({
  busy,
  error,
  onCreate,
}: {
  busy: boolean;
  error: boolean;
  onCreate: () => void;
}) {
  return (
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-hero-inner">
        <div className="home-copy">
          <h1 id="home-title">
            Un petit clik<span>.</span>
            <br />
            <span>
              Une grande{" "}
              <span className="home-idea">
                idée.
                <svg viewBox="0 0 200 22" fill="none" aria-hidden="true">
                  <path
                    d="M5 17Q76 -1 195 12"
                    stroke="#ffc431"
                    strokeWidth="9"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>
          <p>
            Assemblez des briques en 3D, relevez des défis et partagez vos
            créations directement dans votre navigateur.
          </p>
        </div>
        <HomeRobot />
        <div className="home-actions">
          <div className="home-buttons home-desktop-actions">
            <button
              type="button"
              className="home-primary"
              onClick={onCreate}
              disabled={busy}
            >
              <Plus size={20} aria-hidden="true" />
              Créer une construction
            </button>
            <Link to="/gallery" className="home-secondary">
              Explorer la galerie
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div className="home-mobile-actions">
            <Link to="/gallery" className="home-primary">
              Explorer la galerie
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <p>
              <Monitor size={15} aria-hidden="true" />
              Pour construire, ouvrez l’atelier sur ordinateur.
            </p>
          </div>
          {error && <StartError />}
          <Link to="/projects" className="home-resume">
            <FolderOpen size={17} aria-hidden="true" />
            Retrouver mes créations
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function StartError() {
  return (
    <p
      className="mt-4 rounded-lg bg-[#fff3ed] p-3 text-xs leading-relaxed text-[#9a3c24]"
      role="alert"
    >
      Impossible d’ouvrir la création. Vérifiez que le stockage de votre
      navigateur est disponible, puis réessayez.
    </p>
  );
}
