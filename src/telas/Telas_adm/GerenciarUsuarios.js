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

export default function GerenciarUsuarios({ navesgarPara }) {
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const carregarUsuarios = async () => {
    setCarregando(true);
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .order('nome_completo', { ascending: true });

    if (error) {
      Alert.alert('Erro', 'Não foi possível carregar os usuários.');
    } else {
      setUsuarios(data);
    }
    setCarregando(false);
  };

  return (
    <View style={styles.container}>
      {/* CABEÇALHO PADRONIZADO */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <TouchableOpacity onPress={() => navesgarPara('AdminDashboard')}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#003366" />
          </TouchableOpacity>
        </View>

        <Text style={styles.titulo}>Gerenciar Usuários</Text>

        <View style={{ flex: 1 }} />
      </View>

      {carregando ? (
        <ActivityIndicator size="large" color="#003366" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.lista}
          renderItem={({ item }) => (
            <View style={styles.cardUsuario}>
              <View style={styles.infoContainer}>
                <Text style={styles.nome}>{item.nome_completo}</Text>
                <Text style={styles.email}>{item.email_institucional}</Text>
                <Text style={styles.role}>{item.role?.toUpperCase()}</Text>
              </View>
              
              <TouchableOpacity 
                onPress={() => navesgarPara('DetalharUsuario', { usuario: item })}
                style={styles.botaoDetalhar}
              >
                <Text style={styles.textoBotao}>Detalhar</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {/* BOTÃO FLUTUANTE PARA ADICIONAR */}
      <TouchableOpacity 
        style={styles.botaoFlutuante} 
        onPress={() => navesgarPara('AdicionarUsuario')}
      >
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>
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
  cardUsuario: { 
    backgroundColor: '#FFF', padding: 15, borderRadius: 10, marginBottom: 10, 
    flexDirection: 'row', alignItems: 'center', elevation: 2 
  },
  infoContainer: { flex: 1 },
  nome: { fontWeight: 'bold', color: '#003366', fontSize: 15 },
  email: { color: '#666', fontSize: 12 },
  role: { color: '#FF9F1C', fontSize: 10, fontWeight: 'bold', marginTop: 2 },
  botaoDetalhar: { 
    backgroundColor: '#003366', 
    paddingVertical: 8, 
    paddingHorizontal: 15, 
    borderRadius: 8 
  },
  textoBotao: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },
  botaoFlutuante: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#003366',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  }
});