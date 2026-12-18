import { Pagina } from '../componentes/Pagina.jsx';
import { Spoiler } from '../componentes/Spoiler.jsx';
import { ListaDeTextos, Texto } from '../componentes/Texto.jsx';
import { CURIOSIDADES, CURIOSIDADES_COM_SPOILER } from '../textos/curiosidades.js';
import { PATCH } from '../textos/patch.js';
import { SOBRE } from '../textos/sobre.js';
import { REPOSITORIO } from '../wiki.js';

export function Patch() {
  return (
    <Pagina titulo="O patch em português" intro={['O **Fear & Hunger Enhanced PT-BR** traduz o jogo inteiro para o português do Brasil e adiciona tela larga, áudio nivelado e correções. É um projeto de fãs e precisa do jogo original.']}>
      <p><a className="opcao unico" href={REPOSITORIO + '/releases'} target="_blank" rel="noopener noreferrer"><strong>Baixar a versão mais recente</strong></a></p>
      <h2>O que muda no jogo</h2>
      <dl className="mudancas">{PATCH.map(([nome, texto]) => [<dt key={nome}>{nome}</dt>, <dd key={nome + '-texto'}><Texto>{texto}</Texto></dd>])}</dl>
      <h2>Instalação</h2>
      <ol>
        <li>Baixe o arquivo <code>.zip</code> e extraia.</li>
        <li>Deixe o jogo limpo, sem outros mods, e faça uma cópia da pasta <code>www</code>.</li>
        <li>Copie a pasta <code>www</code> do patch para dentro da pasta do jogo e aceite substituir os arquivos.</li>
      </ol>
      <p>O <a href={REPOSITORIO + '#readme'} target="_blank" rel="noopener noreferrer">repositório</a> traz a lista completa de mudanças, as limitações conhecidas e os créditos.</p>
    </Pagina>
  );
}

export const Curiosidades = () => (
  <Pagina titulo="Curiosidades">
    <ListaDeTextos className="curiosidades" textos={CURIOSIDADES} />
    <Spoiler titulo="Curiosidades da história"><ListaDeTextos className="curiosidades" textos={CURIOSIDADES_COM_SPOILER} /></Spoiler>
  </Pagina>
);

export const Sobre = () => (
  <Pagina titulo="Sobre esta wiki" intro={SOBRE}>
    <p>Achou um erro? Conte em <a href={REPOSITORIO + '/issues'} target="_blank" rel="noopener noreferrer">Issues</a>, no repositório do patch.</p>
  </Pagina>
);

export const NaoEncontrada = () => <Pagina titulo="Página não encontrada" intro={['Este caminho não leva a lugar nenhum. Use a busca ou o menu para voltar às masmorras.']} />;
