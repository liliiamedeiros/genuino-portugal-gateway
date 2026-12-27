# Segurança do site: CSP, HSTS e COOP

## Situação confirmada

A resposta HTTPS da página inicial publicada contém `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options: nosniff` e `Referrer-Policy: strict-origin-when-cross-origin`. Não contém CSP nem COOP.

O ficheiro `public/_headers` declara COOP, mas a documentação do Lovable confirma que esse ficheiro não configura os cabeçalhos do alojamento. Alterá-lo não resolveria os avisos em produção. Isto corrige a informação dada anteriormente na conversa sobre o efeito desse ficheiro.

O projeto tem duas entradas HTML, para o site e para a administração. Usa estilos incorporados no HTML de produção, imagens públicas do Lovable Cloud, mapas, vídeos e visitas virtuais. Essas funcionalidades devem continuar disponíveis.

## Objetivo

Restringir os recursos que o site pode carregar sem interromper imagens, contacto, administração, partilhas, vídeos ou a pré-visualização no editor. Distinguir proteção efetiva no navegador de cabeçalhos que só o alojamento pode fornecer.

## Plano de implementação

### 1. Confirmar todos os pontos de compatibilidade

- Inventariar recursos carregados nas páginas públicas, detalhes de imóveis e portfólio, contacto e entrada na administração.
- Verificar os caminhos de imagens, conversões e migrações, bem como eventuais serviços de análise configurados.
- Conferir scripts inseridos pelo alojamento e pelo editor antes de definir as origens autorizadas.
- Não alterar dados, permissões de utilizadores nem serviços existentes.

### 2. Aplicar CSP onde o projeto consegue fazê-lo

- Gerar uma política CSP no HTML de produção do site e da administração, antes dos recursos que ela deve proteger.
- Restringir scripts, ligações ao Lovable Cloud, fontes, imagens e conteúdos incorporados às necessidades verificadas.
- Bloquear plugins e limitar a alteração da URL-base.
- Usar hashes para scripts estáticos incorporados quando necessário; não autorizar genericamente scripts inline ou avaliação dinâmica para contornar erros.
- Preservar os estilos necessários à apresentação atual, documentando qualquer exceção inevitável.
- Manter a política de desenvolvimento compatível com a atualização automática e com a pré-visualização no editor.
- Não adicionar restrições que impeçam o editor de apresentar o site num iframe.

Uma CSP em HTML é uma proteção real, mas não equivale a um cabeçalho HTTP: não oferece todas as diretivas nem o modo de relatório disponível através de cabeçalhos. Não será apresentada como solução completa para todos os avisos do PageSpeed.

### 3. Preservar e verificar HSTS

- Manter a proteção HSTS já enviada pelo alojamento.
- Verificar a sua presença também nas páginas de detalhe e de administração após a publicação.
- Não adicionar uma meta tag HSTS, porque não substitui o cabeçalho.
- Não solicitar preload nem alterar o âmbito de subdomínios sem necessidade.

### 4. Tratar COOP com transparência

- Não simular COOP através de uma meta tag ou de configurações que o Lovable ignora.
- Preparar a verificação do cabeçalho esperado e indicar claramente que a configuração efetiva permanece dependente do alojamento.
- Se for necessário controlar COOP, a opção é servir o frontend num alojamento com configuração de cabeçalhos. Essa mudança exige uma decisão separada do utilizador e não faz parte desta implementação.
- Num alojamento configurável, avaliar `same-origin-allow-popups` para preservar autenticação e partilhas; não impor isolamento mais restritivo sem testes.

### 5. Testar e confirmar o resultado publicado

- Acrescentar testes para a presença da CSP nas duas entradas, restrições de scripts e compatibilidade com os recursos autorizados.
- Verificar a página inicial, portfólio, imóveis, detalhes, contacto e entrada na administração, observando violações CSP.
- Conferir imagens, mapas, vídeos, visitas virtuais e pré-visualização. Fluxos que precisem de uma conta de teste serão identificados como não exercitados se ela não estiver disponível.
- Acrescentar uma validação dos cabeçalhos reais em produção, distinguindo CSP em HTML de CSP em cabeçalho e indicando ausência de COOP sem declarar sucesso indevido.
- Após publicação, repetir a verificação e reportar o que está efetivamente ativo. Sem publicação, a confirmação fica limitada à versão de pré-visualização e ao HTML gerado.

## Detalhes técnicos

- Pontos previstos: `index.html`, `admin/index.html`, geração de HTML em `vite.config.ts`, testes e script de verificação.
- A política deve ser calculada a partir do HTML final, depois da transformação que incorpora CSS, para evitar hashes desatualizados.
- As origens de vídeos, visitas virtuais e mapas devem manter compatibilidade com as regras atuais de `src/lib/embedUrlAllowlist.ts`, incluindo subdomínios autorizados.
- A validação HTTP verificará a resposta final após redirecionamentos; não usará o conteúdo de `_headers` como prova de proteção.
- Nenhuma alteração à base de dados ou aos ficheiros de imagens é necessária.

## Critérios de conclusão

- CSP presente e exercitada no HTML de produção das duas entradas, sem bloqueios indevidos nos fluxos testados.
- HSTS confirmado nas respostas publicadas verificadas.
- Estado de COOP informado corretamente: confirmado apenas se o cabeçalho aparecer na resposta real; caso contrário, permanece uma limitação do alojamento.
- Sem promessa de eliminar todos os avisos de cabeçalhos do PageSpeed enquanto o alojamento não permitir configurá-los.
