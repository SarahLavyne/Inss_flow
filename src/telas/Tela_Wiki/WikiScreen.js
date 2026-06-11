import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, ScrollView, 
  ActivityIndicator, Platform, Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient'; 

export default function WikiScreen({ navesgarPara, usuarioLogado }) {
  const [perguntas, setPerguntas] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [idCardAberto, setIdCardAberto] = useState(null);

  const buscarWikiDoBanco = async () => {
    setCarregando(true);
    const { data, error } = await supabase
      .from('wiki_triagem')
      .select('*')
      .order('id', { ascending: true });
    
    if (error) Alert.alert("Erro", error.message);
    else setPerguntas(data || []);
    setCarregando(false);
  };

  const deletarPergunta = async (id) => {
    Alert.alert("Excluir", "Deseja apagar esta dúvida?", [
      { text: "Cancelar" },
      { text: "Apagar", style: "destructive", onPress: async () => {
          await supabase.from('wiki_triagem').delete().eq('id', id);
          buscarWikiDoBanco();
      }}
    ]);
  };

  useEffect(() => { buscarWikiDoBanco(); }, []);

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.tituloApp}>Wiki da triagem</Text>
      </View>

      <View style={styles.conteudo}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollWiki}>
          {perguntas.map((item) => (
            <View key={item.id} style={styles.containerCard}>
              <TouchableOpacity style={styles.cardPergunta} onPress={() => setIdCardAberto(idCardAberto === item.id ? null : item.id)}>
                <Text style={styles.textoPergunta}>{item.pergunta}</Text>
                
                {/* Botões ADM */}
                {usuarioLogado?.role === 'adm' && (
                  <View style={styles.containerBotoesAdm}>
                    <TouchableOpacity onPress={() => navesgarPara('DetalharWiki', { item })} style={{marginRight: 10}}>
                      <MaterialCommunityIcons name="pencil" size={20} color="#003366" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deletarPergunta(item.id)}>
                      <MaterialCommunityIcons name="delete" size={20} color="#D32F2F" />
                    </TouchableOpacity>
                  </View>
                )}
                
                <MaterialCommunityIcons name={idCardAberto === item.id ? "chevron-down" : "chevron-right"} size={22} color="#003366" />
              </TouchableOpacity>

              {idCardAberto === item.id && (
                <View style={styles.cardResposta}><Text style={styles.textoResposta}>{item.resposta}</Text></View>
              )}
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Botão Flutuante ADM */}
      {usuarioLogado?.role === 'adm' && (
        <TouchableOpacity style={styles.botaoFlutuante} onPress={() => navesgarPara('DetalharWiki', { item: null })}>
          <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* BARRA DE NAVEGAÇÃO INFERIOR */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Dicionario')}>
          <MaterialCommunityIcons name="book-open-page-variant-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Dicionário</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Wiki')}>
          <MaterialCommunityIcons name="briefcase-search" size={26} color="#003366" />
          <Text style={styles.tabTextoAtivo}>Triagem</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="home-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Início</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 65 : 55,
    paddingBottom: 25,
    backgroundColor: '#EAEFF3',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    position: 'relative',
  },
  tituloApp: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#003366',
    letterSpacing: 0.5,
    marginTop: 12,
  },
  botaoVoltar: {
    position: 'absolute',
    left: 20,
    top: Platform.OS === 'ios' ? 70 : 60,
  },
  conteudo: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 25,
  },
  subtituloSecao: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  scrollWiki: {
    paddingBottom: 100,
  },
  containerCard: {
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#A8B8C6',
    marginBottom: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    overflow: 'hidden',
  },
  cardPergunta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 18,
    backgroundColor: '#FFF',
  },
  textoPergunta: {
    fontSize: 14,
    fontWeight: '700',
    color: '#444',
    flex: 1,
    paddingRight: 10,
    lineHeight: 20,
  },
  cardResposta: {
    backgroundColor: '#F0F4F8',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  textoResposta: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 22,
    textAlign: 'justify',
  },
  caixaCentro: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    gap: 12,
  },
  textoCarregando: {
    fontSize: 14,
    color: '#003366',
    fontWeight: '500',
  },
  textoVazio: {
    fontSize: 14,
    color: '#A0AAB2',
    textAlign: 'center',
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
  tabTextoAtivo: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#003366',
    marginTop: 2,
  },
  tabTexto: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  containerBotoesAdm: { 
    flexDirection: 'row',
    marginRight: 10 
  },
  botaoFlutuante: {  
    position: 'absolute', 
    bottom: 80, 
    right: 20, 
    backgroundColor: '#003366', 
    width: 60, 
    height: 60, 
    borderRadius: 30, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 5 
  }
});