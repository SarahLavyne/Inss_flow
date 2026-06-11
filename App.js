import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// IMPORTAÇÕES GLOBAIS
import LoginScreen from './src/telas/Tela_login/LoginScreen';
import HomeScreen from './src/telas/Tela_inicio/HomeScreen';
import PerfilScreen from './src/telas/Tela_Perfil/PerfilScreen';
import ChatScreen from './src/telas/Tela_Chat/ChatScreen';

// NOVAS IMPORTAÇÕES DE CHAT DIRETO E LISTAGEM
import ListaUsuariosMensagens from './src/telas/Tela_Chat/ListaUsuariosMensagens';
import ChatPrivado from './src/telas/Tela_Chat/ChatPrivado';

// IMPORTAÇÕES DE CONTEÚDO
import BeneficiosScreen from './src/telas/Tela_Beneficio/BeneficiosScreen';
import SubBeneficiosScreen from './src/telas/Tela_Beneficio/Tela_BPC/SubBeneficiosScreen';
import PensoesScreen from './src/telas/Tela_Beneficio/Tela_Pensao/PensoesScreen';
import WikiScreen from './src/telas/Tela_Wiki/WikiScreen';
import AposentadoriasScreen from './src/telas/Tela_Beneficio/Tela_Aposentadoria/AposentadoriasScreen';
import DetalhamentoAposentadoriasScreen from './src/telas/Tela_Beneficio/Tela_Aposentadoria/DetalhamentoAposentadoriasScreen';
import AuxiliosScreen from './src/telas/Tela_Beneficio/Tela_Auxilio/AuxiliosScreen';
import DetalhamentoAuxiliosScreen from './src/telas/Tela_Beneficio/Tela_Auxilio/DetalhamentoAuxiliosScreen';
import SalarioMaternidadeScreen from './src/telas/Tela_Beneficio/Tela_Maternidade/SalarioMaternidadeScreen';
import DetalhamentoMaternidadeScreen from './src/telas/Tela_Beneficio/Tela_Maternidade/DetalhamentoMaternidadeScreen';
import DetalhamentoBpcScreen from './src/telas/Tela_Beneficio/Tela_BPC/DetalhamentoBpcScreen';
import DetalhamentoPensoesScreen from './src/telas/Tela_Beneficio/Tela_Pensao/DetalhamentoPensoesScreen';
import DicionarioScreen from './src/telas/DIcionario/DicionarioScreen'; 

// IMPORTAÇÕES ADMIN
import AdminDashboard from './src/telas/Telas_adm/AdminDashboard';
import ModerarChat from './src/telas/Telas_adm/ModerarChat';
import GerenciarUsuarios from './src/telas/Telas_adm/GerenciarUsuarios';
import DetalharUsuario from './src/telas/Telas_adm/DetalharUsuario';
import AdicionarUsuario from './src/telas/Telas_adm/AdicionarUsuario';
import DetalharTermo from './src/telas/Telas_adm/DetalharTermo';
import DetalharWiki from './src/telas/Telas_adm/DetalharWiki';
import PerfilAdmin from './src/telas/Telas_adm/PerfilAdmin';

export default function App() {
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [telaAtual, setTelaAtual] = useState('Home');
  const [parametrosAtuais, setParametrosAtuais] = useState({});
  

  const navesgarPara = (nomeTela, params = {}) => {
    if (nomeTela === null) {
      setUsuarioLogado(null);
      setTelaAtual('Home');
      return;
    }
    setParametrosAtuais(params);
    setTelaAtual(nomeTela);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        {!usuarioLogado ? (
          <LoginScreen onLoginSuccess={(dados) => { setUsuarioLogado(dados); }} />
        ) : (
          <View style={{ flex: 1 }}>
            {/* ROTAS GLOBAIS */}
            {telaAtual === 'Home' && <HomeScreen usuarioLogado={usuarioLogado} navesgarPara={navesgarPara} />}
            {telaAtual === 'ChatEstagiarios' && <ChatScreen usuarioLogado={usuarioLogado} navesgarPara={navesgarPara} />}
            {telaAtual === 'Perfil' && <PerfilScreen usuarioLogado={usuarioLogado} navesgarPara={navesgarPara} />}

            {/* NOVAS ROTAS DO MÓDULO DE MENSAGENS DIRETAS */}
            {telaAtual === 'ListaUsuariosMensagens' && (
              <ListaUsuariosMensagens usuarioLogado={usuarioLogado} navesgarPara={navesgarPara} />
            )}
            {telaAtual === 'ChatPrivado' && (
              <ChatPrivado 
                usuarioLogado={usuarioLogado} 
                navesgarPara={navesgarPara} 
                parametros={parametrosAtuais} 
              />
            )}

            {/* ROTAS ADM */}
            {telaAtual === 'AdminDashboard' && <AdminDashboard navesgarPara={navesgarPara} />}
            {telaAtual === 'ModerarChat' && <ModerarChat navesgarPara={navesgarPara} />}
            {telaAtual === 'AdicionarUsuario' && <AdicionarUsuario navesgarPara={navesgarPara} />}
            {telaAtual === 'GerenciarUsuarios' && <GerenciarUsuarios navesgarPara={navesgarPara} />}
            {telaAtual === 'DetalharUsuario' && <DetalharUsuario navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
            {telaAtual === 'DetalharTermo' && <DetalharTermo navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
            {telaAtual === 'DetalharWiki' && <DetalharWiki navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
            {telaAtual === 'PerfilAdmin' && <PerfilAdmin usuarioLogado={usuarioLogado} navesgarPara={navesgarPara} />}

            {/* ROTAS DE CONTEÚDO */}
            {telaAtual === 'Dicionario' && <DicionarioScreen navesgarPara={navesgarPara} usuarioLogado={usuarioLogado} parametros={parametrosAtuais} />}
            {telaAtual === 'Wiki' && <WikiScreen navesgarPara={navesgarPara} usuarioLogado={usuarioLogado} />}
            {telaAtual === 'Beneficios' && <BeneficiosScreen navesgarPara={navesgarPara} />}
            {telaAtual === 'Pensoes' && <PensoesScreen navesgarPara={navesgarPara} />}
            {telaAtual === 'Auxilios' && <AuxiliosScreen navesgarPara={navesgarPara} />}
            {telaAtual === 'Aposentadorias' && <AposentadoriasScreen navesgarPara={navesgarPara} />}
            {telaAtual === 'SalarioMaternidade' && <SalarioMaternidadeScreen navesgarPara={navesgarPara} />}
            
            {/* DETALHAMENTOS */}
            {telaAtual === 'DetalhamentoAposentadorias' && <DetalhamentoAposentadoriasScreen navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
            {telaAtual === 'DetalhamentoAuxilios' && <DetalhamentoAuxiliosScreen navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
            {telaAtual === 'DetalhamentoMaternidade' && <DetalhamentoMaternidadeScreen navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
            {telaAtual === 'SubBeneficios' && <SubBeneficiosScreen navesgarPara={navesgarPara} />}
            {telaAtual === 'DetalhamentoBpc' && <DetalhamentoBpcScreen navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
            {telaAtual === 'DetalhamentoPensoes' && <DetalhamentoPensoesScreen navesgarPara={navesgarPara} parametros={parametrosAtuais} />}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
});