import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  Platform,
  Image // Importado para renderizar as imagens locais
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function PensoesScreen({ navesgarPara }) {
  // Configuração dos cartões mapeando diretamente os caminhos dos arquivos PNG
  const subCategorias = [
    { 
      id: 1, 
      nome: 'Pensão por Morte Urbana', 
      imagem: require('../../../../Imagens/Pensao_morte.png'), 
      cor: '#3D1660', 
    },
    { 
      id: 2, 
      nome: 'Pensão por Morte Rural', 
      imagem: require('../../../../Imagens/Pensao_rural.png'), 
      cor: '#551E85', 
    },
    { 
      id: 3, 
      nome: 'Pensão Especial (Hanseníase/Talidomida)', 
      imagem: require('../../../../Imagens/Pensao_especial.png'), 
      cor: '#6D27AA', 
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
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
              onPress={() => navesgarPara('DetalhamentoPensoes', { tipo: item.id })}
            >
              <View style={[styles.iconeContainer, { backgroundColor: item.cor }]}>
                {/* Substituição do ícone de vetor pela imagem local tratada */}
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
    padding: 16, // Garante que as imagens não toquem as bordas do container quadrado
  },
  imagemIcone: {
    width: '70%',
    height: '70%',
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