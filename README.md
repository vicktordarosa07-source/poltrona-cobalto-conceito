# Dobra — Poltrona Cobalto 01

Experiência conceitual de produto em uma única página. O nome Dobra e o nome Poltrona Cobalto 01 são provisórios. A apresentação descreve somente o que é possível observar na fotografia; preço, medidas, materiais e disponibilidade não foram informados.

Versão pública: [poltrona-cobalto-conceito.vercel.app](https://poltrona-cobalto-conceito.vercel.app). Repositório: [GitHub](https://github.com/vicktordarosa07-source/poltrona-cobalto-conceito).

## Experiência

- A poltrona 3D ocupa a hero, gira uma volta ao longo do scroll e desce suavemente enquanto os textos aparecem.
- O abajur entra como a segunda parte da mesma narrativa, em um cenário escuro contínuo, sem portal ou transição de tela.
- O visitante pode mover o abajur, girá-lo e incliná-lo até ficar de ponta-cabeça, acender a luz simulada e restaurar a posição. As setas do teclado também funcionam; Shift aumenta o passo.
- A preferência por movimento reduzido remove os pins e giros ligados ao scroll, mantendo as cenas e o texto em fluxo normal.
- O botão de contato abre o WhatsApp somente depois de `whatsappNumber` ser configurado; enquanto vazio, mostra um aviso sem simular envio.

## Prévia local

Na raiz do projeto, execute `node preview.mjs` e acesse `http://127.0.0.1:4173`.

## Modelos 3D

`website/assets/poltrona-cobalto.glb` foi gerado no Tripo a partir da foto enviada. A parte traseira e a geometria não visíveis na referência são estimadas pelo modelo; ele não é uma digitalização técnica e não confirma dimensões ou materiais reais.

`website/assets/abajur-piso-minimalista-pbr.glb` usa a geometria conceitual do abajur com uma textura PBR 2K aplicada no Tripo. A textura não confirma os materiais de um produto físico.

A iluminação do abajur é simulada no navegador por exposição e efeitos CSS. O GLB não emite luz física. Os modelos e o visualizador `<model-viewer>` exigem conexão à internet; os arquivos usam `EXT_meshopt_compression` e o decoder configurado no HTML.

## Configurar WhatsApp

Edite `website/js/config.js` e preencha `whatsappNumber` com o número empresarial em formato internacional, somente dígitos (por exemplo, `5511999999999`). O número atual está vazio.

## Referências de direção visual

A pesquisa da reforma e os links das referências estão em `workspace/redesign-references.md`. A composição usa apresentação editorial de produto e scroll imersivo como inspiração, com textos e modelos próprios do projeto.
