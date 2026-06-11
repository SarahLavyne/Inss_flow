import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  Platform 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Banco de dados oficial para a triagem de Aposentadorias
const dadosAposentadorias = {
  1: {
    titulo: 'Aposentadoria Programada (Idade)',
    cor: '#E65F2B',
    oqueE: 'É o benefício concedido aos trabalhadores urbanos que atingem a idade mínima regulamentar e cumprem o tempo mínimo exigido de contribuição previdenciária.',
    quemDireito: 'Homens com idade mínima de 65 anos e Mulheres com idade mínima de 62 anos. Ambos os sexos necessitam comprovar uma carência mínima de 15 anos (180 contribuições) de recolhimento.',
    documentos: [
      'Documento de identificação oficial com foto e CPF;',
      'Carteira de Trabalho (CTPS) física ou digital e extrato do CNIS atualizado;',
      'Carnês de recolhimento (GPS) caso tenha contribuído por conta própria como autônomo;',
      'Certificados de reservista ou dispensa (para os homens).'
    ]
  },
  2: {
    titulo: 'Aposentadoria Rural',
    cor: '#EE8F5B',
    oqueE: 'Benefício destinado aos trabalhadores que exercem atividades do campo (produtor rural, meiro, parceiro, agricultor familiar ou pescador artesanal).',
    quemDireito: 'Homens com idade reduzida para 60 anos e Mulheres com idade reduzida para 55 anos. Exige-se a comprovação de 15 anos de efetivo exercício da atividade rural, mesmo que de forma descontínua.',
    documentos: [
      'Documento de identificação oficial com foto e CPF;',
      'Autodeclaração do Segurado Especial Rural preenchida corretamente;',
      'Documentos que comprovem a atividade (DAP/CAF, notas fiscais de produtor, contratos de arrendamento, títulos da terra);',
      'Certidões de batismo, casamento ou histórico escolar rural antigo.'
    ]
  },
  3: {
    titulo: 'Incapacidade Permanente',
    cor: '#F3A67A',
    oqueE: 'Antiga "Aposentadoria por Invalidez". É concedida ao trabalhador que for considerado totalmente incapaz para exercer qualquer atividade profissional e que não possa ser reabilitado.',
    quemDireito: 'Trabalhadores com qualidade de segurado ativa que passem por perícia médica do INSS. Exige-se carência mínima de 12 meses, exceto para acidentes ou doenças graves previstas em lei.',
    documentos: [
      'Documento de identificação oficial com foto e CPF;',
      'Laudos médicos, exames, relatórios clínicos e receitas médicas detalhadas;',
      'Atestado de afastamento emitido pela empresa (para trabalhadores com carteira assinada);',
      'Carteira de Trabalho ou guias de recolhimento.'
    ]
  },
  4: {
    titulo: 'Regras de Transição',
    cor: '#F9BE9B',
    oqueE: 'Modelos criados pela Reforma da Previdência (EC 103/2019) para quem já contribuía antes de 13/11/2019, evitando que entrem na regra nova mais severa.\n\n⚠️ PEGADINHA DO CÁLCULO DA MÉDIA SALARIAL:\nAntes da reforma, o cálculo descartava as 20% menores contribuições do segurado. Agora, a média leva em consideração 100% de todos os salários desde julho de 1994, sem descartar os mais baixos. Isso joga o valor final para baixo. O segurado recebe 60% dessa média + 2% por ano que ultrapassar 15 anos de contribuição (mulheres) ou 20 anos (homens). A única exceção de cálculo vantajoso é a Regra do Pedágio de 100%.',
    quemDireito: 'Existem 5 regras principais vigentes em 2026. A triagem deve identificar em qual o segurado se encaixa:\n\n' +
      '1️⃣ POR PONTOS (Idade + Tempo):\n' +
      '• Homens: 103 pontos e mínimo de 35 anos de contribuição.\n' +
      '• Mulheres: 93 pontos e mínimo de 30 anos de contribuição.\n' +
      '• Regra: A pontuação sobe 1 ponto todo ano até atingir o teto.\n\n' +
      '2️⃣ IDADE MÍNIMA PROGRESSIVA:\n' +
      '• Homens: 64 anos e 6 meses de idade + 35 anos de contribuição.\n' +
      '• Mulheres: 59 anos e 6 meses de idade + 30 anos de contribuição.\n' +
      '• Regra: A idade mínima exigida sobe 6 meses a cada ano.\n\n' +
      '3️⃣ PEDÁGIO DE 50% (Para quem faltava menos de 2 anos para aposentar em 2019):\n' +
      '• Requisito: Ter mais de 28 anos de contribuição (mulher) ou 33 anos (homem) em 13/11/2019.\n' +
      '• Pedágio: Deve trabalhar o tempo que faltava + 50% desse tempo.\n' +
      '• ⚠️ PEGADINHA: Sofre aplicação do Fator Previdenciário, o que costuma reduzir muito o valor do benefício se o segurado for jovem.\n\n' +
      '4️⃣ PEDÁGIO DE 100% (A mais vantajosa em valor de benefício):\n' +
      '• Idade Fixa: Homens 60 anos / Mulheres 57 anos.\n' +
      '• Pedágio: Deve trabalhar o dobro do tempo que faltava para se aposentar em 13/11/2019.\n' +
      '• Vantagem: O cálculo paga 100% da média salarial, sem redutores de porcentagem ou fator previdenciário.\n\n' +
      '5️⃣ TRANSIÇÃO DA APOSENTADORIA POR IDADE:\n' +
      '• Homens: 65 anos de idade e 15 anos de contribuição.\n' +
      '• Mulheres: Estabilizou em 62 anos de idade e 15 anos de contribuição.',
    documentos: [
      'Documento de identificação oficial com foto e CPF;',
      'Simulação detalhada de aposentadoria extraída diretamente do portal Meu INSS;',
      'Carteiras de Trabalho (CTPS) completas para conferir as datas de entrada e saída dos vínculos;',
      'Extrato do CNIS atualizado para verificar se há indicadores de pendência (como AVISO-IND ou PREC-MENOR);',
      'Certidão de Tempo de Contribuição (CTC) se averbou período de serviço público.'
    ]
  }
};

export default function DetalhamentoAposentadoriasScreen({ navesgarPara, parametros }) {
  const idSelecionado = parametros?.tipo || 1;
  const info = dadosAposentadorias[idSelecionado];

  const [abaAtiva, setAbaAtiva] = useState('oqueE');

  return (
    <View style={styles.container}>
      
      {/* CABEÇALHO PADRÃO DO INSS FLOW */}
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Aposentadorias')}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.tituloApp}>INSS FLOW</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* IDENTIFICAÇÃO DA CATEGORIA */}
        <View style={styles.tituloSecaoContainer}>
          <View style={[styles.indicadorCor, { backgroundColor: info.cor }]} />
          <Text style={styles.tituloSecao}>{info.titulo}</Text>
        </View>

        {/* ABAS DE NAVEGAÇÃO INTERNA */}
        <View style={styles.abasContainer}>
          <TouchableOpacity 
            style={[styles.abaBotao, abaAtiva === 'oqueE' && styles.abaBotaoAtiva]} 
            onPress={() => setAbaAtiva('oqueE')}
          >
            <Text style={[styles.abaTexto, abaAtiva === 'oqueE' && styles.abaTextoAtiva]}>O que é?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.abaBotao, abaAtiva === 'quemDireito' && styles.abaBotaoAtiva]} 
            onPress={() => setAbaAtiva('quemDireito')}
          >
            <Text style={[styles.abaTexto, abaAtiva === 'quemDireito' && styles.abaTextoAtiva]}>Quem tem direito?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.abaBotao, abaAtiva === 'documentos' && styles.abaBotaoAtiva]} 
            onPress={() => setAbaAtiva('documentos')}
          >
            <Text style={[styles.abaTexto, abaAtiva === 'documentos' && styles.abaTextoAtiva]}>Documentos</Text>
          </TouchableOpacity>
        </View>

        {/* CONTEÚDO DINÂMICO BASEADO NA ABA */}
        <View style={styles.caixaConteudo}>
          {abaAtiva === 'oqueE' && (
            <Text style={styles.textoConteudo}>{info.oqueE}</Text>
          )}

          {abaAtiva === 'quemDireito' && (
            <Text style={styles.textoConteudo}>{info.quemDireito}</Text>
          )}

          {abaAtiva === 'documentos' && (
            <View>
              <Text style={styles.subtituloDocumento}>Documentação Obrigatória:</Text>
              {info.documentos.map((doc, index) => (
                <View key={index} style={styles.itemDocumento}>
                  <MaterialCommunityIcons name="checkbox-marked-circle-outline" size={20} color="#003366" />
                  <Text style={styles.textoDocItem}>{doc}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* ALERTA CANAIS DE ATENDIMENTO FIXO DIGITAL */}
        <View style={styles.alertaCanais}>
          <View style={styles.alertaHeader}>
            <MaterialCommunityIcons name="alert-circle" size={24} color="#C62828" />
            <Text style={styles.alertaTitulo}>⚠️ Atenção Importante para a Triagem</Text>
          </View>
          <Text style={styles.alertaTexto}>
            A entrada e o requerimento deste benefício acontecem <Text style={styles.destaqueAlerta}>exclusivamente</Text> de forma remota através dos canais digitais do <Text style={styles.destaqueAlerta}>Aplicativo Meu INSS</Text> ou pelo telefone da Central de Atendimento <Text style={styles.destaqueAlerta}>135</Text>. Não há necessidade de deslocamento à agência para o pedido inicial.
          </Text>
        </View>

      </ScrollView>

      {/* BARRA DE NAVEGAÇÃO INFERIOR */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="home-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('ChatEstagiarios')}>
          <MaterialCommunityIcons name="forum-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Perfil')}>
          <MaterialCommunityIcons name="account-circle-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Perfil</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 65 : 55,
    paddingBottom: 40,
    backgroundColor: '#EAEFF3',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    position: 'relative',
  },
  tituloApp: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#003366',
    letterSpacing: 1.2,
    marginTop: 12,
  },
  botaoVoltar: {
    position: 'absolute',
    left: 20,
    top: Platform.OS === 'ios' ? 70 : 60,
  },
  scrollContent: {
    paddingHorizontal: 25,
    paddingTop: 30,
    paddingBottom: 100,
  },
  tituloSecaoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  indicadorCor: {
    width: 6,
    height: 28,
    borderRadius: 3,
    marginRight: 12,
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#003366',
  },
  abasContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#E6EEF4',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  abaBotao: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  abaBotaoAtiva: {
    backgroundColor: '#FFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  abaTexto: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  abaTextoAtiva: {
    color: '#003366',
    fontWeight: 'bold',
  },
  caixaConteudo: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    minHeight: 180,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    marginBottom: 25,
  },
  textoConteudo: {
    fontSize: 14,
    color: '#444',
    lineHeight: 22,
  },
  subtituloDocumento: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 15,
  },
  itemDocumento: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 10,
  },
  textoDocItem: {
    fontSize: 14,
    color: '#444',
    flex: 1,
    lineHeight: 18,
  },
  alertaCanais: {
    backgroundColor: '#FFEBEE',
    borderWidth: 1,
    borderColor: '#FFCDD2',
    borderRadius: 16,
    padding: 16,
  },
  alertaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  alertaTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#C62828',
  },
  alertaTexto: {
    fontSize: 13,
    color: '#333',
    lineHeight: 20,
    textAlign: 'justify',
  },
  destaqueAlerta: {
    fontWeight: 'bold',
    color: '#C62828',
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 60,
    backgroundColor: '#E6EEF4',
    borderTopWidth: 1,
    borderTopColor: '#D3E0EA',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabTexto: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
});