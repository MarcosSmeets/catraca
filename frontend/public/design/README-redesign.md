# Redesign mock vs app Next

O HTML estático em [`redesign.html`](./redesign.html) e os módulos em [`redesign/`](./redesign/) são o **protótipo de referência** para auth pública, perfil e painel admin.

Ao mudar layout ou copy desses fluxos, prefira:

1. Atualizar o app em `frontend/src/app` (login, cadastro, profile, admin).
2. Espelhar a mudança no mock em `redesign/*.jsx` para o hub de design continuar alinhado ao produto.

Tokens e classes compartilhadas vivem em [`../src/app/globals.css`](../src/app/globals.css) (fonte de verdade no Next) e em [`shared/tokens.css`](./shared/tokens.css) para páginas estáticas.
