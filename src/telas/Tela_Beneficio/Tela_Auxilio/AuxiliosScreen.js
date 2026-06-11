import React from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  Platform,
  Image // Adicionado para carregar os seus arquivos PNG
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AuxiliosScreen({ navesgarPara }) {
  // Configuração atualizada: Imagens exatas e paleta de verdes (do escuro ao claro)
  const subCategorias = [
    { 
      id: 1, 
      nome: 'Incapacidade Temporária (Doença)', 
      imagem: require('../../../../Imagens/Auxilio_doenca.png'), 
      cor: '#1B4332', // Verde mais escuro floresta
    },
    { 
      id: 2, 
      nome: 'Auxílio-Acidente', 
      imagem: require('../../../../Imagens/Auxilio_acidente.png'), 
      cor: '#2D6A4F', // Verde escuro intermediário
    },
    { 
      id: 3, 
      nome: 'Auxílio-Reclusão', 
      imagem: require('../../../../Imagens/Auxilio_reclusao.png'), 
      cor: '#40916C', // Verde médio
    },
    { 
      id: 4, 
      nome: 'Auxílio-Inclusão', 
      imagem: require('../../../../Imagens/Auxilio_inclusao.png'), 
      cor: '#74C69D', // Verde claro suave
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

        {/* GRID DOS CARDS EM DUAS COLUNAS */}
        <View style={styles.gridCategorias}>
          {subCategorias.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.cardCategoria}
              onPress={() => navesgarPara('DetalhamentoAuxilios', { tipo: item.id })}
            >
              <View style={[styles.iconeContainer, { backgroundColor: item.cor }]}>
                {/* Imagem local substituindo o ícone antigo */}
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
    paddingBottom: 80, // Evita que os cards de baixo sumam por trás da TabBar fixa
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
    padding: 18, // Espaço confortável para os ícones brancos respirarem dentro do quadrado verde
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