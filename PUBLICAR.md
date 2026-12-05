# Colocar o ToolLife em operação

## API e banco

Use no GitHub a versão que contém server/api.mjs e render.yaml. No Render, selecione New → Blueprint, conecte esse repositório e selecione a branch com estas mudanças. Confira o preço do serviço Starter e do disco antes de confirmar. O serviço roda uma instância Node 24 e cria o banco SQLite automaticamente no disco persistente /var/data. Copie a URL HTTPS atribuída e abra /health. O retorno esperado é {"ok":true}.

## Acesso da clínica e do técnico

No Shell do próprio serviço Render, crie uma conta por pessoa. Use o mesmo identificador de clínica para os usuários que devem compartilhar chamados e um identificador diferente para cada outra clínica. Substitua os exemplos e escolha uma senha diferente de pelo menos 12 caracteres para cada conta. O comando não exibe a senha digitada.

```bash
read -rsp 'Senha da gestora: ' TOOLIFE_PASSWORD && echo
TOOLIFE_PASSWORD="$TOOLIFE_PASSWORD" node server/api.mjs user gestora@example.org 'Gestora' clinica-centro clinica
unset TOOLIFE_PASSWORD
read -rsp 'Senha do técnico: ' TOOLIFE_PASSWORD && echo
TOOLIFE_PASSWORD="$TOOLIFE_PASSWORD" node server/api.mjs user tecnico@example.org 'Técnico' clinica-centro tecnico
unset TOOLIFE_PASSWORD
```

Entregue cada senha diretamente ao titular. O login permanece em memória enquanto o app está aberto e expira em oito horas. O piloto usa contas provisionadas pelo administrador. Configure backups do disco e teste uma restauração antes de usar dados reais.

## APK Android

No projeto local, com Node 24 e a conta Expo que tem acesso ao projeto EAS configurado em app.json:

```bash
npm ci
npx eas-cli login
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://SEU-SERVICO.onrender.com --visibility plaintext
npx eas-cli build --platform android --profile preview
```

Substitua a URL pelo endereço real da API, sem /health. Se a variável já existir, atualize-a no painel Expo. Instale o APK usando o link entregue pelo EAS. Para testar com o servidor Expo de desenvolvimento, defina a mesma variável em .env e rode npm start. Para publicação na Play Store, configure a mesma variável no ambiente production, gere o build com --profile production e envie o AAB ao Google Play Console.

## Aceite do piloto

Entre como clínica, abra um chamado, entre no outro aparelho como técnico da mesma clínica, aguarde até dez segundos e assuma o chamado. Registre uma atualização, conclua e confira o histórico no primeiro aparelho. Reinicie o app, faça login e confirme o protocolo. Uma conta de outra clínica deve ver uma fila separada.
