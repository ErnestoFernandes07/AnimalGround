# Contas e criação de partidas — 3.2.0

Atualização de 02/12/2026. A entrada tem abas **Jogar** e **Minha conta**. **Opções da partida** é recolhível; seus campos são dropdowns. O jogo por `index.html` continua funcionando offline, como convidado.

## Conta no servidor

Inicie `SERVIDOR.cmd` e abra o endereço do servidor. Em Minha conta, informe usuário e senha e escolha Criar conta ou Entrar. O usuário aceita 3–28 letras/números, hífen e sublinhado, sem distinguir maiúsculas. A senha aceita qualquer valor não vazio, inclusive `123`, até 1024 bytes. Não exige e-mail, composição ou comprimento mínimo adicional.

Na conta, **Entrar na taverna** cria uma expedição individual privada no servidor, com sete bots. Salas com amigos também registram os resultados dos participantes autenticados. O nome vem da conta, não do pedido enviado pelo cliente. É necessário sair da sala antes de trocar de conta. O botão ♙ permite consultar o perfil durante a partida.

Estatísticas:

- Partidas: resultados concluídos da conta neste servidor.
- Vitórias: colocação 1; Top 4: colocações 1–4, incluindo vitórias.
- Composição mais usada: classificação do campo permanente ao encerrar a participação; conta uma vez por partida concluída. Empates usam o ID em ordem alfabética. “Em formação” é um resultado válido, não uma composição inventada.
- Últimas dez participações mostram colocação/composição; abandonos ficam identificados e não concedem vitória ou Top 4.

O servidor registra a colocação quando ela se torna definitiva, mesmo se os bots ainda estiverem concluindo o lobby. Cada participação tem um identificador único, impedindo contagem duplicada ao atualizar, reconectar ou sair depois do resultado. Não há rota para enviar vitórias do navegador. Saves importados e partidas offline/convidado não entram retroativamente na conta. Configurações diferentes são contadas juntas; não é ranking competitivo.

Contas, hashes de senha, sessões e resultados ficam em `.local/accounts.json`, fora do Git/pacote e das rotas públicas. Escrita atômica por arquivo temporário; erro de leitura não recria silenciosamente o banco. Preserve essa pasta no backup e ao atualizar o servidor. Contas persistem após reinício; as salas/partidas em andamento continuam em memória e se encerram ao parar o processo. Uma conta é compartilhada entre dispositivos que acessam **o mesmo servidor**, não entre servidores independentes. Não há recuperação de senha por e-mail nesta versão.

Senhas usam scrypt com salt aleatório de 16 bytes e parâmetros N=32768, r=8, p=3; comparação de hashes em tempo constante. Referências: [Node crypto](https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback), [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Sessões aleatórias de 256 bits, com digest no disco, expiram em 30 dias; login renova e logout revoga. Cookies HttpOnly/SameSite=Strict. Cadastro/login têm limite de tentativas e quatro derivações simultâneas. Para hospedagem pública, o operador precisa fornecer HTTPS e iniciar com `FAUNA_SECURE_COOKIES=1`; não foi configurado domínio, certificado, proxy ou acesso externo nesta entrega.

## Configuração

| Campo | Padrão | Opções na tela |
| --- | --- | --- |
| Vida inicial | 40 | 10, 20, 30, 40, 50, 60, 80, 100 |
| Ouro máximo por rodada | 10 | 5, 8, 10, 12, 15, 20 |
| Animais no campo | 7 | 5–10 |
| Recrutamento | Sem tempo | Sem tempo, 1 min, 2 min |

Vida/renda valem igualmente para todos. Todos começam com três ouros; a renda base é `min(máximo escolhido, rodada + 2)`. A sobra é substituída ao mudar de rodada; vendas podem elevar o saldo acima da renda. A Capivara acrescenta até cinco à renda base escolhida, preservando seu comportamento padrão de 10→15. Seus textos na partida acompanham o limite configurado. A mão permanece com dez vagas. Saves antigos sem os campos novos continuam usando 40/10.

**Nível padrão dos bots** define todos. Em **Escolher cada adversário → Personalizar os sete bots**, cada vaga pode receber um nível diferente:

- Explorador: busca curta, dois cenários na avaliação básica; adequado para experimentar.
- Guardião: busca intermediária, oito cenários básicos.
- Predador: doze cenários básicos e mais candidatos de posicionamento; pode demorar mais.

São níveis da política adaptativa atual, com as mesmas regras e recursos. Os nomes não representam os agentes experimentais Explorador v1/Estrategista da GUI de pesquisa; esses permanecem separados. O número efetivo de combates varia por ramo. Os rótulos não provam uma ordem de força contra humanos. Nas salas, pessoas ocupam vagas; somente as vagas restantes usam a configuração dos bots.

## Aparência e validação

Os nomes das habilidades na descrição são destacados com a cor exata da aura: Ataque duplo azul claro, Renascer rosa, Ao morrer lilás, fim do turno verde etc. O restante do texto continua legível e o nome escrito não depende da cor. Aplica-se também ao descritivo completo, douradas e dicionário. Texto é escapado antes de receber a marcação.

[QA dirigido](reports/verificacao-contas.json): cadastro/login com `123`, perfil em desktop/celulares emulados, regras e bots personalizados, habilidade colorida, uma participação real encerrada, atualização sem duplicação e novo login preservando estatística. [Quatro lobbies funcionais](reports/verificacao-configuracao.json), com todas as operações/estados/combates e fontes preservados localmente: dois pareados confirmam igualdade rodada a rodada da configuração padrão com a 3.1.0; dois verificam regras opcionais. São testes funcionais, não um estudo de equilíbrio.

Os seis protocolos visuais integrais da 3.1.0 permanecem históricos, com hashes e snapshots originais. Não foram reexecutados integralmente nesta revisão. A auditoria distingue esses registros do relatório dirigido atual. O catálogo de cartas e habilidades é idêntico; a coorte de 64 lobbies 3.1.0 não foi reetiquetada como estudo das opções novas. Nenhum aparelho físico ou conexão entre provedores foi testado.

## Diagnóstico de cadastro — 3.3.1

A tela esclarece que `123` pode ser a senha; o usuário exige 3–28 caracteres. Resposta 404 ou HTML na API indica endereço sem contas/servidor antigo e orienta reiniciar SERVIDOR.cmd. Falhas de rede e prazo de 15 segundos têm mensagens próprias; o formulário é liberado e os dados digitados permanecem para nova tentativa. Cadastro e login simples foram verificados em servidor de teste com banco isolado. O localhost:3000 aberto na investigação retornou 404; não foi encerrado para preservar salas em andamento.

Revisão 3.4.0: motor compartilhado passou a usar Marés por unidade e herança explícita. Contas, opções, privacidade e protocolo de salas preservados; testes e protocolos online atuais passaram. Reiniciar o servidor após atualizar os arquivos.
