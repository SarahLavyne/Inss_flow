import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  Platform,
  Image // Adicionado para renderizar as imagens locais em PNG
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function SubBeneficiosScreen({ navesgarPara }) {
  // Configuração dos 2 cards de BPC com degradê harmônico e imagens locais
  const subCategorias = [
    { 
      id: 1, 
      nome: 'BPC Idoso', 
      imagem: require('../../../../Imagens/BPC_idoso.png'), 
      cor: '#1A659E', // Azul escuro dominante uniforme
    },
    { 
      id: 2, 
      nome: 'BPC Pessoa com Deficiência (PcD)', 
      imagem: require('../../../../Imagens/LOAS.png'), 
      cor: '#4A81B4', // Degradê intermediário suave para manter ótimo contraste com o branco
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* CABEÇALHO PADRÃO COM VOLTAR */}
        <View style={styles.cabecalho}>
          <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Beneficios')}>
            <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
          </TouchableOpacity>
          <Text style={styles.tituloApp}>INSS FLOW</Text>
        </View>

        {/* CONTAINER DOS CARDS */}
        <View style={styles.gridCategorias}>
          {subCategorias.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.cardCategoria}
              onPress={() => navesgarPara('DetalhamentoBpc', { tipo: item.id })}
            >
              <View style={[styles.iconeContainer, { backgroundColor: item.cor }]}>
                {/* Renderização do seu PNG totalmente branco #FFFFFF */}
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
    paddingBottom: 85, // Evita que os cards fiquem cobertos pela TabBar fixa no final da rolagem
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
    marginBottom: 20,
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
    width: '65%', // Mantém o tamanho exato dos PNGs brancos adotado no app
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