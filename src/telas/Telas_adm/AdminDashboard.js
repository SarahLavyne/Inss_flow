import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function AdminDashboard({ navesgarPara }) {
const menusAdmin = [
    { nome: 'Gerenciar Usuários', icone: 'account-group', tela: 'GerenciarUsuarios' },
    { nome: 'Mensagens do Chat', icone: 'alert-octagon', tela: 'ModerarChat' },
  ];
  

  return (
    <View style={styles.container}>
      {/* Cabeçalho com botão de Voltar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navesgarPara('Home')} style={styles.botaoVoltar}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.titulo}>Painel Administrativo</Text>
        <View style={{ width: 40 }} /> {/* Espaçador para centralizar o título */}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.grid}>
          {menusAdmin.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.cardMenu} 
              onPress={() => navesgarPara(item.tela)}
            >
              <MaterialCommunityIcons name={item.icone} size={40} color="#003366" />
              <Text style={styles.textoMenu}>{item.nome}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F9' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingTop: 50, 
    paddingBottom: 20,
    backgroundColor: '#FFF' 
  },
  botaoVoltar: { padding: 5 },
  titulo: { fontSize: 20, fontWeight: 'bold', color: '#003366' },
  scrollContent: { padding: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cardMenu: {
    backgroundColor: '#FFF',
    width: '47%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 3,
  },
  textoMenu: { marginTop: 10, fontWeight: '600', color: '#333', textAlign: 'center' }
});