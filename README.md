# Site – Maria Eduarda, Personal Trainer Funcional

Site da personal trainer Maria Eduarda (CREF 054551-G/MG), no Movimente-Se Espaço Funcional,
R. Nossa Sra. do Rosário, 99, Vera Cruz de Minas, Pedro Leopoldo – MG.

Site estático: HTML, CSS e JavaScript puro. Não precisa instalar nada nem compilar.

## Como abrir no computador

O site usa módulos JavaScript, então precisa de um servidor local (abrir o arquivo direto não funciona).
No VS Code, instale a extensão **Live Server** e clique em "Go Live" com o `index.html` aberto.

## Onde fica cada coisa

```
index.html            Todo o texto e a ordem das seções da página.
                      No <head> ficam as tags de SEO, compartilhamento (Open Graph) e o Schema.org.
politica-de-privacidade.html  Política de privacidade (LGPD). Revisar se o site passar a coletar dados.
404.html              Página de "não encontrada"
robots.txt, sitemap.xml  Para o Google encontrar as páginas
vercel.json           Cache e cabeçalhos de segurança na Vercel
favicon.svg, apple-touch-icon.png  Ícones do site
styles.css            Todo o visual. O topo do arquivo lista as seções.
                      Cores e fontes ficam nas variáveis em :root.
js/
  main.js             Ponto de entrada: liga cada parte da página.
                      O 3D (three.js) só é baixado quando a pessoa chega perto dele.
  config.js           Endereço do site e códigos de rastreamento (Pixel da Meta, Google Analytics)
  consent.js          Aviso de cookies (LGPD). Só aparece se houver código em config.js
  map.js              Mapa do Google só carrega ao clicar em "Ver mapa"
  shared.js           Coisas usadas por vários arquivos
  nav.js              Barra fixa do topo (fundo aparece ao rolar)
  hero-background.js  Abertura: liga o fundo de cromo líquido (cores e ajustes ficam aqui)
  liquid-chrome.js    O desenho do cromo líquido (shaders WebGL). Raramente precisa mexer.
  hero-photo.js       Abertura: foto acompanha o mouse
  reveal.js           Elementos que aparecem ao rolar
  explode-dumbbell.js Haltere grande que se desmonta ao rolar
  diagram.js          Diagrama "Como funciona" (textos das etapas ficam aqui)
  plates.js           Anilhas que viram ao toque
  about-dumbbell.js   Haltere pequeno da seção Sobre
  instagram-video.js  Vídeo do celular com o Instagram
img/                  Fotos (WebP), vídeo do Instagram e imagem de compartilhamento (compartilhar.jpg)
fonts/                Fontes Archivo e Instrument Sans (licença OFL)
vendor/               Biblioteca three.js para o 3D. Não editar.
```

## Alterações comuns

- **Trocar um texto:** procure a frase no `index.html`. Os textos das etapas do diagrama ficam em `js/diagram.js`.
- **Trocar o WhatsApp:** procure `w.app/gt8bs0` no `index.html`.
- **Trocar a cor laranja:** mude `--hot` no início do `styles.css`. Nos arquivos 3D a cor aparece como `0xff6b1a`.
- **Trocar a foto:** substitua `img/maria-recorte.webp` (fundo transparente).

- **Ligar o Pixel da Meta ou o Google Analytics:** coloque o código em `js/config.js`. O aviso de cookies aparece sozinho, e o rastreamento só carrega depois que a pessoa aceita.
- **Mudar o endereço do site (domínio próprio):** troque `personaltrainer.vercel.app` em `js/config.js`, `index.html`, `robots.txt` e `sitemap.xml`.

## Para completar depois (opcional)

- **Formação e experiência:** acrescente um parágrafo na seção "Sobre" do `index.html`, logo abaixo do texto "Sou personal trainer…".
- **Dias e horários:** no rodapé do `index.html`, troque "Horário marcado pelo WhatsApp" pelos horários fixos.

---
Site por [joaoteodorodev.com](https://www.joaoteodorodev.com/)
