import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  Keyboard
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient';

const TEMAS_CORES = {
  azul: '#003366',
  rosa: '#EC4899',
  azulClaro: '#3B82F6',
  verde: '#10B981'
};

export default function ChatPrivado({ usuarioLogado, navesgarPara, parametros }) {
  const usuarioDestino = parametros?.usuarioDestino;

  const [mensagens, setMensagens] = useState([]);
  const [novoTexto, setNovoTexto] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [temaCor, setTemaCor] = useState('azul');
  const flatListRef = useRef(null);

  const alternarTemaCor = () => {
    const chaves = Object.keys(TEMAS_CORES);
    const proximoIndice = (chaves.indexOf(temaCor) + 1) % chaves.length;
    setTemaCor(chaves[proximoIndice]);
  };

  const marcarComoLidas = useCallback(async () => {
    if (!usuarioLogado?.id || !usuarioDestino?.id) return;

    try {
      await supabase
        .from('chat_privado_mensagens')
        .update({ lida: true })
        .eq('remetente_id', usuarioDestino.id)
        .eq('destinatario_id', usuarioLogado.id)
        .eq('lida', false);
    } catch (error) {
      console.error('Erro ao marcar mensagens como lidas:', error.message);
    }
  }, [usuarioLogado, usuarioDestino]);

  const carregarMensagens = useCallback(async () => {
    if (!usuarioLogado?.id || !usuarioDestino?.id) {
      setCarregando(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('chat_privado_mensagens')
        .select('*')
        .or(`and(remetente_id.eq.${usuarioLogado.id},destinatario_id.eq.${usuarioDestino.id}),and(remetente_id.eq.${usuarioDestino.id},destinatario_id.eq.${usuarioLogado.id})`)
        .order('criado_em', { ascending: true });

      if (error) throw error;

      setMensagens(data || []);
      marcarComoLidas();
    } catch (error) {
      console.error('Erro ao buscar mensagens privadas:', error.message);
    } finally {
      setCarregando(false);
    }
  }, [usuarioLogado, usuarioDestino, marcarComoLidas]);

  useEffect(() => {
    carregarMensagens();

    const canalMensagemPrivada = supabase
      .channel(`chat_privado_${usuarioLogado?.id}_${usuarioDestino?.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_privado_mensagens' },
        (payload) => {
          const novaMsg = payload.new;
          const pertenceAoChat = 
            (novaMsg.remetente_id === usuarioLogado.id && novaMsg.destinatario_id === usuarioDestino.id) ||
            (novaMsg.remetente_id === usuarioDestino.id && novaMsg.destinatario_id === usuarioLogado.id);

          if (pertenceAoChat) {
            setMensagens((prev) => [...prev, novaMsg]);
            if (novaMsg.remetente_id === usuarioDestino.id) {
              marcarComoLidas();
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'chat_privado_mensagens' },
        () => { carregarMensagens(); }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canalMensagemPrivada);
    };
  }, [carregarMensagens, usuarioLogado, usuarioDestino, marcarComoLidas]);

  const enviarMensagem = async () => {
    if (!novoTexto.trim() || !usuarioLogado?.id || !usuarioDestino?.id) return;

    const mensagemParaEnviar = novoTexto.trim();
    setNovoTexto('');

    try {
      const { error } = await supabase
        .from('chat_privado_mensagens')
        .insert([
          {
            remetente_id: usuarioLogado.id,
            destinatario_id: usuarioDestino.id,
            conteudo: mensagemParaEnviar,
            lida: false
          }
        ]);

      if (error) throw error;
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error.message);
    }
  };

  const formatarHoraio = (dataString) => {
    if (!dataString) return '';
    const d = new Date(dataString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderItem = ({ item }) => {
    const souEu = item.remetente_id === usuarioLogado.id;

    const estiloBalaoDinamico = souEu 
      ? { backgroundColor: TEMAS_CORES[temaCor], alignSelf: 'flex-end', borderBottomRightRadius: 2 } 
      : { backgroundColor: '#FFF', alignSelf: 'flex-start', borderBottomLeftRadius: 2 };

    return (
      <View style={[styles.containerBalao, souEu ? styles.alinharDireita : styles.alinharEsquerda]}>
        <View style={[styles.balao, estiloBalaoDinamico]}>
          {/* Removido o container intermediário desnecessário para evitar o bug de Flexbox do Android */}
          <Text style={[styles.textoMensagem, souEu ? styles.textoEu : styles.textoOutro]}>
            {item.conteudo}
            {/* Esse texto invisível cria um espaço (padding artificial) para o relógio não cobrir as últimas letras */}
            <Text style={{ color: 'transparent' }}>{"      "}</Text>
          </Text>
          
          <View style={styles.rodapeBalao}>
            <Text style={[styles.horarioTexto, souEu && { color: 'rgba(255,255,255,0.7)' }]}>
              {formatarHoraio(item.criado_em)}
            </Text>
            {souEu && (
              <MaterialCommunityIcons
                name={item.lida ? "check-all" : "check"}
                size={14}
                color={item.lida ? "#60A5FA" : "rgba(255,255,255,0.5)"}
                style={{ marginLeft: 2 }}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  if (!usuarioDestino) {
    return (
      <View style={styles.caixaCentro}>
        <Text style={styles.textoErro}>Usuário inválido ou não selecionado.</Text>
        <TouchableOpacity style={styles.botaoVoltar} onPress={() => navesgarPara('Perfil')}>
          <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Voltar</Text>
        </TouchableOpacity>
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
        
        <View style={styles.cabecalho}>
          <TouchableOpacity 
            onPress={() => navesgarPara(usuarioLogado.role === 'adm' ? 'ListaUsuariosMensagens' : 'Perfil')}
            style={styles.paddingAcao}
          >
            <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
          </TouchableOpacity>

          <View style={styles.perfilCabecalho}>
            {usuarioDestino.foto_url && usuarioDestino.foto_url !== 'SemImagem.png' ? (
              <Image source={{ uri: usuarioDestino.foto_url }} style={styles.avatarMini} />
            ) : (
              <MaterialCommunityIcons name="account-circle" size={36} color="#A8B8C6" />
            )}
            <Text style={styles.nomeCabecalho} numberOfLines={1}>
              {usuarioDestino.nome_completo}
            </Text>
          </View>

          <TouchableOpacity style={styles.paddingAcao} onPress={alternarTemaCor}>
            <MaterialCommunityIcons name="palette-outline" size={26} color={TEMAS_CORES[temaCor]} />
          </TouchableOpacity>
        </View>

        {carregando ? (
          <View style={styles.caixaCentro}>
            <ActivityIndicator size="large" color="#003366" />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={mensagens}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listaConteudo}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
            removeClippedSubviews={Platform.OS === 'android'}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <View style={styles.caixaVazia}>
                <MaterialCommunityIcons name="chat-processing-outline" size={45} color="#CBD5E1" />
                <Text style={styles.textoVazio}>Inicie a conversa enviando uma mensagem abaixo.</Text>
              </View>
            }
          />
        )}

        <View style={styles.barraInput}>
          <TextInput
            style={styles.input}
            placeholder="Digite sua mensagem..."
            placeholderTextColor="#94A3B8"
            value={novoTexto}
            onChangeText={setNovoTexto}
            multiline
          />
          <TouchableOpacity 
            style={[
              styles.botaoEnviar, 
              { backgroundColor: TEMAS_CORES[temaCor] },
              !novoTexto.trim() && styles.botaoEnviarDesativado
            ]} 
            onPress={enviarMensagem}
            disabled={!novoTexto.trim()}
          >
            <MaterialCommunityIcons name="send" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 15,
    backgroundColor: '#EAEFF3',
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0'
  },
  paddingAcao: { padding: 4, justifyContent: 'center', alignItems: 'center' },
  perfilCabecalho: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginLeft: 4 },
  avatarMini: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: '#003366' },
  nomeCabecalho: { fontSize: 16, fontWeight: 'bold', color: '#003366', maxWidth: '80%' },
  caixaCentro: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F1F5F9' },
  textoErro: { fontSize: 15, color: '#64748B', marginBottom: 15 },
  botaoVoltar: { backgroundColor: '#003366', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  listaConteudo: { paddingHorizontal: 14, paddingTop: 16, paddingBottom: 16 },
  containerBalao: { flexDirection: 'row', marginVertical: 4, width: '100%' }, // O pai controla o alinhamento esquerdo/direito da linha
  alinharDireita: { justifyContent: 'flex-end' },
  alinharEsquerda: { justifyContent: 'flex-start' },
  balao: { 
    maxWidth: '78%', 
    minWidth: '25%', // Mantém uma largura base segura para frases curtíssimas
    borderRadius: 18, 
    paddingHorizontal: 12, 
    paddingTop: 8,
    paddingBottom: 22, // Deixa um espaço reservado fixo na parte inferior para o rodapé absoluto
    elevation: 0.5, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 1 }, 
    shadowOpacity: 0.05, 
    shadowRadius: 1,
    position: 'relative' // Torna o balão a referência para o posicionamento do rodapé
  },
  textoMensagem: { fontSize: 15, lineHeight: 21 },
  textoEu: { color: '#FFF' },
  textoOutro: { color: '#1E293B' },
  rodapeBalao: { 
    position: 'absolute', // Retira o rodapé do fluxo horizontal do flexbox, liberando o texto para crescer
    bottom: 4, 
    right: 10, 
    flexDirection: 'row', 
    alignItems: 'center'
  },
  horarioTexto: { fontSize: 10, color: '#94A3B8' },
  barraInput: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#FFF', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingBottom: Platform.OS === 'ios' ? 25 : 10 },
  input: { flex: 1, minHeight: 40, maxHeight: 100, backgroundColor: '#F8FAFC', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, fontSize: 15, color: '#1E293B', borderWidth: 1, borderColor: '#E2E8F0', marginRight: 8 },
  botaoEnviar: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  botaoEnviarDesativado: { backgroundColor: '#94A3B8', opacity: 0.6 },
  caixaVazia: { alignItems: 'center', marginTop: 150, gap: 10, paddingHorizontal: 30 },
  textoVazio: { fontSize: 14, color: '#94A3B8', textAlign: 'center', lineHeight: 20 }
});