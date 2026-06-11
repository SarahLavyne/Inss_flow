import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { supabase } from '../../../supabaseClient';

export default function LoginScreen({ onLoginSuccess }) {
  const [usuario, setUsuario] = useState('');
  const [carregando, setCarregando] = useState(false);

  const lidarComLogin = async () => {
    if (!usuario.trim()) {
      Alert.alert('Atenção', 'Por favor, insira seu usuário institucional.');
      return;
    }

    setCarregando(true);
    
    // Divide o texto para pegar apenas o prefixo do e-mail
    const prefixo = usuario.trim().toLowerCase().split('@')[0];
    const emailCompleto = `${prefixo}@inss.gov.br`;

    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .ilike('email_institucional', emailCompleto);

      if (error) {
        Alert.alert('Erro no Banco', `Detalhes técnicos: ${error.message}`);
        return;
      }

      if (!data || data.length === 0) {
        Alert.alert('Erro de Acesso', 'Usuário não encontrado. Verifique a digitação ou solicite seu cadastro ao administrador.');
        return;
      }

      const dadosUsuario = data[0];

      // Tratamento de foto padrão caso não exista
      if (!dadosUsuario.foto_url || dadosUsuario.foto_url.trim() === '') {
        dadosUsuario.foto_url = 'SemImagem.png';
      }

      // IMPORTANTE: Aqui estamos garantindo que o objeto 'dadosUsuario' 
      // contenha o 'role' (adm/estagiario) para o resto do app ler.
      const usuarioProcessado = {
        ...dadosUsuario,
        isAdmin: dadosUsuario.role === 'adm' // Criamos uma flag booleana facilitadora
      };

      Alert.alert('Sucesso', `Bem-vindo(a), ${dadosUsuario.nome_completo}!`);
      
      // Passamos o usuário processado para o componente pai (App.js)
      onLoginSuccess(usuarioProcessado); 

    } catch (err) {
      Alert.alert('Erro de Conexão', err.message || 'Ocorreu um problema ao tentar conectar com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.titulo}>INSS Flow</Text>
        <Text style={styles.subtitulo}>Portal de Estagiários</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Usuário Institucional</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="ex: nome.sobrenome"
              placeholderTextColor="#999"
              value={usuario}
              onChangeText={setUsuario}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!carregando}
            />
            <Text style={styles.sufixoEmail}>@inss.gov.br</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.botao} 
          onPress={lidarComLogin}
          disabled={carregando}
        >
          {carregando ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.botaoTexto}>Entrar</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#003366',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFF',
    width: '100%',
    maxWidth: 360,
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#003366',
    textAlign: 'center',
  },
  subtitulo: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    backgroundColor: '#F9F9F9',
    paddingHorizontal: 12,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#333',
  },
  sufixoEmail: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
    marginLeft: 4,
  },
  botao: {
    backgroundColor: '#1071E5',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  botaoTexto: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});