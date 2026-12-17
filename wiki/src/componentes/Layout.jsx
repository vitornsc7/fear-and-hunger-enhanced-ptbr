import { useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigationType } from "react-router";
import { MENU, paginaEm, rota, tituloDaAba } from "../wiki.js";
import Busca from "./Busca.jsx";
import { Ligacao } from "./Texto.jsx";

function Menu({ pagina, aberto }) {
  const atual = (p) => (p === pagina?.endereco ? "page" : undefined);
  return (
    <nav
      className={"menu janela" + (aberto ? " aberto" : "")}
      id="menu"
      aria-label="Seções da wiki"
    >
      <Link to="/" aria-current={atual("")}>
        Início
      </Link>
      {MENU.map(([titulo, paginas]) => (
        <div key={titulo}>
          <h2>{titulo}</h2>
          <ul>
            {paginas.map((p) => (
              <li key={p.endereco}>
                <Link
                  to={rota(p)}
                  aria-current={atual(p.endereco)}
                  className={
                    pagina?.pai?.endereco === p.endereco ? "pai" : undefined
                  }
                >
                  {p.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export default function Layout() {
  const { pathname, hash } = useLocation(),
    navegacao = useNavigationType();
  const [menuAberto, setMenuAberto] = useState(false);
  const pagina = paginaEm(pathname);

  useEffect(() => {
    document.title = pagina ? tituloDaAba(pagina) : "Página não encontrada";
  }, [pagina]);
  useEffect(() => {
    setMenuAberto(false);
    if (navegacao === "POP") return;
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, navegacao]);

  return (
    <>
      <a className="pular" href="#conteudo">
        Ir para o conteúdo
      </a>
      <header className="topo">
        <Link className="marca" to="/">
          Fear &amp; Hunger <span>Wiki em português</span>
        </Link>
        <Busca />
        <button
          className="abrir"
          type="button"
          aria-expanded={menuAberto}
          aria-controls="menu"
          onClick={() => setMenuAberto(!menuAberto)}
        >
          Menu
        </button>
      </header>
      <div className="corpo">
        <Menu pagina={pagina} aberto={menuAberto} />
        <main id="conteudo">
          <div className="entrada" key={pathname}>
            {pagina?.pai && (
              <p className="migalha">
                <Link to={rota(pagina.pai)}>{pagina.pai.titulo}</Link>
              </p>
            )}
            <Outlet />
          </div>
        </main>
      </div>
      <footer className="rodape">
        <p>
          Projeto de fãs, sem fins lucrativos. Fear &amp; Hunger, sua arte e
          seus textos originais são de Miro Haverinen.{" "}
          <Ligacao nome="Sobre esta wiki" />
        </p>
      </footer>
    </>
  );
}
