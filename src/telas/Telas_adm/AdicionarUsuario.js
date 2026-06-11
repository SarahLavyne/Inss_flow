import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient';

export default function AdicionarUsuario({ navesgarPara }) {
  const [form, setForm] = useState({
    nome_completo: '',
    email_inicio: '',
    numero_seii: '',
    telefone_contato: '',
    data_inicio: '',
    data_fim: '',
    sisref: '',
    ferias_desejada: '',
    foto_url: '',
    role: 'estagiario'
  });
  const [carregando, setCarregando] = useState(false);

  // Função auxiliar para converter DD/MM/AAAA para YYYY-MM-DD
  const converterParaDataISO = (dataBr) => {
    if (!dataBr || dataBr.length !== 10) return null;
    const [dia, mes, ano] = dataBr.split('/');
    return `${ano}-${mes}-${dia}`;
  };

  const calcularFerias = (dataInicio) => {
    const partes = dataInicio.split('/');
    if (partes.length === 3) {
      const dia = partes[0];
      const mes = parseInt(partes[1]);
      const ano = parseInt(partes[2]);
      let novoMes = mes + 6;
      let novoAno = ano;
      if (novoMes > 12) { novoMes -= 12; novoAno += 1; }
      return `${dia}/${novoMes.toString().padStart(2, '0')}/${novoAno}`;
    }
    return '';
  };

  const atualizarCampo = (campo, valor) => {
    let novoForm = { ...form, [campo]: valor };
    if (campo === 'data_inicio') {
      novoForm.ferias_desejada = calcularFerias(valor);
    }
    setForm(novoForm);
  };

  const salvarNovoUsuario = async () => {
    if (!form.nome_completo || !form.email_inicio) {
      Alert.alert('Erro', 'Nome e o início do e-mail são obrigatórios.');
      return;
    }
    setCarregando(true);

    const dadosParaSalvar = {
      ...form,
      email_institucional: `${form.email_inicio}@inss.gov.br`,
      data_inicio: converterParaDataISO(form.data_inicio),
      data_fim: converterParaDataISO(form.data_fim),
      ferias_desejada: converterParaDataISO(form.ferias_desejada),
    };
    delete dadosParaSalvar.email_inicio;

    const { error } = await supabase.from('usuarios').insert([dadosParaSalvar]);
    
    if (error) {
      Alert.alert('Erro', 'Falha ao cadastrar: ' + error.message);
    } else {
      Alert.alert('Sucesso', 'Usuário criado com sucesso!');
      navesgarPara('GerenciarUsuarios');
    }
    setCarregando(false);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navesgarPara('GerenciarUsuarios')}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.titulo}>Novo Usuário</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.inputGroup}><Text style={styles.label}>NOME COMPLETO</Text><TextInput style={styles.input} value={form.nome_completo} onChangeText={(v) => atualizarCampo('nome_completo', v)} /></View>
        
        <View style={styles.inputGroup}>
          <Text style={styles.label}>E-MAIL INSTITUCIONAL</Text>
          <View style={styles.containerEmail}>
            <TextInput style={styles.inputEmail} value={form.email_inicio} onChangeText={(v) => atualizarCampo('email_inicio', v)} placeholder="nome.sobrenome" autoCapitalize="none" />
            <Text style={styles.sufixoEmail}>@inss.gov.br</Text>
          </View>
        </View>

        <View style={styles.inputGroup}><Text style={styles.label}>NÚMERO SEII</Text><TextInput style={styles.input} value={form.numero_seii} onChangeText={(v) => atualizarCampo('numero_seii', v)} /></View>
        <View style={styles.inputGroup}><Text style={styles.label}>TELEFONE CONTATO</Text><TextInput style={styles.input} value={form.telefone_contato} keyboardType="phone-pad" onChangeText={(v) => atualizarCampo('telefone_contato', v)} /></View>
        <View style={styles.inputGroup}><Text style={styles.label}>SISREF</Text><TextInput style={styles.input} value={form.sisref} onChangeText={(v) => atualizarCampo('sisref', v)} /></View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>DATA INÍCIO</Text>
            <TextInput style={styles.input} value={form.data_inicio} placeholder="DD/MM/AAAA" onChangeText={(v) => atualizarCampo('data_inicio', v)} />
          </View>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>DATA FIM</Text>
            <TextInput style={styles.input} value={form.data_fim} placeholder="DD/MM/AAAA" onChangeText={(v) => atualizarCampo('data_fim', v)} />
          </View>
        </View>

        <View style={styles.inputGroup}><Text style={styles.label}>PREVISÃO FÉRIAS</Text><TextInput style={styles.input} value={form.ferias_desejada} onChangeText={(v) => atualizarCampo('ferias_desejada', v)} /></View>

        <Text style={styles.label}>TIPO DE USUÁRIO</Text>
        <TouchableOpacity style={styles.picker} onPress={() => atualizarCampo('role', form.role === 'adm' ? 'estagiario' : 'adm')}>
          <Text style={styles.textoPicker}>{form.role.toUpperCase()}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botaoSalvar} onPress={salvarNovoUsuario} disabled={carregando}>
          {carregando ? <ActivityIndicator color="#FFF" /> : <Text style={styles.textoBotao}>Criar Usuário</Text>}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F7F9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 50, paddingBottom: 20, backgroundColor: '#FFF' },
  titulo: { fontSize: 18, fontWeight: 'bold', color: '#003366' },
  scroll: { padding: 20, paddingBottom: 100 },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 'bold' },
  input: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#DDD' },
  containerEmail: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 8, borderWidth: 1, borderColor: '#DDD', paddingHorizontal: 10 },
  inputEmail: { flex: 1, padding: 12 },
  sufixoEmail: { color: '#999', paddingRight: 10 },
  row: { flexDirection: 'row' },
  picker: { backgroundColor: '#003366', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  textoPicker: { color: '#FFF', fontWeight: 'bold' },
  botaoSalvar: { backgroundColor: '#2E7D32', padding: 15, borderRadius: 10, alignItems: 'center' },
  textoBotao: { color: '#FFF', fontWeight: 'bold' }
});