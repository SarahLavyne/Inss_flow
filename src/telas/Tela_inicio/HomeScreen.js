import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  Platform,
  Alert,
  Image 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { supabase } from '../../../supabaseClient'; 

export default function HomeScreen({ usuarioLogado, navesgarPara }) {
  const [pesquisa, setPesquisa] = useState('');
  const [resultados, setResultados] = useState([]);
  const [buscando, setBuscando] = useState(false);

  const atalhosLinha1 = [
    { id: 1, nome: 'Senha do gov', categoriaAlvo: 'S', termoAlvo: 'Senha Meu Gov.br', cor: '#00B4D8' },
    { id: 2, nome: 'Empréstimos', categoriaAlvo: 'E', termoAlvo: 'Empréstimo Consignado', cor: '#2EC4B6' },
    { id: 3, nome: 'Cédula C', categoriaAlvo: 'C', termoAlvo: 'Cédula C', cor: '#FF9F1C' },
    { id: 4, nome: 'Margem de crédito', categoriaAlvo: 'M', termoAlvo: 'Margem Consignável', cor: '#20BF6B' },
  ];

  const atalhosLinha2 = [
    { id: 5, nome: 'Número do benefício', categoriaAlvo: 'N', termoAlvo: 'Número do Benefício (NB)', cor: '#D97706' },
    { id: 6, nome: 'Vínculos', categoriaAlvo: 'V', termoAlvo: 'Vínculo Empregatício', cor: '#FFD166' },
    { id: 7, nome: 'Prova de vida', categoriaAlvo: 'P', termoAlvo: 'Prova de Vida', cor: '#A30036' },
  ];

  // LOGICA ATUALIZADA: Validação rígida direta com a string 'adm' do banco de dados
  useEffect(() => {
    if (!usuarioLogado?.id) return;

    const verificarSeAindaEAdmin = async () => {
      try {
        const { data, error } = await supabase
          .from('usuarios')
          .select('role')
          .eq('id', usuarioLogado.id)
          .single();

        if (!error && data) {
          // Se o app renderiza como ADMIN, mas o banco de dados aponta que não é mais admin
          if (usuarioLogado.isAdmin && data.role !== 'adm') {
            Alert.alert(
              'Acesso Modificado',
              'Seu nível de acesso foi alterado pelo administrador. O aplicativo será desconectado para atualizar as permissões.',
              [
                {
                  text: 'OK',
                  onPress: async () => {
                    await supabase.auth.signOut();
                    navesgarPara(null); // Retorna e limpa a sessão para a tela de Login
                  }
                }
              ],
              { cancelable: false }
            );
          }
        }
      } catch (err) {
        console.error('Erro na checagem de segurança:', err);
      }
    };

    // Executa imediatamente ao carregar o componente
    verificarSeAindaEAdmin();

    // Consulta recorrente a cada 4 segundos para testes precisos entre aparelhos distintos
    const intervaloSeguranca = setInterval(verificarSeAindaEAdmin, 4000);

    return () => clearInterval(intervaloSeguranca);
  }, [usuarioLogado]);

  useEffect(() => {
    if (pesquisa.trim().length === 0) {
      setResultados([]);
      return;
    }

    const buscarTermosEstrategicos = setTimeout(async () => {
      setBuscando(true);
      try {
        const { data, error } = await supabase
          .from('dicionario')
          .select('termo, descricao, categoria')
          .ilike('termo', `%${pesquisa}%`) 
          .limit(5);

        if (!error && data) {
          setResultados(data);
        }
      } catch (err) {
        console.error('Erro na pesquisa rápida:', err);
      } finally {
        setBuscando(false);
      }
    }, 400);

    return () => clearTimeout(buscarTermosEstrategicos);
  }, [pesquisa]);

  const lidarComLogout = () => {
    Alert.alert(
      'Sair da Conta',
      'Deseja encerrar sua sessão no portal INSS Flow?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive', 
          onPress: async () => {
            await supabase.auth.signOut();
            navesgarPara(null);
          } 
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        
        {/* CABEÇALHO */}
        <View style={styles.cabecalho}>
          {usuarioLogado?.isAdmin ? (
            <TouchableOpacity onPress={() => navesgarPara('AdminDashboard')} style={styles.botaoAdminContainer}>
              <MaterialCommunityIcons name="shield-check" size={16} color="#FFF" />
              <Text style={styles.textoAdminBotao}>ADMIN</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 85 }} /> 
          )}

          <Text style={styles.tituloApp}>INSS FLOW</Text>
          
          <TouchableOpacity onPress={lidarComLogout} style={styles.botaoLogout}>
            <MaterialCommunityIcons name="logout" size={24} color="#003366" />
          </TouchableOpacity>
        </View>

        {/* BARRA DE PESQUISA */}
        <View style={styles.containerPesquisa}>
          <View style={styles.barraPesquisa}>
            <MaterialCommunityIcons name="magnify" size={22} color="#888" style={styles.iconePesquisa} />
            <TextInput
              style={styles.inputPesquisa}
              placeholder="Buscar termos do dicionário..."
              placeholderTextColor="#888"
              value={pesquisa}
              onChangeText={setPesquisa}
            />
            {buscando && (
              <ActivityIndicator size="small" color="#003366" style={{ marginRight: 8 }} />
            )}
            {pesquisa.length > 0 && (
              <TouchableOpacity onPress={() => setPesquisa('')}>
                <MaterialCommunityIcons name="close-circle" size={18} color="#888" />
              </TouchableOpacity>
            )}
          </View>

          {/* RESULTADOS DA PESQUISA RÁPIDA */}
          {pesquisa.trim().length > 0 && (
            <View style={styles.containerResultados}>
              {resultados.length > 0 ? (
                resultados.map((item, index) => (
                  <TouchableOpacity 
                    key={index} 
                    style={styles.itemResultado}
                    onPress={() => {
                      setPesquisa('');
                      navesgarPara('Dicionario', { 
                        letraFoco: item.categoria, 
                        termoFoco: item.termo 
                      });
                    }}
                  >
                    <MaterialCommunityIcons name="book-search-outline" size={18} color="#003366" />
                    <View style={styles.textoItemResultadoContainer}>
                      <Text style={styles.textoTermoResultado}>{item.termo}</Text>
                      <Text numberOfLines={1} style={styles.textoDescricaoResultado}>
                        {item.descricao}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                !buscando && (
                  <Text style={styles.textoNenhumResultado}>Nenhum termo encontrado 😕</Text>
                )
              )}
            </View>
          )}
        </View>

        {/* SEÇÃO DE ATALHOS RÁPIDOS */}
        <View style={styles.secaoAtalhos}>
          <Text style={styles.tituloSecao}>Atalhos rápidos</Text>
          <View style={styles.linhaAtalhos}>
            {atalhosLinha1.map((atalho) => (
              <TouchableOpacity 
                key={atalho.id} 
                style={[styles.tagAtalho, { backgroundColor: atalho.cor }]}
                onPress={() => navesgarPara('Dicionario', { 
                  letraFoco: atalho.categoriaAlvo, 
                  termoFoco: atalho.termoAlvo 
                })}
              >
                <Text style={styles.textoTag}>{atalho.nome}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.linhaAtalhos}>
            {atalhosLinha2.map((atalho) => (
              <TouchableOpacity 
                key={atalho.id} 
                style={[styles.tagAtalho, { backgroundColor: atalho.cor }]}
                onPress={() => navesgarPara('Dicionario', { 
                  letraFoco: atalho.categoriaAlvo, 
                  termoFoco: atalho.termoAlvo 
                })}
              >
                <Text style={styles.textoTag}>{atalho.nome}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* GRID DE MENUS CONFIGURADO COM IMAGENS LOCAIS PNG BRANCAS */}
        <View style={styles.gridMenus}>
          <TouchableOpacity style={styles.cardMenu} onPress={() => navesgarPara('Dicionario')}>
            <View style={[styles.iconeCardContainer, { backgroundColor: '#003366' }]}>
              <Image 
                source={require('../../../Imagens/Dicionario.png')} 
                style={styles.imagemMenuPrincipal}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.textoCard}>DICIONÁRIO</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cardMenu} onPress={() => navesgarPara('Beneficios')}>
            <View style={[styles.iconeCardContainer, { backgroundColor: '#003366' }]}>
              <Image 
                source={require('../../../Imagens/Beneficio.png')} 
                style={styles.imagemMenuPrincipal}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.textoCard}>BENEFÍCIOS</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cardMenu} onPress={() => navesgarPara('Wiki')}>
            <View style={[styles.iconeCardContainer, { backgroundColor: '#003366' }]}>
              <Image 
                source={require('../../../Imagens/WIKI.png')} 
                style={styles.imagemMenuPrincipal}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.textoCard}>WIKI DA TRIAGEM</Text>
          </TouchableOpacity>
        </View>

        {/* COMUNIDADE INTERNA */}
        <View style={styles.secaoComunidade}>
          <Text style={styles.tituloSecao}>Comunidade Interna</Text>
          <TouchableOpacity 
            style={styles.cardChat} 
            onPress={() => navesgarPara('ChatEstagiarios')}
          >
            <View style={styles.headerChatCard}>
              <View style={styles.iconeChatCirculo}>
                <MaterialCommunityIcons name="forum" size={28} color="#FFF" />
              </View>
              <View style={styles.infoChatCard}>
                <Text style={styles.tituloChatCard}>Chat dos Estagiários</Text>
                <Text style={styles.subtituloChatCard}>Compartilhe dúvidas, gírias e curiosidades</Text>
              </View>
            </View>
            <View style={styles.rodapeChatCard}>
              <Text style={styles.textoSugestao}>Clique para sugerir tópicos ou novos termos 📝</Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#003366" />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* NAV BAR INFERIOR */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Home')}>
          <MaterialCommunityIcons name="home" size={26} color="#003366" />
          <Text style={styles.tabTextoAtivo}>Início</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('ChatEstagiarios')}>
          <MaterialCommunityIcons name="forum-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabItem} onPress={() => navesgarPara('Perfil')}>
          <MaterialCommunityIcons name="account-circle-outline" size={26} color="#666" />
          <Text style={styles.tabTexto}>Perfil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FA' },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 65 : 55,
    paddingBottom: 50, 
    paddingHorizontal: 20,
    backgroundColor: '#EAEFF3',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  tituloApp: { 
    fontSize: 24, fontWeight: 'bold', color: '#003366', letterSpacing: 1.2, marginTop: 12, textAlign: 'center', flex: 1 
  },
  botaoLogout: { marginTop: 12, padding: 4, width: 35, alignItems: 'flex-end' },
  botaoAdminContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#002244',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  textoAdminBotao: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  containerPesquisa: { paddingHorizontal: 20, marginTop: -24, marginBottom: 10, zIndex: 10 },
  barraPesquisa: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 12, height: 48, elevation: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4,
  },
  iconePesquisa: { marginRight: 8 },
  inputPesquisa: { flex: 1, fontSize: 15, color: '#333' },
  containerResultados: { backgroundColor: '#FFF', borderRadius: 12, marginTop: 5, padding: 10, elevation: 5 },
  itemResultado: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F4F8', gap: 10 },
  textoItemResultadoContainer: { flex: 1 },
  textoTermoResultado: { fontSize: 14, fontWeight: 'bold', color: '#003366' },
  textoDescricaoResultado: { fontSize: 12, color: '#666' },
  textoNenhumResultado: { fontSize: 13, color: '#888', textAlign: 'center', paddingVertical: 10 },
  secaoAtalhos: { paddingHorizontal: 20, marginTop: 35, marginBottom: 20 },
  linhaAtalhos: { flexDirection: 'row', justifyContent: 'flex-start', flexWrap: 'nowrap', gap: 6, marginBottom: 10 },
  tituloSecao: { fontSize: 18, fontWeight: 'bold', color: '#003366', marginBottom: 16 },
  tagAtalho: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  textoTag: { color: '#FFF', fontSize: 11, fontWeight: '600' },
  gridMenus: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginVertical: 25, gap: 12 },
  cardMenu: { flex: 1, alignItems: 'center' },
  iconeCardContainer: { 
    width: '100%', 
    aspectRatio: 1, 
    borderRadius: 16, 
    justifyContent: 'center', 
    alignItems: 'center', 
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  imagemMenuPrincipal: {
    width: '60%',
    height: '60%',
  },
  textoCard: { fontSize: 10, fontWeight: 'bold', color: '#444', marginTop: 8, textAlign: 'center' },
  secaoComunidade: { paddingHorizontal: 20, marginTop: 10, marginBottom: 30 },
  cardChat: { backgroundColor: '#EBF4FC', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#D0E1FD', elevation: 2 },
  headerChatCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconeChatCirculo: { backgroundColor: '#1071E5', width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center' },
  infoChatCard: { marginLeft: 12, flex: 1 },
  tituloChatCard: { fontSize: 16, fontWeight: 'bold', color: '#003366' },
  subtituloChatCard: { fontSize: 12, color: '#666' },
  rodapeChatCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#D0E1FD', paddingTop: 10 },
  textoSugestao: { fontSize: 12, fontWeight: '500', color: '#003366' },
  tabBar: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', height: 60, backgroundColor: '#E6EEF4', borderTopWidth: 1, borderTopColor: '#D3E0EA' },
  tabItem: { alignItems: 'center', justifyContent: 'center' },
  tabTextoAtivo: { fontSize: 10, fontWeight: 'bold', color: '#003366', marginTop: 2 },
  tabTexto: { fontSize: 10, color: '#666', marginTop: 2 },
});