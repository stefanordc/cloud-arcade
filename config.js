// Configuração do Cloud Arcade
// Você também pode alterar tudo direto pelo botão "Configurar Nuvem" na interface web.
window.ARCADE_CONFIG = {
  // Nome da pasta que você subiu no Google Drive (ex: "Videogames" ou "upload-para-nuvem")
  driveFolderName: "Videogames",

  // Opcional: preencha seu OAuth Client ID do Google Cloud para não precisar digitar no navegador
  // Veja o passo a passo completo no arquivo GUIA_PUBLICACAO.md
  googleClientId: "",

  // Opcional: URL pública/privada de um bucket Cloudflare R2, S3 ou servidor próprio
  // Exemplo: "https://pub-xxxxxxxxxxxx.r2.dev"
  cloudBaseUrl: "",

  // CDN oficial do EmulatorJS (cores de SNES e PS1 em WebAssembly)
  emulatorCdn: "https://cdn.emulatorjs.org/stable/data/",

  // Idioma do emulador
  language: "pt-BR",
};
