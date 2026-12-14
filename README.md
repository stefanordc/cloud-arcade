# Guia Final — Cloud Arcade Online (SNES & PS1)

Quase tudo já foi feito e publicado automaticamente para você:

- **Site no ar:** https://stefanordc.github.io/cloud-arcade/
- **Repositório GitHub:** https://github.com/stefanordc/cloud-arcade
- **Projeto Google Cloud (Google Drive API já ativada):** `cloud-arcade-stefanordc`
- **Jogos otimizados prontos para upload (`2,4 GB`):** `web-arcade/upload-para-nuvem/` (6 PS1 em `.chd` + 4 SNES + seu save `.srm` do Zelda)

---

## Faltam apenas 2 ações rápidas no seu navegador (por segurança do Google)

### 1. Subir a pasta de jogos para o seu Google Drive
1. Abra [drive.google.com](https://drive.google.com).
2. Arraste a pasta **`web-arcade/upload-para-nuvem`** para o seu **Meu Drive**.
   - *(O site detecta automaticamente tanto o nome `upload-para-nuvem` quanto `Videogames` — renomear é opcional!)*

### 2. Criar o Client ID OAuth no seu projeto `cloud-arcade-stefanordc` (leva ~1 minuto)
O projeto e a **Google Drive API** já estão criados e ativados. Só falta gerar o ID de login na tela web do Google Cloud:

1. **Tela de permissão (Consent Screen):**
   - Abra: https://console.cloud.google.com/auth/overview?project=cloud-arcade-stefanordc
   - Clique em **Primeiros passos** (ou **Configurar tela de permissão**):
     - Nome do app: `Cloud Arcade`
     - E-mail de suporte / contato: `stefanobrunofaria@gmail.com`
     - Público-alvo: **Externo**
   - Em **Público-alvo → Usuários de teste**, adicione `stefanobrunofaria@gmail.com`.
2. **Criar Client ID OAuth:**
   - Abra: https://console.cloud.google.com/auth/clients/create?project=cloud-arcade-stefanordc
   - Tipo de aplicativo: **Aplicativo da Web**
   - Em **Origens JavaScript autorizadas**, adicione exatamente:
     - `https://stefanordc.github.io`
     - *(opcional para testar localmente)* `http://localhost:8080`
   - Clique em **Criar** e copie o **ID do cliente** (`...apps.googleusercontent.com`).
3. **Conectar:**
   - Abra https://stefanordc.github.io/cloud-arcade/
   - Clique em **Configurar Nuvem**, cole o **ID do cliente** e clique em **Salvar e Conectar Drive**.

*(Dica: se quiser que o Client ID fique fixo no site para não precisar colar em outros PCs/celulares, basta colar em `web-arcade/app/config.js` e enviar para o repositório `stefanordc/cloud-arcade` — ou me mandar o Client ID aqui que eu atualizo e publico pra você!)*

---

## Passo Final: Liberar os ~5 GB do seu PC

Depois de subir `upload-para-nuvem` no Google Drive e confirmar que os jogos abrem em https://stefanordc.github.io/cloud-arcade/, rode:

```bash
./web-arcade/limpar-pc.sh
```

Ele pede confirmação (`APAGAR`) e remove `PS1/`, `Super Nintendo/` e `web-arcade/upload-para-nuvem/`, liberando todo o espaço do seu PC.
