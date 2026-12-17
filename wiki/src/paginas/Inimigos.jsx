import { Cartoes } from '../componentes/Cartoes.jsx';
import Ficha from '../componentes/Ficha.jsx';
import Navegador, { nomes } from '../componentes/Navegador.jsx';
import NovosDeuses from '../componentes/NovosDeuses.jsx';
import { Pagina, Secao } from '../componentes/Pagina.jsx';
import { Spoiler, SpoilersDaFicha } from '../componentes/Spoiler.jsx';
import { Nomeado, Tabela } from '../componentes/Tabela.jsx';
import { Ligacao, ListaDeTextos, Paragrafos } from '../componentes/Texto.jsx';
import { listar } from '../texto.js';
import { gruposDeInimigos, GRUPOS_OCULTOS, locais, oculto, paginaDe } from '../wiki.js';

export function Inimigos() {
  return (
    <Pagina
      titulo="Inimigos e chefes" atalhos={gruposDeInimigos.map(([g]) => g)}
      intro={['A lista segue a ordem em que você costuma encontrar cada grupo. As páginas têm vida e fraqueza de cada parte do corpo, com números tirados dos arquivos do jogo.', 'Os chefes finais ficam fechados no fim da página, porque os nomes já contam a história.']}
    >
      {gruposDeInimigos.map(([g, itens]) => (
        <Secao key={g} titulo={g}>{GRUPOS_OCULTOS.includes(g) ? <Spoiler titulo="Mostrar os chefes finais"><Cartoes itens={itens} /></Spoiler> : <Cartoes itens={itens} />}</Secao>
      ))}
    </Pagina>
  );
}

export function Inimigo({ inimigo: i }) {
  return (
    <>
      <h1>{i.nome}</h1>
      {oculto(i) && <p className="aviso">Esta página inteira revela partes do fim do jogo.</p>}
      <Ficha titulo={i.nome} imagem={i.imagem} dados={[
        ['Em inglês', i.en], ['Região', i.grupo], ['Fraqueza', listar(i.fraquezas)],
        ['Pode deixar', i.saque.length > 0 && i.saque.map(c => <Nomeado key={c.id} nome={c.nome} icone={c.icone} />)],
      ]} />
      <Paragrafos textos={i.texto} />
      {i.locais.length > 0 && <><h2>Onde aparece</h2><ul>{i.locais.map(s => <li key={s}><Ligacao nome={locais.find(l => l.slug === s).nome} /></li>)}</ul></>}
      {i.dicas.length > 0 && <><h2>Dicas</h2><ListaDeTextos textos={i.dicas} /></>}
      {i.partes.length > 0 && <><h2>Partes do corpo</h2><Tabela colunas={['Parte', 'Vida', 'Evasão', 'Fraqueza', 'Resistência']} linhas={i.partes.map(p => [p.nome, p.vida.toLocaleString('pt-BR'), p.evasao, p.fraqueza, p.resistencia])} /></>}
      {i.acoes.length > 0 && (
        <>
          <h2>Ações em batalha</h2>
          <ul className="acoes">{i.acoes.map(a => <li key={a}>{paginaDe(a) ? <Ligacao nome={a} /> : a}</li>)}</ul>
          {i.acoes.some(a => a.endsWith('...')) && <p className="nota">Frases terminadas em reticências são avisos: o ataque vem em seguida.</p>}
        </>
      )}
      <SpoilersDaFicha textos={i.spoiler} />
      <NovosDeuses pergunta={i.pergunta} />
      <Navegador titulo="Inimigos e chefes" grupos={nomes(gruposDeInimigos)} atual={i.nome} />
    </>
  );
}
