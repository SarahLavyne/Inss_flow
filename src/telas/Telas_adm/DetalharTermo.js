import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  TextInput, 
  TouchableOpacity, 
  Text, 
  Alert, 
  ScrollView,
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient';

export default function DetalharTermo({ navesgarPara, parametros }) {
  // Se "parametros.termo" existir, estamos editando. Se não, é um novo registro.
  const termoEditando = parametros?.termo; 
  
  const [termo, setTermo] = useState(termoEditando?.termo || '');
  const [descricao, setDescricao] = useState(termoEditando?.descricao || '');
  const [categoria, setCategoria] = useState(termoEditando?.categoria || 'A');

  const salvarTermo = async () => {
    if (!termo || !descricao) {
      Alert.alert('Atenção', 'Por favor, preencha o termo e a descrição.');
      return;
    }

    try {
      if (termoEditando) {
        // MODO EDIÇÃO (UPDATE)
        const { error } = await supabase
          .from('dicionario')
          .update({ termo, descricao, categoria })
          .eq('id', termoEditando.id);
        
        if (error) throw error;
        Alert.alert('Sucesso', 'Termo atualizado com sucesso!');
      } else {
        // MODO CRIAÇÃO (INSERT)
        const { error } = await supabase
          .from('dicionario')
          .insert([{ termo, descricao, categoria }]);
        
        if (error) throw error;
        Alert.alert('Sucesso', 'Termo adicionado com sucesso!');
      }
      navesgarPara('Dicionario');
    } catch (error) {
      Alert.alert('Erro', error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.cabecalho}>
        <TouchableOpacity onPress={() => navesgarPara('Dicionario')}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.tituloPagina}>{termoEditando ? 'Editar Termo' : 'Novo Termo'}</Text>
        <View style={{width: 28}} />
      </View>

      <View style={styles.formulario}>
        <Text style={styles.label}>Termo</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ex: BPC" 
          value={termo} 
          onChangeText={setTermo} 
        />

        <Text style={styles.label}>Categoria (Letra)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ex: A, B, C..." 
          value={categoria} 
          onChangeText={setCategoria} 
          maxLength={1}
        />

        <Text style={styles.label}>Descrição</Text>
        <TextInput 
          style={[styles.input, styles.inputDescricao]} 
          placeholder="Digite a explicação aqui..." 
          value={descricao} 
          onChangeText={setDescricao} 
          multiline 
          textAlignVertical="top"
        />

        <TouchableOpacity style={styles.botaoSalvar} onPress={salvarTermo}>
          <Text style={styles.textoBotao}>Salvar Alterações</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#FFF' },
  cabecalho: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, paddingTop: Platform.OS === 'ios' ? 60 : 40, alignItems: 'center' },
  tituloPagina: { fontSize: 20, fontWeight: 'bold', color: '#003366' },
  formulario: { padding: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#DDD', borderRadius: 8, padding: 12, marginBottom: 20, fontSize: 16 },
  inputDescricao: { height: 150 },
  botaoSalvar: { backgroundColor: '#003366', padding: 18, borderRadius: 8, alignItems: 'center' },
  textoBotao: { color: '#FFF', fontWeight: 'bold', fontSize: 16 }
});