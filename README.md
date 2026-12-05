# Figurinhas Brasileirão 2026

Controle online e gratuito do álbum de figurinhas **Panini Brasileirão 2026** (Séries A e B): marque o que você já tem, veja o que falta, acompanhe o progresso e organize trocas de repetidas com amigos.

**Acesse:** https://lucasramos-developer.github.io/figurinhas-brasileirao-2026/

Funciona no celular (mobile first) e no computador, **offline** e **sem cadastro**. Dá para instalar como app (PWA) na tela inicial.

## O que dá para fazer

- **Marcar figurinhas:** toque = *tenho*, toque de novo = *repetida*, **segure** = tirar uma. No computador: clique, e Shift+clique ou botão direito para tirar.
- **Escanear pela câmera:** aponte a câmera para o verso da figurinha (o número no quadro branco) e o app lê sozinho (números soltos e também **CB**, **M** e **E**), com som e vibração. Só marca sozinho quando a leitura é bem firme; na dúvida, mostra os números mais prováveis pra você tocar no certo, e logo depois de marcar sozinho ainda oferece "Não é essa?" pra trocar com um toque. Enquanto lê, um botão grande **"É a 327"** embaixo confirma na hora (ou **Editar** abre o número lido pra corrigir), e **Digitar número** resolve as que a câmera não lê (com atalhos CB, M e E). Modo **Coleção** marca no álbum e avisa **NOVA** ou **REPETIDA**; modo **Troca** só confere o monte do amigo e avisa **PRECISO** ou **JÁ TENHO**, com a lista do que você precisa pra copiar ou marcar como recebidas. Tem **histórico de leituras** com *Desfazer*.
- **Progresso** do álbum (512 figurinhas) e dos cards (98) sempre visível no topo.
- **Busca** por time, código ou número (ex.: `233`, `E5`) e filtros **Faltam / Repetidas / Separadas**.
- **Só as que faltam** e **Esconder completos** sempre à mão na barra das séries; o funil de cada time mostra só as que faltam dele.
- **Lista de faltantes** compacta (por série e time) para copiar, compartilhar ou imprimir.
- **Recolher time** com a seta (ou tocando no nome) pra marcar que já conferiu; fica salvo no aparelho. Time **completo** ganha borda verde e selo ✓ e já aparece recolhido.
- **Escudos** dos 40 clubes das Séries A e B.
- **Séries recolhíveis** com progresso de cada uma (`tenho/total · faltam N`).
- **Compartilhar minha lista** pelo WhatsApp (repetidas + faltantes) e **colar** a lista de outra pessoa escolhendo **O que ele quer** (mostra o que você tem para dar) ou **O que eu quero** (mostra o que falta pra você nas repetidas dele), com botão para copiar o resultado.
- **Atualizar a coleção** colando de volta uma lista gerada pelo próprio app.
- **Modo separando** e **listas por amigo:** separe as repetidas de cada troca e marque como entregues.
- **Desfazer** em ações grandes (entregar, importar, atualizar).
- **Backup** em JSON (exportar/importar) e tema claro/escuro (segue o sistema). Importar **não apaga nada**: compara com o aparelho e completa o que falta (cada figurinha fica com a maior contagem entre os dois), então dá pra juntar o que foi marcado no celular e no computador.

## Como funciona a lista compartilhada

O texto gerado por *Compartilhar minha lista* tem este formato:

```
Brasileirão 2026 — álbum 120/512 · cards 4/98

REPETIDAS
FLA
2 (x2), 3

FALTAM
FLA
E1, 4, 5, 6
Cards
E
E05, E10
```

- Jogadores e painéis são números soltos (`45, 102`); escudo, CB, Mascote e Cards usam código + número (`E5`, `CB12`, `M3`, `D01`).
- `(x2)` indica quantas repetidas extras existem.
- Ao colar no app, as seções `REPETIDAS`, `FALTAM` e `Cards` são reconhecidas. Listas simples (só números/códigos) também funcionam.

## Dados e privacidade

Tudo fica no **localStorage do seu navegador**; não há servidor nem conta. Limpar os dados do site apaga a coleção, então use **Exportar dados (JSON)** ou **Compartilhar minha lista** de vez em quando como backup.

## Rodando localmente

Não há build nem dependências: é HTML, CSS e JavaScript puro.

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

O service worker só funciona em `localhost` ou HTTPS.

## Estrutura

| Arquivo | Função |
| --- | --- |
| `index.html` | Marcação, metadados (SEO/PWA) e modais |
| `style.css` | Estilos (tema claro/escuro, mobile first) |
| `script.js` | Lógica: estado, renderização, filtros, importação/compartilhamento |
| `data.js` | Definição do álbum (times, seções, numeração) e mapa de escudos |
| `sw.js` | Service worker (rede primeiro, cache como reserva offline) |
| `manifest.json` | Manifesto do PWA |
| `icons/` | Ícones do app; `icons/escudos/` tem os escudos dos clubes |

Para corrigir ou ajustar a numeração do álbum, edite `data.js` (o esquema de identificação está documentado no topo do arquivo).

## Publicação

Publicado com **GitHub Pages** a partir da branch `main`. Ao alterar arquivos do app, o service worker passa a servir a versão nova na próxima abertura online.

## Créditos e avisos

- Projeto de fã, **sem vínculo** com a Panini, a CBF ou os clubes. Nomes, escudos e marcas pertencem aos seus respectivos donos.
- Escudos obtidos em [footylogos.com](https://www.footylogos.com/).
- Ícones de interface no estilo [Lucide](https://lucide.dev/) (licença MIT), embutidos em SVG.

Feito por [Lucas Ramos](https://github.com/LucasRamos-Developer).
