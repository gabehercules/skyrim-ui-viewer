# Skyrim UI Viewer

Um board estilo Figma para ver todos os mockups de UI dos mods de Skyrim num lugar só.
Cada tela é um HTML/CSS autocontido renderizado ao vivo num frame 1920×1080.

- Cada mod é uma **página** com endereço próprio (`/guildmaster`, `/ui-overhaul`), como as pages do Figma.
- **Arrastar** move o board. **Scroll** dá zoom no ponto do cursor (Shift + scroll move na horizontal).
- **Clique** seleciona a tela e abre o painel com descrição, favorito, nota e ações.
- **Dois cliques** liberam a tela para interagir (útil no protótipo). **Esc** sai.
- Atalhos: `F` enquadra a tela (ou tudo), `Shift+F` mostra tudo, `1` = 100%, `+`/`-`, `S` favorita, `←`/`→` próxima tela.
- **Exportar PNG** gera a imagem 1920×1080 da tela selecionada.
- Favoritos e notas ficam salvos no navegador. Use **Salvar notas / Carregar notas** para levar para outro computador.
- Dá para mandar o link direto de uma tela: o endereço muda para `#tela=...` quando você seleciona uma.

## Como adicionar telas novas

Tudo fica em `public/screens/`. O app lê `public/screens/manifest.json` e monta o board sozinho.

1. Copie a pasta dos mockups (o HTML junto com o CSS, as fontes e os fundos que ele usa) para
   `public/screens/<mod>/<conjunto>/`. Exemplo: `public/screens/guild-mod/v3/`.
2. Registre no `manifest.json`:
   - Página nova de mod: adicione um item em `folders` com `id`, `slug` (o endereço, ex.: `guildmaster` vira `/guildmaster`), `name` e `description`.
   - Conjunto novo (v3, protótipo, etc.): adicione em `sets` da pasta `{ "id": "v3", "name": "Mockups v3", "path": "guild-mod/v3/" }`.
   - Cada tela: adicione em `screens`:

```json
{ "topic": "Membros", "set": "v3", "file": "03-membros.html", "variant": "Chapado", "description": "O que a tela mostra." }
```

`topic` é a linha do board: telas com o mesmo `topic` ficam lado a lado, então é assim que v1 × v2 ou
translúcido × chapado aparecem juntos. Campos opcionais: `title` (por padrão é o `topic`), `width` e `height`
(por padrão 1920×1080). `file` aceita `#hash`, como `index.html#membros`.

3. Faça commit e push. A Vercel publica sozinha.

## Rodar localmente

```bash
npm install
npm run dev
```

Stack: Vite + React + TypeScript, 100% estático. O PNG é gerado com `modern-screenshot`.
Limitação conhecida: `backdrop-filter` (desfoque atrás do vidro) não sai no PNG exportado.
