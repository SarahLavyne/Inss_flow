import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Modal
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient';

const EMOJIS_PERMITIDOS = ['😂', '❤️', '😒', '👍', '👌', '😎', '🫡', '🙄', '🧐', '🥳', '🤮', '😡', '😵', '👎'];

// Configuração das paletas de cores solicitadas para as suas mensagens e botão de enviar
const TEMAS_CORES = {
  azul: '#003366',
  rosa: '#EC4899',
  azulClaro: '#3B82F6',
  verde: '#10B981'
};

export default function ChatScreen({ usuarioLogado, navesgarPara }) {
  const [mensagens, setMensagens] = useState([]);
  const [novoTexto, setNovoTexto] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const flatListRef = useRef(null);

  // Estado para controlar a cor atual do chat (Alterna entre: azul, rosa, azulClaro, verde)
  const [temaCor, setTemaCor] = useState('azul');

  // Estados para Edição e Menu de Opções
  const [mensagemSelecionada, setMensagemSelecionada] = useState(null);
  const [modalOpcoes, setModalOpcoes] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [textoEdicao, setTextoEdicao] = useState('');

  // Função para alternar o tema de cores ao clicar no botão do cabeçalho
  const alternarTemaCor = () => {
    const chaves = Object.keys(TEMAS_CORES);
    const proximoIndice = (chaves.indexOf(temaCor) + 1) % chaves.length;
    setTemaCor(chaves[proximoIndice]);
  };

  // Busca mensagens trazendo os dados do perfil associado
  const carregarMensagens = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('chat_mensagens')
        .select(`
          id,
          conteudo,
          criado_em,
          usuario_id,
          usuarios ( nome_completo, foto_url ),
          chat_reacoes ( id, usuario_id, emoji )
        `)
        .order('criado_em', { ascending: true });

      if (error) throw error;
      setMensagens(data || []);
    } catch (error) {
      console.error('Erro ao carregar chat:', error.message);
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarMensagens();

    // ESCUTA EM TEMPO REAL CORRIGIDA
    const canalChat = supabase
      .channel('mudancas_chat_geral')
      .on(
        'postgres_changes', 
        { event: '*', schema: 'public', table: 'chat_mensagens' }, 
        () => carregarMensagens()
      )
      .on(
        'postgres_changes', 
        { event: '*', schema: 'public', table: 'chat_reacoes' }, 
        () => carregarMensagens()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canalChat);
    };
  }, [carregarMensagens]);

  const enviarMensagem = async () => {
    if (!novoTexto.trim()) return;

    try {
      setEnviando(true);
      
      const { error } = await supabase
        .from('chat_mensagens')
        .insert([{ 
          usuario_id: Number(usuarioLogado.id), 
          conteudo: novoTexto.trim() 
        }]);

      if (error) throw error;

      setNovoTexto('');
      carregarMensagens(); 
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar sua mensagem.');
    } finally {
      setEnviando(false);
    }
  };

  const salvarEdicao = async () => {
    if (!textoEdicao.trim()) return;

    try {
      const { error } = await supabase
        .from('chat_mensagens')
        .update({ conteudo: textoEdicao.trim() })
        .eq('id', editandoId);

      if (error) throw error;
      setEditandoId(null);
      setTextoEdicao('');
      carregarMensagens();
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível editar o comentário.');
    }
  };

  const apagarMensagem = async (mensagemId) => {
    setModalOpcoes(false);

    Alert.alert(
      'Apagar Comentário',
      'Tem certeza que deseja excluir permanentemente este comentário?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('chat_mensagens')
                .delete()
                .eq('id', mensagemId);

              if (error) throw error;
              carregarMensagens();
            } catch (error) {
              console.error('Erro ao deletar:', error.message);
              Alert.alert('Erro', 'Não foi possível apagar a mensagem.');
            }
          }
        }
      ]
    );
  };

  const alternarReacao = async (mensagemId, emoji) => {
    const msgAtual = mensagens.find(m => m.id === mensagemId);
    const reacaoExistente = msgAtual?.chat_reacoes?.find(
      r => r.usuario_id === usuarioLogado.id && r.emoji === emoji
    );

    try {
      if (reacaoExistente) {
        await supabase
          .from('chat_reacoes')
          .delete()
          .eq('id', reacaoExistente.id);
      } else {
        await supabase
          .from('chat_reacoes')
          .insert([{ mensagem_id: mensagemId, usuario_id: Number(usuarioLogado.id), emoji }]);
      }
      carregarMensagens(); 
    } catch (error) {
      console.error('Erro ao reagir:', error.message);
    }
  };

  const denunciarMensagem = (mensagemId, textoMensagem) => {
    Alert.alert(
      'Denunciar Comentário',
      `Deseja denunciar esta mensagem para a administração?\n\n"${textoMensagem}"`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Denunciar',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('chat_denuncias')
                .insert([{ mensagem_id: mensagemId, denunciante_id: Number(usuarioLogado.id) }]);

              if (error) throw error;
              Alert.alert('Sucesso', 'A mensagem foi denunciada. A administração irá analisar.');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível registrar a denúncia.');
            }
          }
        }
      ]
    );
  };

  const abrirOpcoesMensagem = (mensagem) => {
    setMensagemSelecionada(mensagem);
    setModalOpcoes(true);
  };

  // Ajustado o retorno para garantir visibilidade e contagem correta em telas AMOLED/A32
  const renderizarContadorReacoes = (reacoes, ehMeu) => {
    if (!reacoes || reacoes.length === 0) return null;

    const contagem = reacoes.reduce((acc, curr) => {
      acc[curr.emoji] = (acc[curr.emoji] || 0) + 1;
      return acc;
    }, {});

    return (
      <View style={[styles.containerContadorReacoes, ehMeu ? { alignSelf: 'flex-end' } : { alignSelf: 'flex-start' }]}>
        {Object.keys(contagem).map((emoji) => (
          <View key={emoji} style={styles.badgeReacao}>
            <Text style={styles.textoBadgeReacao}>{emoji} {contagem[emoji]}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderItem = ({ item }) => {
    const ehMeu = item.usuario_id === usuarioLogado.id;
    const dadosUsuario = item.usuarios;
    const temFoto = dadosUsuario?.foto_url && 
                    dadosUsuario.foto_url !== 'SemImagem.png' && 
                    dadosUsuario.foto_url.startsWith('http');

    // Define dinamicamente a cor do balão se for mensagem do usuário logado
    const corBalaoDinamico = ehMeu ? { backgroundColor: TEMAS_CORES[temaCor] } : styles.balaoOutro;

    return (
      <View style={[styles.containerMensagem, ehMeu ? styles.minhaMensagemAlinhamento : styles.outraMensagemAlinhamento]}>
        
        {!ehMeu && (
          <View style={styles.containerAvatarChat}>
            {temFoto ? (
              <Image source={{ uri: dadosUsuario.foto_url }} style={styles.avatarChat} />
            ) : (
              <MaterialCommunityIcons name="account-circle" size={32} color="#A8B8C6" />
            )}
          </View>
        )}

        <View style={styles.corpoMensagemArea}>
          <View style={[styles.balaoMensagem, corBalaoDinamico]}>
            <View style={styles.linhaTopoBalao}>
              {!ehMeu && <Text style={styles.nomeRemetente}>{dadosUsuario?.nome_completo || 'Usuário'}</Text>}
              
              {ehMeu && (
                <TouchableOpacity onPress={() => abrirOpcoesMensagem(item)} style={styles.botaoMaisOpcoes}>
                  <MaterialCommunityIcons name="dots-horizontal" size={16} color="#FFF" />
                </TouchableOpacity>
              )}
            </View>

            {editandoId === item.id ? (
              <View style={styles.containerEdicaoBalao}>
                <TextInput
                  style={styles.inputEdicao}
                  value={textoEdicao}
                  onChangeText={setTextoEdicao}
                  multiline
                />
                <View style={styles.linhaBotoesEdicao}>
                  <TouchableOpacity onPress={() => setEditandoId(null)} style={styles.botaoCancelarEdicao}>
                    <Text style={styles.textoBotaoEdicao}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={salvarEdicao} style={styles.botaoSalvarEdicao}>
                    <Text style={styles.textoBotaoEdicao}>Salvar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <Text style={ehMeu ? styles.textoMensagemMeu : styles.textoMensagemOutro}>{item.conteudo}</Text>
            )}
            
            <View style={styles.linhaAcoesMensagem}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollEmojis}>
                {EMOJIS_PERMITIDOS.map(emoji => (
                  <TouchableOpacity key={emoji} onPress={() => alternarReacao(item.id, emoji)} style={styles.opcaoEmoji}>
                    <Text style={styles.textoOpcaoEmoji}>{emoji}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {!ehMeu && (
                <TouchableOpacity onPress={() => denunciarMensagem(item.id, item.conteudo)} style={styles.botaoDenuncia}>
                  <MaterialCommunityIcons name="alert-octagon-outline" size={18} color="#E53E3E" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {renderizarContadorReacoes(item.chat_reacoes, ehMeu)}
        </View>

      </View>
    );
  };

  if (carregando) {
    return (
      <View style={styles.caixaCentro}>
        <ActivityIndicator size="large" color="#003366" />
        <Text style={styles.textoCarregando}>Carregando chat...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 45} 
    >
      <View style={{ flex: 1 }}>
        
        {/* Cabeçalho */}
        <View style={styles.cabecalho}>
          <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Home')}>
            <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
          </TouchableOpacity>
          <Text style={styles.tituloApp}>Chat Geral</Text>
          
          {/* Botão de Paleta para alternar dinamicamente a cor das mensagens e do botão de envio */}
          <TouchableOpacity style={styles.botaoMudarCor} onPress={alternarTemaCor}>
            <MaterialCommunityIcons name="palette-outline" size={26} color={TEMAS_CORES[temaCor]} />
          </TouchableOpacity>
        </View>

        {/* FlatList Otimizada e Fluida */}
        <FlatList
          ref={flatListRef}
          data={mensagens}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listaConteudo}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews={Platform.OS === 'android'}
          maxToRenderPerBatch={10}
          windowSize={5}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Barra de Digitação */}
        <View style={styles.barraEntrada}>
          <TextInput
            style={styles.input}
            placeholder="Digite sua mensagem pública..."
            placeholderTextColor="#94A3B8"
            value={novoTexto}
            onChangeText={setNovoTexto}
            multiline
          />
          {/* Botão Enviar com cor adaptável baseada no tema dinâmico */}
          <TouchableOpacity 
            style={[styles.botaoEnviar, { backgroundColor: TEMAS_CORES[temaCor] }]} 
            onPress={enviarMensagem} 
            disabled={enviando}
          >
            {enviando ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <MaterialCommunityIcons name="send" size={22} color="#FFF" />
            )}
          </TouchableOpacity>
        </View>

      </View>

      {/* Menu Modal de Opções */}
      <Modal visible={modalOpcoes} animationType="fade" transparent={true}>
        <TouchableOpacity style={styles.modalFundo} activeOpacity={1} onPress={() => setModalOpcoes(false)}>
          <View style={styles.modalConteudoMenu}>
            <TouchableOpacity 
              style={styles.opcaoMenuBotao} 
              onPress={() => {
                setEditandoId(mensagemSelecionada.id);
                setTextoEdicao(mensagemSelecionada.conteudo);
                setModalOpcoes(false);
              }}
            >
              <MaterialCommunityIcons name="pencil-outline" size={20} color="#2D3748" />
              <Text style={styles.textoOpcaoMenu}>Editar Comentário</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.opcaoMenuBotao, { borderBottomWidth: 0 }]} 
              onPress={() => apagarMensagem(mensagemSelecionada.id)}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={20} color="#E53E3E" />
              <Text style={[styles.textoOpcaoMenu, { color: '#E53E3E' }]}>Apagar Comentário</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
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
  tituloApp: { fontSize: 20, fontWeight: 'bold', color: '#003366', marginTop: 6, marginLeft: 12 },
  botaoVoltar: { marginTop: 6 },
  botaoMudarCor: { marginTop: 6, padding: 4 },
  caixaCentro: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, backgroundColor: '#F8FAFC' },
  textoCarregando: { fontSize: 14, color: '#003366' },
  listaConteudo: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 20 },
  containerMensagem: { flexDirection: 'row', marginBottom: 10, maxWidth: '85%' },
  minhaMensagemAlinhamento: { alignSelf: 'flex-end' },
  outraMensagemAlinhamento: { alignSelf: 'flex-start' },
  containerAvatarChat: { marginRight: 8, justifyContent: 'flex-end' },
  avatarChat: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: '#003366' },
  corpoMensagemArea: { flexDirection: 'column', minWidth: 100 },
  balaoMensagem: { borderRadius: 16, paddingHorizontal: 12, paddingVertical: 5, minWidth: 80, maxWidth: 250, paddingTop: 8, paddingBottom: 6, elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
  balaoMeu: { borderBottomRightRadius: 2 },
  balaoOutro: { backgroundColor: '#FFF', borderBottomLeftRadius: 2, borderWidth: 1, borderColor: '#E2E8F0' },
  linhaTopoBalao: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', marginBottom: 4, width: '100%' },
  nomeRemetente: { fontSize: 12, fontWeight: 'bold', color: '#003366', marginRight: 'auto' },
  botaoMaisOpcoes: { alignSelf: 'flex-end', paddingLeft: 10, paddingBottom: 2 },
  textoMensagemMeu: { fontSize: 15, color: '#FFF', lineHeight: 20 },
  textoMensagemOutro: { fontSize: 15, color: '#2D3748', lineHeight: 20 },
  containerEdicaoBalao: { width: 200, marginTop: 4 },
  inputEdicao: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8, padding: 6, color: '#FFF', fontSize: 14 },
  linhaBotoesEdicao: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 6 },
  botaoCancelarEdicao: { padding: 4 },
  botaoSalvarEdicao: { backgroundColor: '#FFF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  textoBotaoEdicao: { fontSize: 12, fontWeight: 'bold', color: '#003366' },
  linhaAcoesMensagem: { flexDirection: 'row', alignItems: 'center', marginTop: 6, borderTopWidth: 0.5, borderTopColor: 'rgba(160, 170, 178, 0.3)', paddingTop: 4, gap: 8 },
  scrollEmojis: { maxWidth: 180 },
  opcaoEmoji: { paddingHorizontal: 8 },
  textoOpcaoEmoji: { fontSize: 16 },
  botaoDenuncia: { padding: 2 },
  containerContadorReacoes: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 2, gap: 4, paddingHorizontal: 4 },
  badgeReacao: { backgroundColor: '#E2E8F0', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, minWidth: 36, alignItems: 'center', justifyContent: 'center' },
  textoBadgeReacao: { fontSize: 11, color: '#1E293B', fontWeight: '600' },
  barraEntrada: { flexDirection: 'row', padding: 12, backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E2E8F0', alignItems: 'center', paddingBottom: Platform.OS === 'ios' ? 25 : 12 },
  input: { flex: 1, backgroundColor: '#F1F5F9', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, fontSize: 15, maxHeight: 100, color: '#2D3748' },
  botaoEnviar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },
  modalFundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalConteudoMenu: { backgroundColor: '#FFF', borderRadius: 12, width: '70%', padding: 6 },
  opcaoMenuBotao: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12, borderBottomWidth: 1, borderBottomColor: '#EDF2F7' },
  textoOpcaoMenu: { fontSize: 15, fontWeight: '500', color: '#2D3748' }
});