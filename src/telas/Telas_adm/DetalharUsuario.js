import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Image 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient';

export default function DetalharUsuario({ navesgarPara, parametros }) {
  const { usuario } = parametros;
  const [form, setForm] = useState({
    nome_completo: usuario.nome_completo,
    email_institucional: usuario.email_institucional,
    numero_seii: usuario.numero_seii,
    telefone: usuario.telefone,
    data_inicio: usuario.data_inicio,
    data_fim: usuario.data_fim,
    sisref: usuario.sisref,
    ferias_desejada: usuario.ferias_desejada,
    role: usuario.role
  });
  const [salvando, setSalvando] = useState(false);
  const [erroFoto, setErroFoto] = useState(false);

  const atualizarCampo = (campo, valor) => setForm({ ...form, [campo]: valor });

  const salvarAlteracoes = async () => {
    setSalvando(true);
    const { error } = await supabase.from('usuarios').update(form).eq('id', usuario.id);
    if (error) Alert.alert('Erro', 'Falha ao salvar dados.');
    else { Alert.alert('Sucesso', 'Dados atualizados!'); navesgarPara('GerenciarUsuarios'); }
    setSalvando(false);
  };

  const apagarUsuario = () => {
    Alert.alert('Atenção', 'Deseja apagar este usuário permanentemente?', [
      { text: 'Cancelar' },
      { text: 'Apagar', style: 'destructive', onPress: async () => {
        await supabase.from('usuarios').delete().eq('id', usuario.id);
        navesgarPara('GerenciarUsuarios');
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navesgarPara('GerenciarUsuarios')}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.titulo}>Detalhar Usuário</Text>
        <TouchableOpacity onPress={apagarUsuario}>
          <MaterialCommunityIcons name="delete-outline" size={24} color="#D32F2F" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Lógica da foto: exibe o placeholder se não houver URL ou se a imagem falhar */}
        {erroFoto || !usuario.foto_url ? (
          <View style={styles.fotoPlaceholder}>
            <MaterialCommunityIcons name="account-circle" size={80} color="#CCC" />
          </View>
        ) : (
          <Image 
            source={{ uri: usuario.foto_url }} 
            style={styles.foto} 
            onError={() => setErroFoto(true)} 
          />
        )}
        
        {Object.keys(form).map((key) => (
          key !== 'role' && (
            <View key={key} style={styles.inputGroup}>
              <Text style={styles.label}>{key.replace('_', ' ').toUpperCase()}</Text>
              <TextInput style={styles.input} value={String(form[key] || '')} onChangeText={(v) => atualizarCampo(key, v)} />
            </View>
          )
        ))}

        <Text style={styles.label}>TIPO DE USUÁRIO (ROLE)</Text>
        <TouchableOpacity style={styles.picker} onPress={() => atualizarCampo('role', form.role === 'adm' ? 'estagiario' : 'adm')}>
          <Text style={styles.textoPicker}>{form.role?.toUpperCase()}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoSalvar} onPress={salvarAlteracoes} disabled={salvando}>
          {salvando ? <ActivityIndicator color="#FFF" /> : <Text style={styles.textoBotao}>Salvar Alterações</Text>}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20, backgroundColor: '#FFF' },
  titulo: { fontSize: 18, fontWeight: 'bold', color: '#003366' },
  scroll: { padding: 20 },
  foto: { width: 120, height: 120, borderRadius: 60, alignSelf: 'center', marginBottom: 20 },
  fotoPlaceholder: { 
    width: 120, height: 120, borderRadius: 60, alignSelf: 'center', marginBottom: 20,
    backgroundColor: '#F0F0F0', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#DDD' 
  },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 'bold' },
  input: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#DDD' },
  picker: { backgroundColor: '#003366', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  textoPicker: { color: '#FFF', fontWeight: 'bold' },
  botaoSalvar: { backgroundColor: '#2E7D32', padding: 15, borderRadius: 10, alignItems: 'center' },
  textoBotao: { color: '#FFF', fontWeight: 'bold' }
});