import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function PerfilAdmin({ usuarioLogado, navesgarPara }) {
  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.tituloHeader}>Meu Perfil</Text>
        <TouchableOpacity onPress={() => navesgarPara('ListaUsuariosMensagens')}>
          <MaterialCommunityIcons name="message-text-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Foto e Info */}
      <View style={styles.cardPerfil}>
        <Image source={{ uri: usuarioLogado.foto_url }} style={styles.foto} />
        <Text style={styles.nome}>{usuarioLogado.nome_completo}</Text>
        
        <View style={styles.infoBox}>
          <Text style={styles.label}>SISREF:</Text>
          <Text style={styles.valor}>{usuarioLogado.sisref}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.valor}>{usuarioLogado.email_institucional}</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.label}>Usuário de Rede:</Text>
          <Text style={styles.valor}>{usuarioLogado.usuario_rede}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F4F7F9'
  },

  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    padding: 40, 
    backgroundColor: '#003366' 
  },
  
  tituloHeader: { 
    color: '#FFF', 
    fontSize: 18, 
    fontWeight: 'bold' 
  },

  cardPerfil: { 
    margin: 20, 
    padding: 20, 
    backgroundColor: '#FFF', 
    borderRadius: 12, 
    alignItems: 'center' 
  },

  foto: { width: 100, 
  height: 100, 
  borderRadius: 50, 
  marginBottom: 20 
  },

  nome: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    marginBottom: 20 
  },

  infoBox: { 
    flexDirection: 'row', 
    width: '100%',
    paddingVertical: 10, 
    borderBottomWidth: 1, 
    borderBottomColor: '#EEE' 
  },

  label: { 
    fontWeight: 'bold', 
    marginRight: 10, 
    color: '#555' 
  },
  
  valor: { 
    color: '#333'
  }
});