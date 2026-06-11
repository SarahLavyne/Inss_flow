import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient';

export default function ModerarChat({ navesgarPara }) {
  const [mensagens, setMensagens] = useState([]);
  const [selecionados, setSelecionados] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarMensagens();
  }, []);

  const carregarMensagens = async () => {
    setCarregando(true);
    
    // Buscamos as mensagens e incluímos a contagem de denúncias
    const { data, error } = await supabase
      .from('chat_mensagens')
      .select(`
        *, 
        usuarios(nome_completo),
        chat_denuncias(count)
      `)
      .order('criado_em', { ascending: false });

    if (error) {
      Alert.alert('Erro', 'Não foi possível carregar o chat.');
    } else {
      setMensagens(data);
    }
    setCarregando(false);
  };

  const alternarSelecao = (id) => {
    if (selecionados.includes(id)) {
      setSelecionados(selecionados.filter(item => item !== id));
    } else {
      setSelecionados([...selecionados, id]);
    }
  };

  const apagarSelecionados = () => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja apagar as ${selecionados.length} mensagens e suas respectivas denúncias?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Apagar', 
          style: 'destructive', 
          onPress: async () => {
            const { error } = await supabase
              .from('chat_mensagens')
              .delete()
              .in('id', selecionados);
            
            if (error) {
              Alert.alert('Erro', 'Falha ao deletar as mensagens.');
            } else {
              setSelecionados([]);
              carregarMensagens();
            }
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <TouchableOpacity onPress={() => navesgarPara('AdminDashboard')}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#003366" />
          </TouchableOpacity>
        </View>

        <Text style={styles.titulo}>Moderar Chat</Text>

        <View style={{ flex: 1, alignItems: 'flex-end' }}>
          {selecionados.length > 0 && (
            <TouchableOpacity onPress={apagarSelecionados}>
              <MaterialCommunityIcons name="delete-sweep" size={28} color="#D32F2F" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {carregando ? (
        <ActivityIndicator size="large" color="#003366" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={mensagens}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => {
            const isSelecionado = selecionados.includes(item.id);
            // Verifica se a contagem de denúncias é > 0
            const totalDenuncias = item.chat_denuncias?.[0]?.count || 0;
            const hasDenuncia = totalDenuncias > 0;

            return (
              <TouchableOpacity 
                style={[styles.cardMensagem, isSelecionado && styles.cardSelecionado]}
                onPress={() => alternarSelecao(item.id)}
              >
                <MaterialCommunityIcons 
                  name={isSelecionado ? "checkbox-marked" : "checkbox-blank-outline"} 
                  size={24} 
                  color={isSelecionado ? "#003366" : "#CCC"} 
                />
                
                <View style={styles.infoContainer}>
                  <Text style={styles.nome}>{item.usuarios?.nome_completo || 'Usuário'}</Text>
                  <Text style={styles.conteudo}>{item.conteudo}</Text>
                </View>

                {/* SINAL DE ALERTA COM CONTADOR SE HOUVER DENÚNCIA */}
                {hasDenuncia && (
                  <View style={styles.badgeDenuncia}>
                    <MaterialCommunityIcons name="alert-circle" size={20} color="#FF9F1C" />
                    <Text style={styles.textoDenuncia}>{totalDenuncias}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F9' },
  header: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', 
    paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20, backgroundColor: '#FFF' 
  },
  titulo: { fontSize: 18, fontWeight: 'bold', color: '#003366' },
  lista: { padding: 15 },
  cardMensagem: { 
    backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 10, 
    flexDirection: 'row', alignItems: 'center', elevation: 2 
  },
  cardSelecionado: { backgroundColor: '#EBF4FC', borderColor: '#003366', borderWidth: 1 },
  infoContainer: { flex: 1, marginLeft: 15 },
  nome: { fontWeight: 'bold', color: '#003366', marginBottom: 4 },
  conteudo: { color: '#333' },
  badgeDenuncia: { flexDirection: 'row', alignItems: 'center', marginLeft: 10, backgroundColor: '#FFF3E0', padding: 4, borderRadius: 8 },
  textoDenuncia: { marginLeft: 4, fontSize: 12, fontWeight: 'bold', color: '#FF9F1C' }
});