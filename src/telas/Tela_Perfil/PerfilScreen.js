import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  Image,
  Alert,
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

// Conexão com o seu cliente Supabase
import { supabase } from '../../../supabaseClient'; 

export default function PerfilScreen({ usuarioLogado, navesgarPara }) {
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [mensagensNaoLidas, setMensagensNaoLidas] = useState(0);

  // Criamos uma referência para saber se é a primeira vez carregando a tela
  const ehPrimeiroCarregamento = useRef(true);

  const ehAdmin = usuarioLogado?.role === 'adm';

  // Carrega os dados mapeando as colunas existentes no seu banco
  const carregarDadosPerfil = useCallback(async () => {
    if (!usuarioLogado?.id) {
      setCarregando(false);
      return;
    }
    
    try {
      // SÓ ativa a tela de carregando se for a primeiríssima vez abrindo o perfil
      if (ehPrimeiroCarregamento.current) {
        setCarregando(true);
      }
      
      // Busca os dados funcionais incluindo o email_institucional
      const { data: dataUser, error: errorUser } = await supabase
        .from('usuarios')
        .select('id, nome_completo, numero_seii, sisref, data_inicio, data_fim, foto_url, email_institucional')
        .eq('id', usuarioLogado.id)
        .single();

      if (errorUser) throw errorUser;
      setPerfil(dataUser);

      // CONTADOR DE MENSAGENS NÃO LIDAS DINÂMICO
      if (ehAdmin) {
        // Se for ADMIN: Conta todas as mensagens enviadas por estagiários direcionadas para ele que não foram lidas
        const { count, error: errorCountAdmin } = await supabase
          .from('chat_privado_mensagens')
          .select('*', { count: 'exact', head: true })
          .eq('destinatario_id', usuarioLogado.id)
          .eq('lida', false);

        if (!errorCountAdmin) {
          setMensagensNaoLidas(count || 0);
        }
      } else {
        // Se for ESTAGIÁRIO: Conta as mensagens não lidas que o admin mandou para ele
        const { count, error: errorCountUser } = await supabase
          .from('chat_privado_mensagens')
          .select('*', { count: 'exact', head: true })
          .eq('destinatario_id', usuarioLogado.id)
          .eq('lida', false);

        if (!errorCountUser) {
          setMensagensNaoLidas(count || 0);
        }
      }

    } catch (error) {
      console.error('Erro ao carregar dados do perfil:', error.message);
      Alert.alert('Erro', 'Não foi possível carregar as informações do perfil.');
    } finally {
      // Finaliza o loading principal e desativa a flag do primeiro carregamento para sempre
      setCarregando(false);
      ehPrimeiroCarregamento.current = false;
    }
  }, [usuarioLogado, ehAdmin]);

  useEffect(() => {
    carregarDadosPerfil();

    // Ouvinte em tempo real para atualizar o badge de mensagens não lidas (Admin ou Estagiário)
    if (usuarioLogado?.id) {
      const canalMensagens = supabase
        .channel('notificacoes_perfil_geral')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'chat_privado_mensagens' },
          () => carregarDadosPerfil() // Agora vai atualizar em silêncio sem piscar o loading!
        )
        .subscribe();

      return () => {
        supabase.removeChannel(canalMensagens);
      };
    }
  }, [carregarDadosPerfil, usuarioLogado]);

  // Função para direcionar o estagiário direto para a conversa com o Admin
  const irParaConversaComAdmin = async () => {
    try {
      const { data: admin, error } = await supabase
        .from('usuarios')
        .select('id, nome_completo, foto_url')
        .eq('role', 'adm')
        .single();

      if (error || !admin) {
        Alert.alert('Aviso', 'Não foi possível localizar o administrador do sistema.');
        return;
      }

      // Navega direto passando o objeto do admin como parâmetro
      navesgarPara('ChatPrivado', { usuarioDestino: admin });
    } catch (err) {
      console.error('Erro ao redirecionar para o chat do admin:', err.message);
    }
  };

  const escolherFoto = async () => {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Precisamos de acesso às suas fotos para alterar o perfil.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.4,
    });

    if (!resultado.canceled && resultado.assets[0].uri) {
      uploadFoto(resultado.assets[0].uri);
    }
  };

  const uploadFoto = async (uri) => {
    try {
      setEnviandoFoto(true);
      
      const uriLimpa = Platform.OS === 'ios' ? uri.replace('file://', '') : uri;
      const ext = uri.split('.').pop();
      const nomeArquivo = `${usuarioLogado.id}-${Date.now()}.${ext}`;
      
      const formData = new FormData();
      formData.append('file', {
        uri: uriLimpa,
        name: nomeArquivo,
        type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      });

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(nomeArquivo, formData, {
          contentType: `image/${ext === 'jpg' ? 'jpeg' : ext}`
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(nomeArquivo);

      const novaFotoUrl = urlData.publicUrl;

      const { error: updateError } = await supabase
        .from('usuarios')
        .update({ foto_url: novaFotoUrl })
        .eq('id', usuarioLogado.id);

      if (updateError) throw updateError;

      setPerfil(prev => ({ ...prev, foto_url: novaFotoUrl }));
      Alert.alert('Sucesso', 'Sua foto de perfil foi atualizada!');

    } catch (error) {
      console.error('Erro no upload da foto:', error.message);
      Alert.alert('Erro de Armazenamento', 'Não foi possível salvar a imagem.');
    } finally {
      setEnviandoFoto(false);
    }
  };

  const formatarData = (dataString) => {
    if (!dataString || dataString === 'SemImagem.png') return 'Não informada';
    
    if (dataString.includes('-')) {
      const partes = dataString.split('-');
      if (partes.length < 3) return dataString;
      return `${partes[2].substring(0, 2)}/${partes[1]}/${partes[0]}`;
    }
    
    return dataString;
  };

  const calcularPrevisaoFerias = (dataInicioString) => {
    if (!dataInicioString || dataInicioString === 'SemImagem.png') return 'Não informada';
    
    let ano, mes, dia;

    if (dataInicioString.includes('-')) {
      const partes = dataInicioString.split('-');
      if (partes.length < 3) return 'Não informada';
      ano = parseInt(partes[0], 10);
      mes = parseInt(partes[1], 10) - 1; 
      dia = parseInt(partes[2].substring(0, 2), 10);
    } else if (dataInicioString.includes('/')) {
      const partes = dataInicioString.split('/');
      if (partes.length < 3) return 'Não informada';
      dia = parseInt(partes[0], 10);
      mes = parseInt(partes[1], 10) - 1;
      ano = parseInt(partes[2], 10);
    } else {
      return 'Não informada';
    }

    const dataBase = new Date(ano, mes, dia);
    dataBase.setMonth(dataBase.getMonth() + 6);

    const d = String(dataBase.getDate()).padStart(2, '0');
    const m = String(dataBase.getMonth() + 1).padStart(2, '0');
    const a = dataBase.getFullYear();

    return `${d}/${m}/${a}`;
  };

  const extrairUsuarioRede = (email) => {
    if (!email || !email.includes('@')) return 'Não cadastrado';
    return email.split('@')[0];
  };

  if (carregando) {
    return (
      <View style={styles.caixaCentro}>
        <ActivityIndicator size="large" color="#003366" />
        <Text style={styles.textoCarregando}>Carregando perfil...</Text>
      </View>
    );
  }

  const temFotoValida = perfil?.foto_url && 
                        perfil.foto_url !== 'SemImagem.png' && 
                        (perfil.foto_url.startsWith('http://') || perfil.foto_url.startsWith('https://'));

  // ==========================================
  // RENDERIZAÇÃO CASO O USUÁRIO LOGADO SEJA ADM
  // ==========================================
  if (ehAdmin) {
    return (
      <View style={styles.container}>
        {/* CABEÇALHO ADMIN */}
        <View style={styles.cabecalho}>
          <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Home')}>
            <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
          </TouchableOpacity>
          <Text style={styles.tituloApp}>Meu Perfil (Admin)</Text>
          
          {/* ÍCONE QUE LEVA À LISTA GERAL DE ESTAGIÁRIOS COM CONTAGEM DO ADMIN */}
          <TouchableOpacity style={styles.botaoChat} onPress={() => navesgarPara('ListaUsuariosMensagens')}>
            <MaterialCommunityIcons name="message-text-outline" size={26} color="#003366" />
            {mensagensNaoLidas > 0 && (
              <View style={styles.badgeNotificacao}>
                <Text style={styles.textoBadge}>{mensagensNaoLidas}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollConteudo}>
          
          {/* AVATAR ADMIN (Adicionado clique e feedbacks igual ao estagiário) */}
          <View style={styles.secaoAvatar}>
            <TouchableOpacity onPress={escolherFoto} disabled={enviandoFoto}>
              <View style={styles.caixaFoto}>
                {temFotoValida ? (
                  <Image source={{ uri: perfil.foto_url }} style={styles.avatar} />
                ) : (
                  <MaterialCommunityIcons name="account" size={70} color="#A8B8C6" />
                )}
                {enviandoFoto && (
                  <View style={styles.loadingFoto}>
                    <ActivityIndicator color="#FFF" />
                  </View>
                )}
                <View style={styles.badgeCamera}>
                  <MaterialCommunityIcons name="camera" size={16} color="#FFF" />
                </View>
              </View>
            </TouchableOpacity>
            <Text style={styles.nomeUsuario}>{perfil?.nome_completo || usuarioLogado?.nome_completo}</Text>
            <Text style={styles.cargoUsuarioAdmin}>Supervisor — INSS</Text>
          </View>

          {/* CARTÃO DE DADOS ADMIN */}
          <View style={styles.cardDados}>
            <Text style={styles.tituloDados}>Dados Administrativos</Text>
            
            <View style={styles.linhaInfo}>
              <MaterialCommunityIcons name="card-account-details" size={20} color="#003366" />
              <View style={styles.textoLinhaContainer}>
                <Text style={styles.rotuloInfo}>Matrícula SISREF</Text>
                <Text style={styles.valorInfo}>{perfil?.sisref || 'Não cadastrado'}</Text>
              </View>
            </View>

            <View style={styles.linhaInfo}>
              <MaterialCommunityIcons name="email-outline" size={20} color="#003366" />
              <View style={styles.textoLinhaContainer}>
                <Text style={styles.rotuloInfo}>E-mail Institucional</Text>
                <Text style={styles.valorInfo} numberOfLines={1} adjustsFontSizeToFit>
                  {perfil?.email_institucional || 'Não cadastrado'}
                </Text>
              </View>
            </View>

            <View style={styles.linhaInfo}>
              <MaterialCommunityIcons name="account-key-outline" size={20} color="#003366" />
              <View style={styles.textoLinhaContainer}>
                <Text style={styles.rotuloInfo}>Usuário da Rede</Text>
                <Text style={styles.valorInfo}>
                  {extrairUsuarioRede(perfil?.email_institucional)}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // RENDERIZAÇÃO CASO SEJA ESTAGIÁRIO
  // ==========================================
  return (
    <View style={styles.container}>
      
      {/* CABEÇALHO ESTAGIÁRIO */}
      <View style={styles.cabecalho}>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.tituloApp}>Meu Perfil</Text>
        
        {/* ÍCONE DE CHAT QUE DIRECIONA DIRETO PARA O CHAT PRIVADO COM O ADMIN */}
        <TouchableOpacity style={styles.botaoChat} onPress={irParaConversaComAdmin}>
          <MaterialCommunityIcons name="message-text-outline" size={26} color="#003366" />
          {mensagensNaoLidas > 0 && (
            <View style={styles.badgeNotificacao}>
              <Text style={styles.textoBadge}>{mensagensNaoLidas}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollConteudo}>
        
        {/* AVATAR ESTAGIÁRIO */}
        <View style={styles.secaoAvatar}>
          <TouchableOpacity onPress={escolherFoto} disabled={enviandoFoto}>
            <View style={styles.caixaFoto}>
              {temFotoValida ? (
                <Image source={{ uri: perfil.foto_url }} style={styles.avatar} />
              ) : (
                <MaterialCommunityIcons name="account" size={70} color="#A8B8C6" />
              )}
              {enviandoFoto && (
                <View style={styles.loadingFoto}>
                  <ActivityIndicator color="#FFF" />
                </View>
              )}
              <View style={styles.badgeCamera}>
                <MaterialCommunityIcons name="camera" size={16} color="#FFF" />
              </View>
            </View>
          </TouchableOpacity>
          <Text style={styles.nomeUsuario}>{perfil?.nome_completo || usuarioLogado?.nome_completo}</Text>
          <Text style={styles.cargoUsuarioEstagiario}>
            Estagiário — INSS
          </Text>
        </View>

        {/* CARTÃO DE DADOS FUNCIONAIS ESTAGIÁRIO */}
        <View style={styles.cardDados}>
          <Text style={styles.tituloDados}>Dados Funcionais</Text>
          
          <View style={styles.linhaInfo}>
            <MaterialCommunityIcons name="identifier" size={20} color="#003366" />
            <View style={styles.textoLinhaContainer}>
              <Text style={styles.rotuloInfo}>Número SEII</Text>
              <Text style={styles.valorInfo}>{perfil?.numero_seii || 'Não cadastrado'}</Text>
            </View>
          </View>

          <View style={styles.linhaInfo}>
            <MaterialCommunityIcons name="card-account-details" size={20} color="#003366" />
            <View style={styles.textoLinhaContainer}>
              <Text style={styles.rotuloInfo}>Matrícula SISREF</Text>
              <Text style={styles.valorInfo}>{perfil?.sisref || 'Não cadastrado'}</Text>
            </View>
          </View>

          <View style={styles.linhaInfo}>
            <MaterialCommunityIcons name="email-outline" size={20} color="#003366" />
            <View style={styles.textoLinhaContainer}>
              <Text style={styles.rotuloInfo}>E-mail Institucional</Text>
              <Text style={styles.valorInfo} numberOfLines={1} adjustsFontSizeToFit>
                {perfil?.email_institucional || 'Não cadastrado'}
              </Text>
            </View>
          </View>

          <View style={styles.linhaInfo}>
            <MaterialCommunityIcons name="account-key-outline" size={20} color="#003366" />
            <View style={styles.textoLinhaContainer}>
              <Text style={styles.rotuloInfo}>Usuário da Rede</Text>
              <Text style={styles.valorInfo}>
                {extrairUsuarioRede(perfil?.email_institucional)}
              </Text>
            </View>
          </View>

          <View style={styles.linhaInfo}>
            <MaterialCommunityIcons name="calendar-check" size={20} color="#003366" />
            <View style={styles.textoLinhaContainer}>
              <Text style={styles.rotuloInfo}>Data de Início</Text>
              <Text style={styles.valorInfo}>{formatarData(perfil?.data_inicio)}</Text>
            </View>
          </View>

          <View style={styles.linhaInfo}>
            <MaterialCommunityIcons name="calendar-remove" size={20} color="#003366" />
            <View style={styles.textoLinhaContainer}>
              <Text style={styles.rotuloInfo} numberOfLines={1} adjustsFontSizeToFit>
                Fim do Contrato
              </Text>
              <Text style={styles.valorInfo}>{formatarData(perfil?.data_fim)}</Text>
            </View>
          </View>

          <View style={styles.linhaInfo}>
            <MaterialCommunityIcons name="island" size={20} color="#003366" />
            <View style={styles.textoLinhaContainer}>
              <Text style={styles.rotuloInfo} numberOfLines={1} adjustsFontSizeToFit>
                Previsão de Férias (6m)
              </Text>
              <Text style={styles.valorInfo}>{calcularPrevisaoFerias(perfil?.data_inicio)}</Text>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* TAB BAR ESTAGIÁRIO */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Dicionario')}>
          <MaterialCommunityIcons name="book-open-page-variant-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Dicionário</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Wiki')}>
          <MaterialCommunityIcons name="briefcase-search-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Triagem</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="home-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Início</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  cabecalho: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingTop: Platform.OS === 'ios' ? 65 : 55, 
    paddingBottom: 20, 
    backgroundColor: '#EAEFF3', 
    borderBottomLeftRadius: 24, 
    borderBottomRightRadius: 24, 
    paddingHorizontal: 20 
  },
  tituloApp: { fontSize: 20, fontWeight: 'bold', color: '#003366', marginTop: 6 },
  botaoVoltar: { marginTop: 6 },
  botaoChat: { marginTop: 6, position: 'relative', minWidth: 30, alignItems: 'center' },
  badgeNotificacao: { position: 'absolute', top: -4, right: -4, backgroundColor: '#DC2626', borderRadius: 9, minWidth: 18, height: 18, paddingHorizontal: 4, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  textoBadge: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  caixaCentro: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, backgroundColor: '#F8FAFC' },
  textoCarregando: { fontSize: 14, color: '#003366' },
  scrollConteudo: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 100 },
  secaoAvatar: { alignItems: 'center', marginVertical: 20, width: '100%' },
  caixaFoto: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', position: 'relative', borderWidth: 2, borderColor: '#003366' },
  avatar: { width: '100%', height: '100%', borderRadius: 50 },
  loadingFoto: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 50, justifyContent: 'center', alignItems: 'center' },
  badgeCamera: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#003366', borderRadius: 12, width: 26, height: 26, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#FFF' },
  nomeUsuario: { fontSize: 20, fontWeight: 'bold', color: '#003366', marginTop: 12, textAlign: 'center', width: '90%' },
  cargoUsuarioAdmin: { fontSize: 14, color: '#666', marginTop: 4, textAlign: 'center', width: '100%', flexWrap: 'wrap' },
  cargoUsuarioEstagiario: { fontSize: 14, color: '#666', marginTop: 4, textAlign: 'center', width: '100%', flexWrap: 'wrap' },
  cardDados: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3 },
  tituloDados: { fontSize: 16, fontWeight: 'bold', color: '#003366', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0', paddingBottom: 8 },
  linhaInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  textoLinhaContainer: { flex: 1 },
  rotuloInfo: { fontSize: 12, color: '#718096' },
  valorInfo: { fontSize: 15, fontWeight: '600', color: '#2D3748', marginTop: 1 },
  tabBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 65, backgroundColor: '#FFF', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingBottom: Platform.OS === 'ios' ? 10 : 0 },
  tabItem: { alignItems: 'center', justifyContent: 'center' },
  tabTexto: { fontSize: 10, color: '#666', marginTop: 2 }
});