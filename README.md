# Secretaria de Igreja - PWA + EXE Offline

Sistema para secretaria de igreja com layout estilo Windows clássico, pensado para publicar no Netlify e também empacotar como aplicativo `.exe` offline.

## O que já vem pronto

- Cadastro de membros com foto, situação, cargo, família, departamento e histórico.
- Visitantes e novos convertidos.
- Famílias.
- Departamentos e ministérios.
- Agenda da igreja.
- Escalas de trabalho.
- Presença e frequência.
- Financeiro com entradas, saídas, categorias e resumo.
- Patrimônio.
- Atas e assembleias.
- Usuários e permissões locais.
- Comunicação com listas de telefones/e-mails e atalho para WhatsApp.
- Relatórios de todos os módulos em PDF.
- Relatórios de todos os módulos em Excel `.xlsx`.
- Relatório geral em PDF e Excel.
- Relatório de aniversariantes do mês.
- Resumo financeiro.
- Geração de carteirinhas de membros em PDF.
- Geração de certificado de batismo em PDF.
- Carta de recomendação e carta de transferência em PDF.
- Backup e restauração por arquivo JSON.
- PWA instalável e com cache offline.

## Como publicar no Netlify por arrastar

O app é estático e não precisa de build.

1. Abra a pasta `app`.
2. Arraste a pasta `app` para o deploy manual do Netlify.
3. Se usar Git no Netlify, o arquivo `netlify.toml` já aponta `publish = "app"`.

## Como testar no computador

Opção simples:

1. Abra `app/index.html` no navegador.

Opção com servidor local:

```bash
npx http-server app
```

## Como gerar o `.exe` offline no Windows

1. Instale o Node.js LTS.
2. Abra esta pasta no Windows.
3. Dê dois cliques em:

```text
build-exe.cmd
```

Ele executa:

```bash
npm install
npx electron-builder --win nsis portable --x64
```

Os arquivos sairão na pasta `release`:

- instalador `.exe`;
- versão portátil `.exe`.

## Banco de dados

Esta versão usa armazenamento local do navegador/app. Isso significa que os dados ficam no computador ou no navegador usado. Use **Configurações e Backup > Exportar backup JSON** com frequência.

Para uso com vários computadores ao mesmo tempo, login real por usuário, auditoria forte e banco centralizado, o próximo passo é criar uma versão com backend e banco de dados, por exemplo PostgreSQL, MySQL, Firebase ou Supabase.

## Segurança

O módulo de PIN é uma proteção local simples. Ele não substitui autenticação profissional em servidor.

## Observação importante

A geração de PDF e Excel foi feita sem bibliotecas externas, para o app funcionar como PWA/offline mesmo depois de publicado ou empacotado.
