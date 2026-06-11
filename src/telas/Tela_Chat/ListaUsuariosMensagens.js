import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient';

export default function ListaUsuariosMensagens({ usuarioLogado, navesgarPara }) {
  const [contatos, setContatos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  // Controla se é a primeira vez que a lista está abrindo na sessão
  const ehPrimeiroCarregamento = useRef(true);

  const ehAdmin = usuarioLogado?.role === 'adm';

  const carregarContatosEChats = useCallback(async () => {
    try {
      // SÓ ativa o esqueleto de carregamento na primeira inicialização da tela
      if (ehPrimeiroCarregamento.current) {
        setCarregando(true);
      }

      let consultaUsuarios = supabase.from('usuarios').select('id, nome_completo, foto_url, role');

      // SEPARAÇÃO DE PAPÉIS:
      if (ehAdmin) {
        // Admin vê todos os estagiários
        consultaUsuarios = consultaUsuarios.neq('role', 'adm');
      } else {
        // Estagiário vê apenas o administrador
        consultaUsuarios = consultaUsuarios.eq('role', 'adm');
      }

      const { data: usuarios, error: errorUsers } = await consultaUsuarios;
      if (errorUsers) throw errorUsers;

      // Busca as mensagens privadas onde o usuário logado esteja envolvido
      const { data: mensagens, error: errorMessages } = await supabase
        .from('chat_privado_mensagens')
        .select('id, conteudo, criado_em, remetente_id, destinatario_id, lida')
        .or(`remetente_id.eq.${usuarioLogado.id},destinatario_id.eq.${usuarioLogado.id}`)
        .order('criado_em', { ascending: false });

      if (errorMessages) throw errorMessages;

      // Processa o cruzamento de dados para gerar a última mensagem e o contador de não lidas
      const listaFormatada = usuarios.map((user) => {
        const mensagensDoContato = mensagens.filter(
          (m) => m.remetente_id === user.id || m.destinatario_id === user.id
        );

        const ultimaMsg = mensagensDoContato[0] || null;

        // Conta quantas mensagens este contato enviou para o usuário logado que ainda estão como lida = false
        const naoLidas = mensagensDoContato.filter(
          (m) => m.remetente_id === user.id && m.destinatario_id === usuarioLogado.id && !m.lida
        ).length;

        return {
          ...user,
          ultimaMensagem: ultimaMsg ? ultimaMsg.conteudo : 'Nenhuma mensagem trocada',
          dataUltimaMensagem: ultimaMsg ? ultimaMsg.criado_em : null,
          foiMinha: ultimaMsg ? ultimaMsg.remetente_id === usuarioLogado.id : false,
          msgLida: ultimaMsg ? ultimaMsg.lida : true,
          quantidadeNaoLidas: naoLidas,
        };
      });

      // Ordena para que quem interagiu por último fique no topo da lista
      listaFormatada.sort((a, b) => {
        if (!a.dataUltimaMensagem) return 1;
        if (!b.dataUltimaMensagem) return -1;
        return new Date(b.dataUltimaMensagem) - new Date(a.dataUltimaMensagem);
      });

      setContatos(listaFormatada);
    } catch (error) {
      console.error('Erro ao carregar lista de contatos:', error.message);
    } finally {
      // Encerra o carregador e desativa a flag para atualizações futuras
      setCarregando(false);
      ehPrimeiroCarregamento.current = false;
    }
  }, [usuarioLogado, ehAdmin]);

  // Escuta o banco em tempo real para atualizar mensagens e balões de notificação
  useEffect(() => {
    carregarContatosEChats();

    const canalContatos = supabase
      .channel('atualizacao_lista_contatos')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chat_privado_mensagens' },
        () => carregarContatosEChats() // Atualiza os contatos sem piscar a tela!
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canalContatos);
    };
  }, [carregarContatosEChats]);

  const renderItem = ({ item }) => {
    const temFoto = item.foto_url && item.foto_url !== 'SemImagem.png' && item.foto_url.startsWith('http');

    return (
      <TouchableOpacity
        style={styles.cardContato}
        onPress={() => navesgarPara('ChatPrivado', { usuarioDestino: item })}
      >
        {/* Foto de Perfil */}
        <View style={styles.containerAvatar}>
          {temFoto ? (
            <Image source={{ uri: item.foto_url }} style={styles.avatar} />
          ) : (
            <MaterialCommunityIcons name="account-circle" size={55} color="#A8B8C6" />
          )}
        </View>

        {/* Informações de Texto */}
        <View style={styles.conteudoContato}>
          <View style={styles.linhaTopo}>
            <Text style={styles.nomeContato} numberOfLines={1}>{item.nome_completo}</Text>
            {item.role === 'adm' && (
              <View style={styles.badgeAdminTag}>
                <Text style={styles.textoAdminTag}>Admin</Text>
              </View>
            )}
          </View>

          <View style={styles.linhaMensagem}>
            {/* Confirmação de leitura visual para mensagens enviadas pelo usuário logado */}
            {item.dataUltimaMensagem && item.foiMinha && (
              <MaterialCommunityIcons
                name={item.msgLida ? "check-all" : "check"}
                size={16}
                color={item.msgLida ? "#3182CE" : "#718096"}
                style={{ marginRight: 4 }}
              />
            )}
            <Text style={styles.ultimaMensagem} numberOfLines={1}>
              {item.ultimaMensagem}
            </Text>
          </View>
        </View>

        {/* Quantidade de mensagens novas pendentes */}
        {item.quantidadeNaoLidas > 0 && (
          <View style={styles.containerBadge}>
            <View style={styles.badgeMensagens}>
              <Text style={styles.textoBadge}>{item.quantidadeNaoLidas}</Text>
            </View>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (carregando) {
    return (
      <View style={styles.caixaCentro}>
        <ActivityIndicator size="large" color="#003366" />
        <Text style={styles.textoCarregando}>Carregando contatos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <TouchableOpacity onPress={() => navesgarPara('Perfil')}>
          <MaterialCommunityIcons name="chevron-left" size={32} color="#003366" />
        </TouchableOpacity>
        <Text style={styles.tituloApp}>
          {ehAdmin ? 'Estagiários' : 'Falar com a Adm'}
        </Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Lista de Conversas */}
      <FlatList
        data={contatos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listaConteudo}
        ListEmptyComponent={
          <View style={styles.caixaVazia}>
            <MaterialCommunityIcons name="message-text-off-outline" size={50} color="#A0AAB2" />
            <Text style={styles.textoVazio}>
              {ehAdmin 
                ? 'Nenhum estagiário cadastrado no sistema.' 
                : 'Nenhum administrador disponível no momento.'}
            </Text>
          </View>
        }
      />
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
  caixaCentro: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, backgroundColor: '#F8FAFC' },
  textoCarregando: { fontSize: 14, color: '#003366' },
  listaConteudo: { paddingHorizontal: 16, paddingTop: 12 },
  cardContato: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  containerAvatar: { marginRight: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: '#003366' },
  conteudoContato: { flex: 1, justifyContent: 'center' },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  nomeContato: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', flex: 1, marginRight: 8 },
  badgeAdminTag: { backgroundColor: '#E2E8F0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  textoAdminTag: { fontSize: 11, color: '#003366', fontWeight: 'bold' },
  linhaMensagem: { flexDirection: 'row', alignItems: 'center' },
  ultimaMensagem: { fontSize: 13, color: '#64748B', flex: 1 },
  containerBadge: { marginLeft: 8, justifyContent: 'center', alignItems: 'center' },
  badgeMensagens: { backgroundColor: '#003366', borderRadius: 10, minWidth: 20, height: 20, paddingHorizontal: 6, justifyContent: 'center', alignItems: 'center' },
  textoBadge: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  caixaVazia: { alignItems: 'center', justifyContent: 'center', marginTop: 100, gap: 10 },
  textoVazio: { fontSize: 14, color: '#718096', textAlign: 'center' }
});