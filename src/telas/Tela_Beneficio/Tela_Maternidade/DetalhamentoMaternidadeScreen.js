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

// Banco de dados interno com as informações oficiais de triagem para cada card
const dadosMaternidade = {
  1: {
    titulo: 'Segurada Empregada',
    cor: '#C2185B',
    oqueE: 'Benefício pago à trabalhadora de carteira assinada que se afasta do trabalho por motivo de nascimento de filho, aborto não criminoso, adoção ou guarda judicial para fins de adoção.',
    quemDireito: 'Trabalhadoras com vínculo empregatício ativo na data do afastamento. Para este grupo, não há exigência de carência mínima (tempo mínimo de contribuição).',
    documentos: [
      'Certidão de Nascimento do bebê (ou natimorto);',
      'Atestado médico específico (afastamento 28 dias antes do parto);',
      'Documento de identificação oficial com foto e CPF;',
      'Carteira de Trabalho (CTPS) física ou digital.'
    ]
  },
  2: {
    titulo: 'Trabalhadora Rural',
    cor: '#E91E63',
    oqueE: 'Benefício voltado à segurada especial (agricultora familiar, extrativista, pescadora artesanal) que exerce atividade rural individualmente ou em regime de economia familiar.',
    quemDireito: 'Trabalhadoras rurais que comprovem o exercício da atividade no campo nos 12 meses imediatamente anteriores ao início do benefício (carência de 10 meses).',
    documentos: [
      'Certidão de Nascimento do bebê;',
      'Autodeclaração do Segurado Especial Rural;',
      'Documentos da terra (DAP/CAF, blocos de notas produtor rural, contratos de arrendamento ou meação);',
      'Documento de identificação oficial com foto e CPF.'
    ]
  },
  3: {
    titulo: 'Contribuinte / Desempregada',
    cor: '#F06292',
    oqueE: 'Destinado a mulheres que contribuem por conta própria (Autônomas, MEI, Facultativas) ou que estão desempregadas, mas mantêm a "qualidade de segurada" perante o INSS.',
    quemDireito: 'Contribuintes individuais/facultativas precisam de no mínimo 10 contribuições pagas antes do parto. Desempregadas precisam estar no período de graça do INSS.',
    documentos: [
      'Certidão de Nascimento do bebê;',
      'Carnês de contribuição (GPS) ou extrato do CNIS;',
      'Documento de identificação oficial com foto e CPF;',
      'Comprovante de recebimento de seguro-desemprego anterior (se houver, para estender o período de graça).'
    ]
  },
  4: {
    titulo: 'Adoção ou Guarda Judicial',
    cor: '#F8BBD0',
    oqueE: 'Benefício devido ao adotante que se afasta da sua atividade para adaptação e cuidados com a criança recém-chegada ao núcleo familiar por vias legais.',
    quemDireito: 'Qualquer classe de segurado(a) (inclusive adotantes do sexo masculino) que obtenha a adoção ou guarda para fins de adoção de crianças de até 12 anos de idade.',
    documentos: [
      'Nova Certidão de Nascimento expedida após a decisão judicial;',
      'Termo de Guarda Judicial para fins de adoção original e atualizado;',
      'Documento de identificação oficial com foto e CPF;',
      'Carteira de Trabalho ou guias de recolhimento, dependendo do tipo de filiação.'
    ]
  }
};

export default function DetalhamentoMaternidadeScreen({ navesgarPara, parametros }) {
  // Captura qual card foi clicado (padrão é 1 se não vier nada)
  const idSelecionado = parametros?.tipo || 1;
  const info = dadosMaternidade[idSelecionado];

  // Estado para controlar qual aba interna de informação está ativa
  const [abaAtiva, setAbaAtiva] = useState('oqueE');

  return (
    <View style={styles.container}>
      
      {/* CABEÇALHO PADRÃO DO INSS FLOW */}
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('SalarioMaternidade')}>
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

        {/* ALERTA CANAIS DE ATENDIMENTO FIXO (Item solicitado) */}
        <View style={styles.alertaCanais}>
          <View style={styles.alertaHeader}>
            <MaterialCommunityIcons name="alert-circle" size={24} color="#D32F2F" />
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