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

const dadosPensoes = {
  1: {
    titulo: 'Pensão por Morte Urbana',
    cor: '#7B2CBF',
    oqueE: 'Benefício pago aos dependentes do trabalhador urbano que faleceu, estava aposentado ou mantinha a qualidade de segurado na data do óbito.\n\n⚠️ REGRA DA DURAÇÃO (IMPORTANTÍSSIMO):\nA duração do benefício para cônjuges/companheiros varia conforme a idade do dependente na data do óbito, desde que o segurado tenha pago ao menos 18 contribuições e o casamento/união estável tivesse mais de 2 anos. Se houver menos de 18 contribuições ou união recente, a pensão dura APENAS 4 meses.',
    quemDireito: 'Dependentes divididos em classes prioritárias (a existência de uma classe exclui as seguintes):\n\n• Classe 1: Cônjuge, companheiro(a) em união estável, e filhos menores de 21 anos ou inválidos (dependência econômica presumida);\n• Classe 2: Pais (precisam comprovar dependência econômica);\n• Classe 3: Irmãos menores de 21 anos ou inválidos (precisam comprovar dependência econômica).',
    documentos: [
      'Certidão de Óbito do segurado falecido;',
      'Documento de identificação oficial com foto e CPF do requerente e do falecido;',
      'Documentos que comprovem o vínculo familiar (Certidão de Casamento ou provas de união estável);',
      'CTPS, carnês ou extrato do CNIS para comprovar as contribuições urbanas do falecido;',
      'Para união estável sem papel: comprovantes de endereço em comum, contas conjuntas, apólices, fotos ou certidão de filhos comuns (mínimo de 2 provas).'
    ]
  },
  2: {
    titulo: 'Pensão por Morte Rural',
    cor: '#9D4EDD',
    oqueE: 'Benefício concedido aos dependentes do trabalhador considerado Segurado Especial (agricultor familiar, pescador artesanal, extrativista) que faleceu em atividade rústica.\n\n⚠️ CARACTERÍSTICA CHAVE:\nO trabalhador rural não precisa necessariamente estar contribuindo mensalmente com carnê, mas é obrigatório provar o efetivo exercício da atividade rural nos meses anteriores ao óbito.',
    quemDireito: 'Cônjuge, companheiro(a) e filhos do trabalhador rural que comprovem a dependência e a condição de segurado especial do falecido.\n\n💡 DICA DE TRIAGEM:\nAs regras de idade do dependente e o tempo de duração da pensão para o cônjuge seguem o mesmo padrão da pensão urbana, porém focando na atividade rural de subsistência.',
    documentos: [
      'Certidão de Óbito do trabalhador rural;',
      'Documentos de identidade e CPF do falecido e do dependente;',
      'Autodeclaração do Segurado Especial preenchida eletronicamente ou manuscrita;',
      'Documentos da terra (INCRA, ITR, contrato de parceria, meação, arrendamento ou bloco de notas do produtor);',
      'Certidões de nascimento, casamento ou histórico escolar que qualifiquem o falecido como "lavrador" ou "agricultor".'
    ]
  },
  3: {
    titulo: 'Pensão Especial (Hanseníase/Talidomida)',
    cor: '#C77DFF',
    oqueE: 'Indenizações especiais devidas a públicos específicos afetados por contextos históricos de saúde pública no país:\n\n• Hanseníase: Devida a pessoas isoladas compulsoriamente em hospitais-colônia até 31/12/1986.\n• Talidomida: Devida a pessoas com síndrome da talidomida (deformidade física causada pelo uso do medicamento por gestantes na época). Non-previdenciária, intransferível e Vitalícia.',
    quemDireito: '• Cidadãos vítimas de isolamento forçado por Hanseníase no Brasil;\n• Pessoas diagnosticadas com a embriopatia da Talidomida cuja correlação seja constatada via perícia médica específica do INSS.',
    documentos: [
      'Documentos de identificação (RG e CPF);',
      'Prontuários médicos antigos, fichas de internação em sanatórios ou colônias (para Hanseníase);',
      'Laudos clínicos históricos e fotografias da época do nascimento/infância evidenciando os membros afetados (para Talidomida);',
      'Pareceres médicos atuais que atestem o nexo causal com a medicação ou internação.'
    ]
  }
};

export default function DetalhamentoPensoesScreen({ navesgarPara, parametros }) {
  const idSelecionado = parametros?.tipo || 1;
  const info = dadosPensoes[idSelecionado];

  const [abaAtiva, setAbaAtiva] = useState('oqueE');

  return (
    <View style={styles.container}>
      
      {/* CABEÇALHO PADRÃO DO INSS FLOW */}
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Pensoes')}>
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
              <Text style={styles.subtituloDocumento}>Documentação Exigida:</Text>
              {info.documentos.map((doc, index) => (
                <View key={index} style={styles.itemDocumento}>
                  <MaterialCommunityIcons name="checkbox-marked-circle-outline" size={20} color="#003366" />
                  <Text style={styles.textoDocItem}>{doc}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* ALERTA DE TRIAGEM IMPORTANTE */}
        <View style={styles.alertaCanais}>
          <View style={styles.alertaHeader}>
            <MaterialCommunityIcons name="clock-alert" size={24} color="#C62828" />
            <Text style={styles.alertaTitulo}>⚠️ Prazo Crítico do Requerimento</Text>
          </View>
          <Text style={styles.alertaTexto}>
            Fique atento à data do pedido! Para receber os retroativos desde a <Text style={styles.destaqueAlerta}>data do óbito</Text>, filhos menores de 16 anos têm até 180 dias para pedir. Para os demais dependentes, o prazo é de até 90 dias após o falecimento. Passado esse prazo, o benefício só é pago a partir da <Text style={styles.destaqueAlerta}>data de entrada do requerimento (DER)</Text>.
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