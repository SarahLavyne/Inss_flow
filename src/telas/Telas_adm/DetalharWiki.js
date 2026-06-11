import React, { useState } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Text, Alert } from 'react-native';
import { supabase } from '../../../supabaseClient';

export default function DetalharWiki({ navesgarPara, parametros }) {
  const itemEditando = parametros?.item; 
  const [pergunta, setPergunta] = useState(itemEditando?.pergunta || '');
  const [resposta, setResposta] = useState(itemEditando?.resposta || '');

  const salvar = async () => {
    if (itemEditando) {
      await supabase.from('wiki_triagem').update({ pergunta, resposta }).eq('id', itemEditando.id);
    } else {
      await supabase.from('wiki_triagem').insert([{ pergunta, resposta }]);
    }
    navesgarPara('Wiki');
  };

  return (
    <View style={{flex: 1, padding: 20, paddingTop: 50}}>
      <Text style={{fontSize: 20, fontWeight: 'bold', marginBottom: 20}}>
        {itemEditando ? 'Editar Dúvida' : 'Nova Dúvida'}
      </Text>
      <TextInput style={styles.input} placeholder="Pergunta" value={pergunta} onChangeText={setPergunta} />
      <TextInput style={[styles.input, {height: 150}]} placeholder="Resposta" value={resposta} onChangeText={setResposta} multiline />
      <TouchableOpacity style={styles.botao} onPress={salvar}><Text style={{color:'#FFF'}}>Salvar</Text></TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 15 },
  botao: { backgroundColor: '#003366', padding: 15, borderRadius: 8, alignItems: 'center' }
});