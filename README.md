<div align="center">

# Volpi Saúde

**Portal informativo de saúde e prevenção sobre arboviroses, Covid-19 e vacinação**

[**Acessar a demo ao vivo →**](https://volpisaude.netlify.app/)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Netlify](https://img.shields.io/badge/Deploy-Netlify-00C7B7?logo=netlify&logoColor=white)

</div>

---

## Sobre o projeto

O Volpi Saúde reúne em uma interface pensada para o celular informações sobre Dengue, Zika, Chikungunya, Febre Amarela (urbana e silvestre) e Covid-19: sintomas, prevenção, gravidade, vacinas e onde encontrar uma unidade de saúde. É uma aplicação 100% front-end, sem back-end próprio, sem cadastro e sem chaves de API.

> **Aviso:** conteúdo educativo, que não substitui avaliação médica. Informações sobre vacinas mudam com frequência: confirme no [Ministério da Saúde](https://www.gov.br/saude/pt-br), na UBS ou pelo Disque Saúde 136.

## Funcionalidades

### Guia de doenças e sintomas
- Busca por doença, vetor ou sintoma, tolerante a acentos, com atalhos de busca rápida e filtro por categoria.
- Página de detalhe para cada uma das 6 doenças: sintomas, prevenção, graus e formas clínicas, vacinação, probabilidade de melhora e alerta.
- Abas de gravidade navegáveis por teclado (setas, `Home` e `End`).
- Infográficos com visualização ampliada.

### Guia de prevenção
- Transmissão, agentes (sorotipos e genótipos) e ações de prevenção por doença.
- **Comparador de sintomas** entre Dengue, Zika, Chikungunya e Febre Amarela, derivado dos mesmos dados das páginas de detalhe.
- **Checklist interativo contra o *Aedes aegypti***, com barra de progresso salva no navegador.
- Links para canais oficiais (Ministério da Saúde, Instituto Butantan e Fiocruz).

### Vacinas e unidades de saúde
- Catálogo de imunizantes com status (disponível, piloto, suspensa ou cancelada) e filtro por vacina, verificado em dezembro de 2026.
- Busca de unidades de saúde próximas por endereço ou GPS, com distância calculada, usando dados do OpenStreetMap (Nominatim e Overpass).
- Espelhos alternativos, timeout, cancelamento de requisições e cache de 10 minutos.
- Atalhos para traçar rota, copiar o endereço e ligar para o 136.

### Acessibilidade
- **Narração por voz** em português nas páginas das doenças (Web Speech API), com ouvir, pausar, continuar e parar.
- **Modo de alto contraste** nas telas de detalhe e de vacinas, com preferência lembrada e respeito a `prefers-contrast`.
- Redução de movimento, rótulos ARIA e foco visível.

### Navegação
- URLs compartilháveis (`?doenca=dengue`, `?tab=vacinas&vacina=dengue`) integradas ao botão Voltar do navegador.
- Compartilhamento nativo ou cópia do link.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Interface | React 18 + TypeScript |
| Build | Vite 5 |
| Estilo | Tailwind CSS 3 |
| Animação e ícones | Framer Motion, Lucide |
| Imagens | WebP otimizado com `sharp` |
| Hospedagem | Netlify |

## Como executar

Requer Node.js 20 ou superior. Não há variáveis de ambiente para configurar.

```bash
git clone https://github.com/VictorVolpi/volpi-saude.git
cd volpi-saude
npm install
npm run dev       # servidor de desenvolvimento
npm run build     # build de produção em dist/
npm run preview   # pré-visualiza o build
```

Outros comandos: `npm run lint`, `npm run typecheck` e `npm run images:optimize` (converte PNGs de `public/` em WebP).

**Deploy no Netlify:** comando de build `npm run build`, diretório publicado `dist`.

## Estrutura

```
src/
├── components/   # componentes de interface (detail/ = telas de doença)
├── data/         # conteúdo de doenças e vacinas (fonte única)
├── hooks/        # navegação, alto contraste, narração e avisos
├── lib/          # geolocalização e utilitários
└── pages/        # Início, Guia, Vacinas, Detalhe e Devs
```

## Privacidade

- Não há banco de dados, analytics nem cookies próprios. O checklist e a preferência de contraste ficam no `localStorage` do seu navegador.
- A busca de unidades envia o endereço digitado ao Nominatim e as coordenadas a servidores públicos da Overpass API (`overpass-api.de`, `overpass.kumi.systems` e `maps.mail.ru`). O GPS só é usado quando você pede e autoriza.
- "Como chegar" abre o Google Maps, e a fonte da interface é carregada do Google Fonts.

Dados de mapa © [contribuidores do OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL).

## Autor

**Victor Gonçalves Volpi**
[Portfólio](https://www.volpidev.com.br/) · [LinkedIn](https://www.linkedin.com/in/victor-volpi/) · [GitHub](https://github.com/VictorVolpi)

## Licença

Distribuído sob a licença MIT. Consulte o arquivo [LICENSE](LICENSE).
