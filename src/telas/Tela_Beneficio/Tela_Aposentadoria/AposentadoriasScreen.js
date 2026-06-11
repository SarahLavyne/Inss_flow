import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  Platform,
  Image // CORRIGIDO: Maiúsculo
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AposentadoriasScreen({ navesgarPara }) {
  // CORRIGIDO: Caminhos ajustados para 3 níveis (../../../) e o nome correto da transição
  const subCategorias = [
    { 
      id: 1, 
      nome: 'Aposentadoria Programada (Idade)', 
      imagem: require('../../../../Imagens/Aposentadoria_idade.png'), 
      cor: '#BB4516', 
    },
    { 
      id: 2, 
      nome: 'Aposentadoria Rural', 
      imagem: require('../../../../Imagens/Aposentadoria_rural.png'), 
      cor: '#E65F2B', 
    },
    { 
      id: 3, 
      nome: 'Incapacidade Permanente', 
      imagem: require('../../../../Imagens/Aposentadoria_incapacidade.png'),  
      cor: '#E97344', 
    },
    { 
      id: 4, 
      nome: 'Regras de Transição', 
      imagem: require('../../../../Imagens/Aposentadoria_transicao.png'),  
      cor: '#EE916D', 
    },
  ];

  return (
    <View style={styles.container}>
      {/* CORRIGIDO: Adicionado contentContainerStyle para o scroll não sumir atrás da TabBar */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* CABEÇALHO PADRÃO COM VOLTAR */}
        <View style={styles.cabecalho}>
          <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Beneficios')}>
            <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
          </TouchableOpacity>
          <Text style={styles.tituloApp}>INSS FLOW</Text>
        </View>

        {/* GRID DOS CARDS EM DUAS COLUNAS */}
        <View style={styles.gridCategorias}>
          {subCategorias.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.cardCategoria}
              onPress={() => navesgarPara('DetalhamentoAposentadorias', { tipo: item.id })}
            >
              <View style={[styles.iconeContainer, { backgroundColor: item.cor }]}>
                {/* CORRIGIDO: Trocado de MaterialCommunityIcons para o componente Image correto */}
                <Image 
                  source={item.imagem} 
                  style={styles.imagemIcone} 
                  resizeMode="contain"
                />
              </View>
              <Text style={styles.textoCard}>{item.nome}</Text>
            </TouchableOpacity>
          ))}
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
  scrollContent: {
    paddingBottom: 85, // Garante folga para rolar os cards totalmente acima do menu fixo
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
  gridCategorias: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 35,
    marginTop: 50,
    gap: 30,
  },
  cardCategoria: {
    width: '45%',
    alignItems: 'center',
    marginBottom: 25,
  },
  iconeContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  imagemIcone: {
    width: '65%', // Reduzi ligeiramente para dar um respiro elegante para o PNG branco dentro do bloco
    height: '65%',
  },
  textoCard: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#444',
    marginTop: 12,
    textAlign: 'center',
    letterSpacing: 0.3,
    lineHeight: 16,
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