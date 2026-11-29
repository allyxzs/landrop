<div align="center">
  <img src="public/logo.svg" width="88" alt="LanDrop" />
  <h1>LanDrop</h1>
  <p><strong>Seus arquivos, por perto.</strong><br/>Compartilhe arquivos e pastas entre dispositivos na mesma rede local — sem internet, sem contas e sem cabos.</p>
  <p>
    <img src="https://img.shields.io/badge/status-MVP-31977f?style=for-the-badge" alt="Status MVP" />
    <img src="https://img.shields.io/badge/Node.js-20%2B-43853d?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/React-18-20232a?style=for-the-badge&logo=react&logoColor=61dafb" alt="React" />
    <img src="https://img.shields.io/badge/rede-local-6e69bd?style=for-the-badge" alt="Rede local" />
  </p>
</div>

<br/>

## Uma sala local para compartilhar

Abra o LanDrop em um computador da rede e entre pelo celular usando o QR Code. Os arquivos ficam no dispositivo que iniciou a sala e podem ser baixados pelos outros participantes enquanto estiverem conectados.

<div align="center">
  <img src="docs/screenshot.svg" alt="Prévia da interface do LanDrop em desktop" width="100%" />
  <br/><br/>
  <img src="docs/transfer-preview.gif" alt="Animação da transferência de arquivo com progresso e velocidade" width="720" />
</div>

## O que já funciona

| Recurso | Como funciona |
| --- | --- |
| **Sala na rede local** | O servidor Node informa os endereços IPv4 disponíveis para abrir a interface em outros dispositivos. |
| **Presença em tempo real** | WebSockets mostram os dispositivos conectados e quando entram ou saem. |
| **Convite por QR Code** | Gere um QR Code e um link para abrir a sala no celular. |
| **Arquivos e pastas** | Escolha vários arquivos, arraste para a tela ou selecione uma pasta. Os caminhos relativos são preservados na lista. |
| **Progresso e velocidade** | Veja o andamento e a taxa aproximada durante cada envio. |
| **Downloads compartilhados** | Cada participante pode baixar os arquivos da sala ou removê-los. |
| **Sem cadastro** | O nome do dispositivo fica salvo apenas no navegador local. |

## Como a transferência funciona

O servidor local hospeda a sala e recebe os arquivos por HTTP em fluxo, sem carregar o arquivo inteiro na memória. O WebSocket atualiza presença, lista de arquivos e progresso. O servidor atua como ponto local de encontro; não há serviço de nuvem nem pareamento direto por WebRTC nesta versão.

```mermaid
flowchart LR
  A[Computador anfitrião] -->|sala e arquivos| B[Servidor LanDrop na rede local]
  C[Celular via QR Code] <-->|WebSocket e downloads| B
  D[Outro computador] <-->|WebSocket e downloads| B
```

## Tecnologias

**React · Vite · Node.js · Express · Socket.IO · QR Code**

## Privacidade e armazenamento

- Todo o tráfego do MVP permanece na rede local.
- Os arquivos recebidos são gravados em `server/uploads/` no computador anfitrião.
- Os metadados da sala ficam na memória do servidor; ao reiniciar, a lista é limpa.
- Use a sala em uma rede confiável. Qualquer dispositivo que consiga abrir o endereço local pode entrar e baixar os arquivos disponíveis.

## Estrutura

```text
landrop/
├── client/          # Interface React
├── public/          # Ícone e marca
├── server/          # API local, presença e arquivos recebidos
└── docs/            # Prévia da interface e animação
```

<div align="center">
  <sub>LanDrop · Compartilhamento simples, de perto.</sub>
</div>
