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

// Banco de dados interno com as regras de triagem oficiais do INSS para Auxílios
const dadosAuxilios = {
  1: {
    titulo: 'Incapacidade Temporária (Doença)',
    cor: '#0055A5',
    oqueE: 'Antigo "Auxílio-Doença". É o benefício pago ao cidadão que comprove, por meio de perícia médica, estar temporariamente incapaz para o trabalho em razão de doença ou acidente.',
    quemDireito: 'Trabalhadores que possuem qualidade de segurado e cumprem a carência mínima de 12 contribuições mensais (isenção de carência para acidentes de qualquer natureza ou doenças graves previstas em lei).',
    documentos: [
      'Atestado médico legível com diagnóstico, CID, assinatura, carimbo e tempo estimado de repouso;',
      'Documento de identificação oficial com foto e CPF;',
      'Carteira de Trabalho (CTPS) ou comprovantes de recolhimento;',
      'Declaração assinada pela empresa informando o último dia trabalhado (para empregados).'
    ]
  },
  2: {
    titulo: 'Auxílio-Acidente',
    cor: '#2A82D7',
    oqueE: 'Benefício de natureza indenizatória pago ao segurado que sofreu um acidente (de qualquer natureza) e ficou com sequelas permanentes que reduzem sua capacidade de trabalho.',
    quemDireito: 'Empregados urbanos/rurais, trabalhadores avulsos e segurados especiais. Não exige carência, mas as sequelas precisam ser consolidadas e definitivas.',
    documentos: [
      'Documento de identificação oficial com foto e CPF;',
      'Laudos e exames médicos que comprovem a consolidação das sequelas;',
      'Comunicação de Acidente de Trabalho - CAT (se o acidente foi no ambiente de trabalho);',
      'Carteira de Trabalho ou guias de recolhimento.'
    ]
  },
  3: {
    titulo: 'Auxílio-Reclusão',
    cor: '#5DACEA',
    oqueE: 'Benefício pago aos dependentes do segurado de baixa renda que foi recolhido à prisão em regime fechado, para garantir o sustento familiar durante o período de cárcere.',
    quemDireito: 'Dependentes (cônjuge, filhos menores, etc.) de trabalhador preso que tivesse qualidade de segurado na data da prisão, carência mínima de 24 meses de contribuição e renda dentro do limite de "baixa renda" legal.',
    documentos: [
      'Certidão de Cárcere emitida pela unidade prisional (obrigatória e atualizada periodicamente);',
      'Documentos de identificação do preso e dos dependentes (com CPF);',
      'Documentos que comprovem o vínculo de dependência (Certidão de Casamento/Nascimento);',
      'Carteira de Trabalho ou CNIS do segurado recluso.'
    ]
  },
  4: {
    titulo: 'Auxílio-Inclusão',
    cor: '#9BD1F9',
    oqueE: 'Benefício criado para incentivar a pessoa com deficiência que recebe o BPC (Benefício de Prestação Continuada) a ingressar no mercado de trabalho formal.',
    quemDireito: 'Beneficiários do BPC (PCD) que conseguem um emprego com carteira assinada recebendo remuneração de até 2 salários mínimos. O auxílio paga 50% do valor do BPC como bônus.',
    documentos: [
      'Documento de identificação com foto e CPF do trabalhador;',
      'Carteira de Trabalho (física ou digital) registrando o novo vínculo empregatício;',
      'Contrato de trabalho ou documento que comprove o valor da remuneração assinada.'
    ]
  }
};

export default function DetalhamentoAuxiliosScreen({ navesgarPara, parametros }) {
  // Captura qual card foi clicado (padrão é 1 se não vier nada)
  const idSelecionado = parametros?.tipo || 1;
  const info = dadosAuxilios[idSelecionado];

  // Estado para controlar as abas internas
  const [abaAtiva, setAbaAtiva] = useState('oqueE');

  return (
    <View style={styles.container}>
      
      {/* CABEÇALHO PADRÃO DO INSS FLOW */}
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Auxilios')}>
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

        {/* ALERTA CANAIS DE ATENDIMENTO DINÂMICO */}
        <View style={styles.alertaCanais}>
          <View style={styles.alertaHeader}>
            <MaterialCommunityIcons name="alert-circle" size={24} color="#C62828" />
            <Text style={styles.alertaTitulo}>⚠️ Atenção Importante para a Triagem</Text>
          </View>
          
          {idSelecionado === 1 ? (
            <Text style={styles.alertaTexto}>
              Atenção: O Auxílio-Doença é o único desta categoria que permite ao segurado dar entrada ou concluir o processo de forma <Text style={styles.destaqueAlerta}>presencial na agência</Text> (seja ele a entrada ou entrega de documentos) de forma espontânea (Perícia médica deve ser agendada). O requerimento inicial também pode ser feito pelo <Text style={styles.destaqueAlerta}>Aplicativo Meu INSS</Text> ou Telefone <Text style={styles.destaqueAlerta}>135</Text>.
            </Text>
          ) : (
            <Text style={styles.alertaTexto}>
              A entrada e o requerimento deste benefício acontecem <Text style={styles.destaqueAlerta}>exclusivamente</Text> de forma remota através dos canais digitais do <Text style={styles.destaqueAlerta}>Aplicativo Meu INSS</Text> ou pelo telefone da Central de Atendimento <Text style={styles.destaqueAlerta}>135</Text>. Não há necessidade de deslocamento à agência para o pedido inicial.
            </Text>
          )}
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