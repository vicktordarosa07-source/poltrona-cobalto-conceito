# Dobra — Poltrona Cobalto 01

Conceito de página de produto; marca e nome provisórios. Texto e imagens descrevem somente o que aparece na foto. Preço, dimensões, material e disponibilidade não foram informados.

Prévia pública atual: [poltrona-cobalto-conceito.vercel.app](https://poltrona-cobalto-conceito.vercel.app). A página permanece `noindex` até a marca e as informações comerciais serem confirmadas.

## Prévia local

Abra um terminal nesta pasta e execute `node preview.mjs`. Depois acesse `http://127.0.0.1:4173`.

## Experiência de scroll

A abertura funciona como uma cena presa ao viewport por cerca de duas alturas e meia de tela. Conforme a página rola, a poltrona desce gradualmente e os textos avançam entre a silhueta, a curva e a cor. O visitante continua podendo girar o modelo manualmente. `prefers-reduced-motion` mantém a primeira cena estática.

## Modelo 3D

`website/assets/poltrona-cobalto.glb` foi gerado no Tripo a partir da foto enviada, usando H2.5, e exportado em GLB. A geometria vista por trás é estimada a partir de uma única imagem; não é uma digitalização técnica e não confirma materiais ou dimensões. A fotografia permanece como fallback.

O arquivo usa `EXT_meshopt_compression`; a configuração `meshoptDecoderLocation` habilita o decodificador exigido pelo `<model-viewer>`. O visualizador e o decodificador usam CDNs externos, portanto a experiência 3D requer conexão à internet. O Tripo não retornou o total de créditos efetivamente debitado; 15 é apenas o preço de referência publicado para uma geração H2.5.

O rodapé atribui o modelo ao Tripo AI. Antes de usar o modelo numa campanha comercial, confira os termos de propriedade e uso da conta Tripo conectada.

## Imagens

`website/assets/poltrona-original.png` preserva a foto enviada. `poltrona-recorte.png` é um recorte visual derivado dessa imagem.

## Configurar WhatsApp

Edite `website/js/config.js` e preencha `whatsappNumber` com o número empresarial no formato internacional, apenas dígitos (ex.: `5511999999999`). Enquanto o número estiver vazio, o CTA abre um aviso e não cria uma conversa falsa.
