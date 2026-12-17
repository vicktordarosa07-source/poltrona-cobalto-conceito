# Dobra — Poltrona Cobalto 01

Conceito de página de produto; marca e nome provisórios. Texto e imagens descrevem somente o que aparece na foto. Preço, dimensões, material e disponibilidade não foram informados.

Prévia pública atual: [poltrona-cobalto-conceito.vercel.app](https://poltrona-cobalto-conceito.vercel.app). A página permanece `noindex` até a marca e as informações comerciais serem confirmadas.

## Prévia local

Abra um terminal nesta pasta e execute `node preview.mjs`. Depois acesse `http://127.0.0.1:4173`.

## Experiência de scroll

A página abre com seis capítulos sobre a poltrona, revelados conforme o visitante rola. O modelo Tripo fica na hero e completa um giro de 360° ligado ao progresso do scroll; não há miniaturas nem contadores visuais de ângulo ou etapa. A rolagem é nativa, sem hijacking; mouse, toque e teclado continuam disponíveis para inspecionar os modelos. Ao final da jornada, um portal preto fixo cobre toda a tela, incluindo o cabeçalho, e apresenta o modelo 3D do abajur com a frase “Clique no abajur.” O clique acende a cena e abre uma apresentação longa e independente, com capítulos sobre cúpula, haste, base, iluminação simulada e contato. O modelo gira com o progresso do scroll, pode ser explorado com arrasto e tem um controle para alternar a luz simulada. Com `prefers-reduced-motion`, o pin e os giros por scroll são removidos; os capítulos da poltrona e do abajur ficam em fluxo estático. O fundo contínuo da hero usa o mesmo tom claro atrás da poltrona e da tipografia. O recorte transparente é o fallback enquanto o modelo da poltrona carrega.

## Modelo 3D

`website/assets/poltrona-cobalto.glb` foi gerado no Tripo a partir da foto enviada, usando H2.5, e exportado em GLB. A geometria vista por trás é estimada a partir de uma única imagem; não é uma digitalização técnica e não confirma materiais ou dimensões. A fotografia permanece como fallback.

O arquivo usa `EXT_meshopt_compression`; a configuração `meshoptDecoderLocation` habilita o decodificador exigido pelo `<model-viewer>`. O visualizador e o decodificador usam CDNs externos, portanto a experiência 3D requer conexão à internet. O Tripo não retornou o total de créditos efetivamente debitado; 15 é apenas o preço de referência publicado para uma geração H2.5.

`website/assets/abajur-piso-minimalista.glb` preserva o primeiro GLB do abajur. `website/assets/abajur-piso-minimalista-pbr.glb` usa a mesma geometria com uma textura PBR padrão 2K gerada no Tripo, orientada a tecido claro na cúpula e latão champanhe na haste e base. A aparência dos materiais é conceitual e não confirma os materiais reais de uma peça física. O Tripo MCP concluiu a tarefa, mas não retornou o débito efetivo; 10 créditos é somente a referência informada antes da aprovação.

O abajur inicia apagado. Clique nele ou no controle `Luz` para alternar a iluminação. O brilho da lâmpada, a área quente na cena e a reflexão sobre a poltrona são simulados por CSS; o GLB não emite luz física. O fallback vetorial só aparece se o modelo 3D falhar ao carregar.

O abajur fica mais afastado da poltrona na posição inicial e pode ser arrastado dentro da hero. O controle `Girar` usa arrasto horizontal para yaw e vertical para pitch, sem limite de 360°; as setas do teclado também movem ou giram, com `Shift` para passos maiores. `Restaurar` retorna à posição e orientação iniciais.

A apresentação final e seu portal reutilizam o mesmo GLB PBR. Clique ou toque no abajur no portal para abrir a jornada; arrastar ou usar as setas no portal gira o modelo. Na apresentação, o modelo completa uma volta ao longo dos capítulos e o arrasto permite explorar os ângulos. A luz, o halo sobre o abajur e a abertura da cena são simulados no navegador por CSS.

O rodapé atribui o modelo ao Tripo AI. Antes de usar o modelo numa campanha comercial, confira os termos de propriedade e uso da conta Tripo conectada.

## Imagens

`website/assets/poltrona-original.png` preserva a foto enviada. `poltrona-recorte.png` é um recorte visual derivado dessa imagem.

## Configurar WhatsApp

Edite `website/js/config.js` e preencha `whatsappNumber` com o número empresarial no formato internacional, apenas dígitos (ex.: `5511999999999`). Enquanto o número estiver vazio, o CTA abre um aviso e não cria uma conversa falsa.
