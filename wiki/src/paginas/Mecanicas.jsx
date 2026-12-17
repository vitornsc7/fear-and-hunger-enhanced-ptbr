import Icone from '../componentes/Icone.jsx';
import { Imagem } from '../componentes/Imagem.jsx';
import { Pagina, Secao } from '../componentes/Pagina.jsx';
import { Tabela } from '../componentes/Tabela.jsx';
import { Juntos, Ligacao, Paragrafos } from '../componentes/Texto.jsx';
import { ESTADOS, FOBIAS, MECANICAS } from '../textos/mecanicas.js';
import { slug } from '../texto.js';

const Fobias = () => (
  <Tabela empilhar colunas={['Fobia', 'Medo de', 'Exemplos']} linhas={FOBIAS.map(([fobia, medo, exemplos, temMais]) => [fobia, medo, <><Juntos itens={exemplos.map(e => <Ligacao nome={e} />)} />{temMais && ' e outros'}</>])} />
);

function Mecanica({ id, nome, img, pixel, icones, texto }) {
  return (
    <section className={'mecanica' + (img || icones ? '' : ' simples')}>
      {icones ? (
        <div className="caixa janela icones" style={{ gridTemplateColumns: `repeat(${Math.ceil(Math.sqrt(icones.length))}, auto)` }}>
          {icones.map(n => <Icone key={n} n={n} tamanho={icones.length > 1 ? 2 : 4} />)}
        </div>
      ) : img && <div className={'caixa janela' + (pixel ? ' pixel' : '')}><Imagem nome={img} /></div>}
      <div>
        <h2 id={slug(nome)}>{nome}</h2>
        <Paragrafos textos={texto} />
        {id === 'fobias' && <Fobias />}
      </div>
    </section>
  );
}

export default function Mecanicas() {
  return (
    <Pagina titulo="Mecânicas do jogo" intro={['Fear & Hunger explica pouco e castiga muito. Estas são as regras que o jogo deixa você descobrir sozinho.']} atalhos={[...MECANICAS.map(m => m.nome), 'Lista de estados']}>
      {MECANICAS.map(m => <Mecanica key={m.id} {...m} />)}
      <Secao titulo="Lista de estados">
        <Tabela colunas={['Estado', 'O que faz', 'O que ajuda']} linhas={ESTADOS.map(([icone, nome, efeito, remedio]) => [<span className="nomeado"><Icone n={icone} />{nome}</span>, efeito, remedio && <Ligacao nome={remedio} comIcone />])} />
      </Secao>
    </Pagina>
  );
}
