# Dobra — Poltrona Cobalto 01

Conceito de página de produto; marca e nome provisórios. O texto se limita ao que aparece na foto. Preço, dimensões, revestimento e disponibilidade não foram informados.

## Prévia local
Abra um terminal nesta pasta e execute: node preview.mjs
Depois acesse: http://127.0.0.1:4173

A foto continua como fallback caso o GLB não carregue. O visualizador usa model-viewer via CDN do Google; é necessária conexão à internet para o componente.

## Imagens
`website/assets/poltrona-original.png` preserva a foto enviada. `poltrona-recorte.png` é um recorte visual gerado a partir dela para dar destaque à peça no hero; confira a fidelidade de cor e bordas antes de usar em material comercial.

## Configurar WhatsApp
Edite website/js/config.js e preencha whatsappNumber com o número empresarial no formato internacional, apenas dígitos (ex.: 5511999999999). Hoje os botões mostram um aviso e não iniciam conversa.

## Modelo 3D
O Tripo gerou o modelo na conta conectada. O plano desta conta não permite exportar o GLB pelo MCP. Quando o arquivo for exportado, salve em website/assets/poltrona-cobalto.glb e preencha modelPath em website/js/config.js com assets/poltrona-cobalto.glb. A foto mostra um único ângulo; faces ocultas do modelo são estimadas e devem ser revisadas antes de uso técnico.
