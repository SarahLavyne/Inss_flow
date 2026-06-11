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

const dadosBpc = {
  1: {
    titulo: 'BPC Idoso',
    cor: '#1A659E',
    oqueE: 'O Benefício de Prestação Continuada (BPC) é uma garantia constitucional de 1 salário mínimo mensal para idosos de baixa renda. Não é aposentadoria: não exige contribuição e não deixa pensão por morte.\n\n⚠️ REQUISITO DE RENDA & CÁLCULO:\nA renda por pessoa da família deve ser menor ou igual a 1/4 do salário mínimo vigente. \n\n💡 DICA DE TRIAGEM (DEDUÇÕES CONCEDIDAS):\nSe a renda ultrapassar um pouco, pergunte se a família tem gastos comprovados com fraldas, medicamentos, consultas ou alimentação especial que o SUS não fornece. Esses valores podem ser abatidos para forçar o enquadramento na renda limite.',
    quemDireito: 'Idosos com idade mínima de 65 anos (para ambos os sexos).\n\n⚠️ REQUISITOS OBRIGATÓRIOS:\n• Inscrição atualizada no CadÚnico (atualizado há menos de 2 anos);\n• CPF de todos os membros do grupo familiar que residem na mesma casa;\n• Não receber nenhum outro benefício previdenciário (seguro-desemprego, aposentadoria, etc.). O BPC de outro idoso da casa NÃO entra no cálculo da renda familiar.',
    documentos: [
      'Documento de identificação oficial com foto e CPF do requerente;',
      'Comprovante de residência atualizado;',
      'CPF de todas as pessoas que moram na mesma casa para conferência no sistema;',
      'Comprovante de inscrição ou atualização recente no CadÚnico (folha de resumo do CRAS);',
      'Notas fiscais e receitas de despesas médicas permanentes (para pleitear deduções).'
    ]
  },
  2: {
    titulo: 'BPC Pessoa com Deficiência (PcD)',
    cor: '#5C92CD',
    oqueE: 'Amparo assistencial no valor de 1 salário mínimo voltado para pessoas com deficiência de qualquer idade que comprovem impedimento de longo prazo e incapacidade de autossustento.\n\n⚠️ CRITÉRIO MÉDICO E SOCIAL:\nO processo exige duas avaliações: a Perícia Médica (avaliação clínica do impedimento) e a Avaliação Social (feita por assistente social do INSS para analisar as barreiras sociais e habitacionais do requerente).',
    quemDireito: 'Pessoas com deficiência de qualquer faixa etária (inclusive crianças e bebês).\n\n⚠️ REQUISITOS OBRIGATÓRIOS:\n• Impedimento de natureza física, mental, intelectual ou sensorial que produza efeitos por pelo menos 2 anos;\n• Renda familiar per capita de até 1/4 do salário mínimo;\n• Inscrição ativa e regularizada no CadÚnico e CPF de todo o grupo familiar familiar.',
    documentos: [
      'Documento de identificação oficial com foto e CPF do requerente (ou certidão de nascimento para menores);',
      'Documento de identificação e termo de representação legal (se houver pais/tutores);',
      'Laudos médicos detalhados com CID, exames, relatórios de terapeutas ou psicólogos;',
      'Folha de resumo do CadÚnico atualizada;',
      'Comprovantes de gastos com o tratamento que não sejam cobertos pela rede pública.'
    ]
  }
};

export default function DetalhamentoBpcScreen({ navesgarPara, parametros }) {
  const idSelecionado = parametros?.tipo || 1;
  const info = dadosBpc[idSelecionado];

  const [abaAtiva, setAbaAtiva] = useState('oqueE');

  return (
    <View style={styles.container}>
      
      {/* CABEÇALHO PADRÃO DO INSS FLOW */}
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('SubBeneficios')}>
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
            <Text style={styles.alertaTitulo}>⚠️ Alerta Crítico para a Triagem do BPC</Text>
          </View>
          <Text style={styles.alertaTexto}>
            O requerimento inicial deve ser feito <Text style={styles.destaqueAlerta}>exclusivamente online</Text> (Meu INSS ou 135). Para o BPC-PcD, oriente o cidadão que ele precisará comparecer posteriormente à agência <Text style={styles.destaqueAlerta}>apenas quando houver o agendamento obrigatório</Text> da Perícia Médica e da Avaliação Social. Não mande o beneficiário à agência antes disso!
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