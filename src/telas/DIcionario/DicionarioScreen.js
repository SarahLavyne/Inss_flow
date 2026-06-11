import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  Platform,
  Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient'; 

export default function DicionarioScreen({ navesgarPara, parametros, usuarioLogado }) {
  const alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  
  const [letraSelecionada, setLetraSelecionada] = useState(parametros?.letraFoco || 'A');
  const [termosDaLetra, setTermosDaLetra] = useState([]);
  const [carregando, setCarregando] = useState(false);

  const buscarTermosDoBanco = async (letra) => {
    setCarregando(true);
    try {
      const { data, error } = await supabase
        .from('dicionario')
        .select('*')
        .eq('categoria', letra)
        .order('termo', { ascending: true });

      if (error) {
        console.error('Erro ao buscar termos:', error.message);
      } else {
        setTermosDaLetra(data || []);
      }
    } catch (err) {
      console.error('Erro na requisição:', err);
    } finally {
      setCarregando(false);
    }
  };

  const deletarTermo = async (id) => {
    Alert.alert("Confirmar Exclusão", "Deseja realmente apagar este termo?", [
      { text: "Cancelar" },
      { text: "Apagar", style: "destructive", onPress: async () => {
          const { error } = await supabase.from('dicionario').delete().eq('id', id);
          if (error) Alert.alert("Erro", "Não foi possível excluir.");
          else buscarTermosDoBanco(letraSelecionada);
      }}
    ]);
  };

  useEffect(() => {
    buscarTermosDoBanco(letraSelecionada);
  }, [letraSelecionada]);

  return (
    <View style={styles.container}>
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.tituloApp}>INSS FLOW</Text>
      </View>

      <View style={styles.conteudo}>
        <Text style={styles.tituloSecao}>Dicionário</Text>

        <View style={styles.carrosselLetrasContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollLetras}>
            {alfabeto.map((letra) => (
              <TouchableOpacity
                key={letra}
                style={[styles.botaoLetra, letra === letraSelecionada && styles.botaoLetraAtiva]}
                onPress={() => setLetraSelecionada(letra)}
              >
                <Text style={[styles.textoLetra, letra === letraSelecionada && styles.textoLetraAtivo]}>{letra}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {carregando ? (
          <ActivityIndicator size="large" color="#003366" style={{ marginTop: 60 }} />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollTermos}>
            {termosDaLetra.map((item) => (
              <View key={item.id} style={styles.cardTermo}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.nomeTermo}>{item.termo}</Text>
                  <Text style={styles.definicaoTermo}>{item.descricao}</Text>
                </View>

                {/* CORREÇÃO: Agora usando usuarioLogado?.role === 'adm' */}
                {usuarioLogado?.role === 'adm' && (
                  <View style={styles.containerBotoesAdm}>
                    <TouchableOpacity onPress={() => navesgarPara('DetalharTermo', { termo: item })}>
                      <MaterialCommunityIcons name="pencil" size={22} color="#003366" style={{ marginRight: 10 }} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deletarTermo(item.id)}>
                      <MaterialCommunityIcons name="delete" size={22} color="#D32F2F" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      {/* BOTÃO ADICIONAR (Apenas ADM) */}
      {usuarioLogado?.role === 'adm' && (
        <TouchableOpacity 
          style={styles.botaoFlutuante} 
          onPress={() => navesgarPara('DetalharTermo', { termo: null })}
        >
          <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
        </TouchableOpacity>
      )}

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
  container: { flex: 1, backgroundColor: '#FFF' },
  cabecalho: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 65 : 55, paddingBottom: 25, backgroundColor: '#EAEFF3', borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  tituloApp: { fontSize: 24, fontWeight: 'bold', color: '#003366', marginTop: 12 },
  botaoVoltar: { position: 'absolute', left: 20, top: Platform.OS === 'ios' ? 70 : 60 },
  conteudo: { flex: 1, paddingHorizontal: 20, paddingTop: 25 },
  tituloSecao: { fontSize: 26, fontWeight: 'bold', color: '#003366', marginBottom: 20 },
  carrosselLetrasContainer: { height: 45, marginBottom: 20 },
  scrollLetras: { gap: 8, paddingHorizontal: 5 },
  botaoLetra: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#EAEFF3', justifyContent: 'center', alignItems: 'center' },
  botaoLetraAtiva: { backgroundColor: '#003366' },
  textoLetra: { fontSize: 16, fontWeight: 'bold', color: '#4A5568' },
  textoLetraAtivo: { color: '#FFF' },
  scrollTermos: { paddingBottom: 100 },
  cardTermo: { backgroundColor: '#F8FAFC', borderLeftWidth: 4, borderLeftColor: '#003366', borderRadius: 8, padding: 16, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nomeTermo: { fontSize: 16, fontWeight: 'bold', color: '#003366', marginBottom: 6 },
  definicaoTermo: { fontSize: 14, color: '#4A5568', lineHeight: 20 },
  containerBotoesAdm: { flexDirection: 'row' },
  botaoFlutuante: { position: 'absolute', bottom: 80, right: 20, backgroundColor: '#003366', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  tabBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', height: 60, backgroundColor: '#E6EEF4', borderTopWidth: 1, borderTopColor: '#D3E0EA', position: 'absolute', left: 0, right: 0, bottom: 0 },
  tabItem: { alignItems: 'center' },
  tabTexto: { fontSize: 10, color: '#666', marginTop: 2 },
});