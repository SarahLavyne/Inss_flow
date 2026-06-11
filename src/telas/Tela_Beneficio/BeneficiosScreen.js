import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  Platform,
  Image
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function BeneficiosScreen({ navesgarPara }) {
  
  const categorias = [
    { 
      id: 1, 
      nome: 'PENSÕES', 
      imagem: require('../../../Imagens/Pensao.png'), 
      cor: '#7B2CBF', 
      rota: 'Pensoes' 
    },
    { 
      id: 2, 
      nome: 'AUXÍLIOS', 
      imagem: require('../../../Imagens/Auxilio.png'), 
      cor: '#2D6A4F', 
      rota: 'Auxilios' 
    },
    { 
      id: 3, 
      nome: 'APOSENTADORIAS', 
      imagem: require('../../../Imagens/Aposentadoria.png'), 
      cor: '#E65F2B', 
      rota: 'Aposentadorias' 
    },
    { 
      id: 4, 
      nome: 'SALÁRIO MATERNIDADE', 
      imagem: require('../../../Imagens/Maternidade.png'), 
      cor: '#C1121F', 
      rota: 'SalarioMaternidade' 
    },
    { 
      id: 5, 
      nome: 'BENEFÍCIOS', 
      imagem: require('../../../Imagens/Beneficios.png'), 
      cor: '#1A659E', 
      rota: 'SubBeneficios' 
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* CABEÇALHO DA TELA DE CATEGORIAS */}
        <View style={styles.cabecalho}>
          <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Home')}>
            <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
          </TouchableOpacity>
          <Text style={styles.tituloApp}>INSS FLOW</Text>
        </View>

        {/* CONTAINER DO GRID EM 2 COLUNAS */}
        <View style={styles.gridCategorias}>
          {categorias.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.cardCategoria}
              onPress={() => navesgarPara(item.rota)}
            >
              <View style={[styles.iconeContainer, { backgroundColor: item.cor }]}>
                {/* Substituído o ícone de vetor pela imagem PNG renderizada de forma limpa */}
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

      {/* FOOTER BAR */}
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
    marginTop: 40,
    gap: 30,
  },
  cardCategoria: {
    width: '45%',
    alignItems: 'center',
    marginBottom: 10,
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
    padding: 15, // Adicionado um preenchimento interno para o ícone não encostar nas bordas
  },
  imagemIcone: {
    width: '80%',
    height: '80%',
  },
  textoCard: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#444',
    marginTop: 10,
    textAlign: 'center',
    letterSpacing: 0.5,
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