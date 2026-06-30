# TJSP Pirituba RP - Site para GitHub Pages

Site estático 100% funcional em HTML, CSS e JavaScript puro.

## Como publicar no GitHub Pages

1. Crie um repositório no GitHub.
2. Envie todos os arquivos desta pasta para a raiz do repositório.
3. No GitHub, acesse `Settings` -> `Pages`.
4. Em `Build and deployment`, escolha `Deploy from a branch`.
5. Selecione a branch `main` e a pasta `/root`.
6. Salve e aguarde o link do GitHub Pages ficar disponível.

## O que o painel faz

- Cadastro e exclusão de processos criminais, cíveis e administrativos.
- Controle de alvarás administrativos.
- Controle de autorização para porte de arma.
- Fila de atendimento do Cartório Judicial.
- Publicações no Diário Oficial.
- Visualização da estrutura organizacional.
- Checklist das fases de implantação.
- Exportação dos dados em JSON.
- Persistência automática no navegador via `localStorage`.

Os dados ficam salvos no navegador de quem usa o painel. Para um banco de dados real compartilhado entre várias pessoas, será necessário conectar o site a um backend ou serviço como Firebase/Supabase.
