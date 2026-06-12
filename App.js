import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';

const colors = {
  background: '#071116',
  surface: '#0D1B21',
  card: '#12262D',
  primary: '#00ACC1',
  primaryLight: '#62E6F2',
  text: '#F4F8FA',
  muted: '#91A4AD',
  success: '#35C98B',
  warning: '#F4B740',
  danger: '#FF6577',
  border: '#1D3942',
};

const services = [
  { id: 'clinical', title: 'Engenharia Clínica', icon: 'medkit-outline', description: 'Equipamentos médicos, inventário e manutenção.' },
  { id: 'building', title: 'Engenharia Predial', icon: 'business-outline', description: 'Elétrica, hidráulica, estrutura e infraestrutura.' },
  { id: 'climate', title: 'Climatização', icon: 'snow-outline', description: 'Ar-condicionado, temperatura, ruídos e vazamentos.' },
  { id: 'fire', title: 'Sistemas de Incêndio', icon: 'flame-outline', description: 'Alarmes, extintores, sinalização e conformidade.' },
  { id: 'projects', title: 'Projetos Técnicos', icon: 'document-text-outline', description: 'Laudos, projetos, adequações e documentação.' },
  { id: 'operations', title: 'Suporte Operacional', icon: 'headset-outline', description: 'Triagem e coordenação das demandas da clínica.' },
];

const initialTickets = [
  {
    id: 'TL-1048',
    title: 'Ar-condicionado da Sala 3',
    service: 'Climatização',
    status: 'Visita agendada',
    statusColor: colors.primary,
    nextAction: 'Técnico na clínica hoje, entre 14h e 16h',
    impact: 'Operação prejudicada',
    location: 'Unidade Centro · Sala 3',
    timeline: [
      { title: 'Visita confirmada', detail: 'Carlos Mendes fará o atendimento.', time: 'Hoje, 09:40' },
      { title: 'Solicitação avaliada', detail: 'A equipe identificou necessidade de visita.', time: 'Ontem, 17:20' },
      { title: 'Solicitação recebida', detail: 'Protocolo criado e encaminhado.', time: 'Ontem, 16:58' },
    ],
  },
  {
    id: 'TL-1039',
    title: 'Revisão do foco cirúrgico',
    service: 'Engenharia Clínica',
    status: 'Em avaliação',
    statusColor: colors.warning,
    nextAction: 'Próxima atualização até hoje, 12h',
    impact: 'Não impede o atendimento',
    location: 'Unidade Centro · Procedimentos',
    timeline: [
      { title: 'Em avaliação', detail: 'A engenharia clínica analisa as evidências.', time: 'Hoje, 08:15' },
      { title: 'Solicitação recebida', detail: 'Fotos anexadas ao atendimento.', time: 'Hoje, 08:02' },
    ],
  },
];

const AppContext = createContext(null);

function AppProvider({ children }) {
  const [tickets, setTickets] = useState(initialTickets);
  const [user, setUser] = useState(null);

  const createTicket = (draft) => {
    const id = `TL-${1050 + tickets.length}`;
    const ticket = {
      id,
      title: draft.description || draft.service,
      service: draft.service,
      status: 'Solicitação recebida',
      statusColor: colors.success,
      nextAction: 'Análise inicial em até 2 horas',
      impact: draft.impact,
      location: draft.location,
      timeline: [
        {
          title: 'Solicitação recebida',
          detail: 'Nossa equipe já recebeu as informações.',
          time: 'Agora',
        },
      ],
    };
    setTickets((current) => [ticket, ...current]);
    return ticket;
  };

  const value = useMemo(() => ({ tickets, user, setUser, createTicket }), [tickets, user]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function useApp() {
  return useContext(AppContext);
}

function Screen({ children, scroll = true, style }) {
  const content = <View style={[styles.screenContent, style]}>{children}</View>;
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      {scroll ? <ScrollView showsVerticalScrollIndicator={false}>{content}</ScrollView> : content}
    </SafeAreaView>
  );
}

function Brand({ compact = false }) {
  return (
    <View style={styles.brandRow}>
      <LinearGradient colors={[colors.primaryLight, colors.primary]} style={[styles.brandMark, compact && styles.brandMarkSmall]}>
        <Ionicons name="pulse" size={compact ? 18 : 28} color={colors.background} />
      </LinearGradient>
      <View>
        <Text style={[styles.brandName, compact && styles.brandNameSmall]}>ToolLife</Text>
        {!compact && <Text style={styles.brandTagline}>Sua clínica funcionando</Text>}
      </View>
    </View>
  );
}

function Button({ title, onPress, variant = 'primary', icon, disabled }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'ghost' && styles.buttonGhost,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon && <Ionicons name={icon} size={20} color={variant === 'primary' ? colors.background : colors.text} />}
      <Text style={[styles.buttonText, variant !== 'primary' && styles.buttonTextSecondary]}>{title}</Text>
    </Pressable>
  );
}

function SectionTitle({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && (
        <Pressable onPress={onAction}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      )}
    </View>
  );
}

function StatusPill({ label, color = colors.primary }) {
  return (
    <View style={[styles.pill, { borderColor: `${color}66`, backgroundColor: `${color}18` }]}>
      <View style={[styles.pillDot, { backgroundColor: color }]} />
      <Text style={[styles.pillText, { color }]}>{label}</Text>
    </View>
  );
}

function LoginScreen() {
  const { setUser } = useApp();
  const [email, setEmail] = useState('gestor@clinicavitta.com.br');
  const [password, setPassword] = useState('123456');
  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={styles.authScreen}>
        <View style={styles.authHero}>
          <Brand />
          <Text style={styles.authTitle}>Cuidado técnico para quem cuida de pessoas.</Text>
          <Text style={styles.authSubtitle}>Centralize solicitações, fornecedores e atendimentos em um só lugar.</Text>
        </View>
        <View style={styles.authCard}>
          <Text style={styles.cardTitle}>Acesse sua clínica</Text>
          <Text style={styles.fieldLabel}>E-mail</Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            placeholder="seu@email.com"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Senha</Text>
          <TextInput
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            placeholder="Sua senha"
            placeholderTextColor={colors.muted}
            style={styles.input}
          />
          <Pressable><Text style={styles.forgotText}>Esqueci minha senha</Text></Pressable>
          <Button title="Entrar" icon="arrow-forward" onPress={() => setUser({ name: 'Marina', clinic: 'Clínica Vitta' })} />
          <Text style={styles.demoHint}>Versão demonstrativa · use os dados preenchidos</Text>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

function HomeScreen({ navigation }) {
  const { tickets, user } = useApp();
  return (
    <Screen>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.eyebrow}>UNIDADE ATIVA</Text>
          <Text style={styles.clinicName}>{user?.clinic}</Text>
        </View>
        <Pressable style={styles.avatar}><Text style={styles.avatarText}>MS</Text></Pressable>
      </View>
      <Text style={styles.greeting}>Olá, {user?.name}</Text>
      <Text style={styles.pageSubtitle}>Sua operação está sendo acompanhada.</Text>

      <LinearGradient colors={['#123640', '#0D242B']} style={styles.heroCard}>
        <View style={styles.heroGlow} />
        <Text style={styles.heroEyebrow}>CENTRAL DE SUPORTE</Text>
        <Text style={styles.heroTitle}>Como podemos ajudar sua clínica?</Text>
        <Text style={styles.heroText}>Conte o que aconteceu. Nós cuidamos do direcionamento técnico.</Text>
        <Button title="Solicitar atendimento" icon="add-circle-outline" onPress={() => navigation.navigate('Novo chamado')} />
      </LinearGradient>

      <View style={styles.metricRow}>
        <View style={styles.metricCard}><Text style={styles.metricValue}>{tickets.length}</Text><Text style={styles.metricLabel}>Em andamento</Text></View>
        <View style={styles.metricCard}><Text style={[styles.metricValue, { color: colors.success }]}>98%</Text><Text style={styles.metricLabel}>Dentro do prazo</Text></View>
        <View style={styles.metricCard}><Text style={styles.metricValue}>1</Text><Text style={styles.metricLabel}>Visita hoje</Text></View>
      </View>

      <SectionTitle title="Acompanhamento" action="Ver todos" onAction={() => navigation.navigate('Chamados')} />
      {tickets.slice(0, 2).map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} onPress={() => navigation.navigate('Detalhe do chamado', { ticketId: ticket.id })} />
      ))}

      <SectionTitle title="Seu plano" />
      <Pressable style={styles.planCard} onPress={() => navigation.navigate('Planos')}>
        <View style={styles.planIcon}><Ionicons name="shield-checkmark" size={24} color={colors.primaryLight} /></View>
        <View style={styles.flex}>
          <Text style={styles.planName}>Profissional</Text>
          <Text style={styles.planText}>Atendimento prioritário · 2 unidades</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.muted} />
      </Pressable>
      <Pressable style={styles.botCard} onPress={() => navigation.navigate('ToolBot')}>
        <View style={styles.botCardIcon}><Ionicons name="sparkles" size={24} color={colors.background} /></View>
        <View style={styles.flex}>
          <Text style={styles.planName}>Precisa de ajuda para começar?</Text>
          <Text style={styles.planText}>O ToolBot prepara sua solicitação em linguagem simples.</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.primaryLight} />
      </Pressable>
    </Screen>
  );
}

function TicketCard({ ticket, onPress }) {
  return (
    <Pressable style={({ pressed }) => [styles.ticketCard, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.ticketTop}>
        <Text style={styles.ticketId}>{ticket.id}</Text>
        <StatusPill label={ticket.status} color={ticket.statusColor} />
      </View>
      <Text style={styles.ticketTitle}>{ticket.title}</Text>
      <Text style={styles.ticketMeta}>{ticket.service} · {ticket.location}</Text>
      <View style={styles.nextAction}>
        <Ionicons name="time-outline" size={18} color={colors.primaryLight} />
        <Text style={styles.nextActionText}>{ticket.nextAction}</Text>
      </View>
    </Pressable>
  );
}

function ServicesScreen({ navigation }) {
  return (
    <Screen>
      <Text style={styles.pageTitle}>Serviços</Text>
      <Text style={styles.pageSubtitle}>Uma equipe coordenada para cada necessidade da sua clínica.</Text>
      <View style={styles.serviceGrid}>
        {services.map((service) => (
          <Pressable key={service.id} style={styles.serviceCard} onPress={() => navigation.navigate('Detalhe do serviço', { serviceId: service.id })}>
            <View style={styles.serviceIcon}><Ionicons name={service.icon} size={25} color={colors.primaryLight} /></View>
            <Text style={styles.serviceTitle}>{service.title}</Text>
            <Text style={styles.serviceDescription}>{service.description}</Text>
            <View style={styles.learnMore}><Text style={styles.learnMoreText}>Conhecer serviço</Text><Ionicons name="arrow-forward" size={16} color={colors.primary} /></View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function ServiceDetailScreen({ route, navigation }) {
  const service = services.find((item) => item.id === route.params.serviceId);
  return (
    <Screen>
      <View style={styles.detailIcon}><Ionicons name={service.icon} size={34} color={colors.primaryLight} /></View>
      <Text style={styles.pageTitle}>{service.title}</Text>
      <Text style={styles.detailLead}>{service.description}</Text>
      <SectionTitle title="Quando solicitar" />
      {['Falhas ou funcionamento irregular', 'Necessidade de avaliação técnica', 'Manutenção preventiva ou adequação', 'Documentação e orientação especializada'].map((item) => (
        <View key={item} style={styles.checkRow}><Ionicons name="checkmark-circle" size={21} color={colors.success} /><Text style={styles.checkText}>{item}</Text></View>
      ))}
      <View style={styles.infoBox}>
        <Ionicons name="information-circle-outline" size={22} color={colors.primaryLight} />
        <Text style={styles.infoText}>Não sabe se este é o serviço correto? Descreva o problema e nossa equipe fará o direcionamento.</Text>
      </View>
      <Button
        title="Solicitar este serviço"
        icon="add-circle-outline"
        onPress={() => navigation.navigate('Principal', { screen: 'Novo chamado', params: { service: service.title } })}
      />
    </Screen>
  );
}

function NewTicketScreen({ route, navigation }) {
  const { createTicket } = useApp();
  const [service, setService] = useState(route.params?.service || '');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Unidade Centro · Sala de atendimento');
  const [impact, setImpact] = useState('Está prejudicando a operação');

  const submit = () => {
    if (!service || !description.trim()) {
      Alert.alert('Faltam algumas informações', 'Escolha uma situação e conte brevemente o que aconteceu.');
      return;
    }
    const ticket = createTicket({ service, description, location, impact });
    navigation.navigate('Detalhe do chamado', { ticketId: ticket.id, created: true });
  };

  return (
    <Screen>
      <Text style={styles.eyebrow}>NOVA SOLICITAÇÃO</Text>
      <Text style={styles.pageTitle}>O que está acontecendo?</Text>
      <Text style={styles.pageSubtitle}>Não precisa conhecer a área técnica. Escolha a situação mais próxima.</Text>
      <Text style={styles.fieldLabel}>Situação</Text>
      <View style={styles.choiceWrap}>
        {['Equipamento médico', 'Ar-condicionado', 'Elétrica ou estrutura', 'Sistema de incêndio', 'Documento técnico', 'Não sei identificar'].map((item) => (
          <Pressable key={item} onPress={() => setService(item)} style={[styles.choice, service === item && styles.choiceActive]}>
            <Text style={[styles.choiceText, service === item && styles.choiceTextActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.fieldLabel}>Onde está o problema?</Text>
      <TextInput value={location} onChangeText={setLocation} style={styles.input} placeholderTextColor={colors.muted} />
      <Text style={styles.fieldLabel}>O que você percebeu?</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        style={[styles.input, styles.textArea]}
        multiline
        placeholder="Ex.: o ar parou de resfriar desde esta manhã..."
        placeholderTextColor={colors.muted}
      />
      <Text style={styles.fieldLabel}>Como isso afeta o atendimento?</Text>
      {['Não impede o atendimento', 'Está prejudicando a operação', 'Interrompeu um ambiente', 'Pode oferecer risco às pessoas'].map((item) => (
        <Pressable key={item} onPress={() => setImpact(item)} style={styles.radioRow}>
          <Ionicons name={impact === item ? 'radio-button-on' : 'radio-button-off'} size={22} color={impact === item ? colors.primary : colors.muted} />
          <Text style={styles.radioText}>{item}</Text>
        </Pressable>
      ))}
      <View style={styles.attachmentBox}>
        <Ionicons name="camera-outline" size={24} color={colors.primaryLight} />
        <View style={styles.flex}><Text style={styles.attachmentTitle}>Adicionar fotos ou documentos</Text><Text style={styles.attachmentText}>Opcional nesta demonstração</Text></View>
        <Ionicons name="add" size={22} color={colors.primary} />
      </View>
      <Button title="Enviar solicitação" icon="paper-plane-outline" onPress={submit} />
    </Screen>
  );
}

function TicketsScreen({ navigation }) {
  const { tickets } = useApp();
  return (
    <Screen scroll={false}>
      <Text style={styles.pageTitle}>Chamados</Text>
      <Text style={styles.pageSubtitle}>Acompanhe cada atendimento e saiba o próximo passo.</Text>
      <View style={styles.filterRow}>
        <StatusPill label="Em andamento" color={colors.primary} />
        <StatusPill label="Concluídos" color={colors.muted} />
      </View>
      <FlatList
        data={tickets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => <TicketCard ticket={item} onPress={() => navigation.navigate('Detalhe do chamado', { ticketId: item.id })} />}
      />
    </Screen>
  );
}

function TicketDetailScreen({ route }) {
  const { tickets } = useApp();
  const ticket = tickets.find((item) => item.id === route.params.ticketId);
  return (
    <Screen>
      {route.params?.created && (
        <View style={styles.successBanner}><Ionicons name="checkmark-circle" size={24} color={colors.success} /><Text style={styles.successText}>Solicitação enviada com sucesso</Text></View>
      )}
      <View style={styles.ticketTop}><Text style={styles.ticketId}>{ticket.id}</Text><StatusPill label={ticket.status} color={ticket.statusColor} /></View>
      <Text style={styles.pageTitle}>{ticket.title}</Text>
      <Text style={styles.pageSubtitle}>{ticket.service} · {ticket.location}</Text>
      <View style={styles.highlightCard}>
        <Text style={styles.eyebrow}>PRÓXIMA AÇÃO</Text>
        <Text style={styles.highlightTitle}>{ticket.nextAction}</Text>
        <Text style={styles.highlightText}>Responsável agora: Equipe ToolLife</Text>
      </View>
      <View style={styles.detailRow}><Text style={styles.detailLabel}>Impacto informado</Text><Text style={styles.detailValue}>{ticket.impact}</Text></View>
      <SectionTitle title="Linha do tempo" />
      {ticket.timeline.map((event, index) => (
        <View key={`${event.title}-${event.time}`} style={styles.timelineRow}>
          <View style={styles.timelineRail}>
            <View style={[styles.timelineDot, index === 0 && styles.timelineDotActive]} />
            {index < ticket.timeline.length - 1 && <View style={styles.timelineLine} />}
          </View>
          <View style={styles.timelineContent}>
            <Text style={styles.timelineTitle}>{event.title}</Text>
            <Text style={styles.timelineDetail}>{event.detail}</Text>
            <Text style={styles.timelineTime}>{event.time}</Text>
          </View>
        </View>
      ))}
      <Button title="Falar com a equipe" variant="secondary" icon="chatbubble-ellipses-outline" onPress={() => Alert.alert('Atendimento ToolLife', 'Canal humano disponível em dias úteis, das 8h às 18h.')} />
    </Screen>
  );
}

function PlansScreen() {
  const plans = [
    { name: 'Essencial', audience: 'Para consultórios', items: ['Central de solicitações', 'Histórico organizado', 'Suporte remoto'], featured: false },
    { name: 'Profissional', audience: 'Para clínicas em crescimento', items: ['Atendimento prioritário', 'Múltiplos usuários', 'Relatórios e prevenção'], featured: true },
    { name: 'Premium', audience: 'Para operações críticas', items: ['SLA superior', 'Gestor dedicado', 'Múltiplas unidades'], featured: false },
  ];
  return (
    <Screen>
      <Text style={styles.pageTitle}>Planos</Text>
      <Text style={styles.pageSubtitle}>Cobertura técnica para o nível de operação da sua clínica.</Text>
      {plans.map((plan) => (
        <View key={plan.name} style={[styles.pricingCard, plan.featured && styles.pricingCardFeatured]}>
          {plan.featured && <Text style={styles.recommended}>SEU PLANO ATUAL</Text>}
          <Text style={styles.pricingName}>{plan.name}</Text>
          <Text style={styles.pricingAudience}>{plan.audience}</Text>
          {plan.items.map((item) => <View key={item} style={styles.checkRow}><Ionicons name="checkmark" size={20} color={colors.success} /><Text style={styles.checkText}>{item}</Text></View>)}
          <Button title={plan.featured ? 'Plano ativo' : 'Falar com especialista'} variant={plan.featured ? 'ghost' : 'secondary'} disabled={plan.featured} onPress={() => Alert.alert('Consultoria comercial', 'Nossa equipe entrará em contato para entender a operação da sua clínica.')} />
        </View>
      ))}
    </Screen>
  );
}

function ProfileScreen({ navigation }) {
  const { user, setUser } = useApp();
  const rows = [
    ['business-outline', 'Clínica e unidades', 'Clínica Vitta · 2 unidades'],
    ['notifications-outline', 'Notificações', 'Atualizações operacionais ativas'],
    ['shield-checkmark-outline', 'Plano e contrato', 'Profissional'],
    ['help-circle-outline', 'Ajuda e suporte', 'Fale com a equipe ToolLife'],
  ];
  return (
    <Screen>
      <Text style={styles.pageTitle}>Perfil</Text>
      <View style={styles.profileCard}>
        <View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>MS</Text></View>
        <View><Text style={styles.profileName}>{user?.name} Souza</Text><Text style={styles.profileRole}>Gestora administrativa</Text></View>
      </View>
      {rows.map(([icon, title, subtitle]) => (
        <Pressable key={title} style={styles.menuRow} onPress={() => title === 'Plano e contrato' && navigation.navigate('Planos')}>
          <Ionicons name={icon} size={23} color={colors.primaryLight} />
          <View style={styles.flex}><Text style={styles.menuTitle}>{title}</Text><Text style={styles.menuSubtitle}>{subtitle}</Text></View>
          <Ionicons name="chevron-forward" size={19} color={colors.muted} />
        </Pressable>
      ))}
      <Button title="Sair da demonstração" variant="ghost" icon="log-out-outline" onPress={() => setUser(null)} />
    </Screen>
  );
}

function ToolBotScreen({ navigation }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Olá, sou o ToolBot. Posso ajudar a identificar o serviço certo, preparar uma solicitação ou consultar um atendimento.' },
  ]);
  const send = () => {
    if (!message.trim()) return;
    setMessages((current) => [...current, { from: 'user', text: message }, { from: 'bot', text: 'Entendi. Vou fazer algumas perguntas para direcionar sua solicitação com segurança. Isso está impedindo algum atendimento agora?' }]);
    setMessage('');
  };
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.botHeader}><Brand compact /><Text style={styles.botStatus}>Assistente de triagem</Text></View>
      <ScrollView contentContainerStyle={styles.chatContent}>
        {messages.map((item, index) => <View key={index} style={[styles.message, item.from === 'user' ? styles.userMessage : styles.botMessage]}><Text style={styles.messageText}>{item.text}</Text></View>)}
        <Pressable style={styles.humanHelp} onPress={() => Alert.alert('Atendimento humano', 'Vamos conectar você com a equipe responsável.')}><Ionicons name="headset-outline" size={20} color={colors.primaryLight} /><Text style={styles.humanHelpText}>Prefiro falar com uma pessoa</Text></Pressable>
      </ScrollView>
      <View style={styles.chatInputRow}>
        <TextInput value={message} onChangeText={setMessage} style={styles.chatInput} placeholder="Descreva o que aconteceu..." placeholderTextColor={colors.muted} />
        <Pressable style={styles.sendButton} onPress={send}><Ionicons name="send" size={20} color={colors.background} /></Pressable>
      </View>
    </SafeAreaView>
  );
}

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabIcons = {
  Início: ['home', 'home-outline'],
  Serviços: ['grid', 'grid-outline'],
  'Novo chamado': ['add-circle', 'add-circle-outline'],
  Chamados: ['list-circle', 'list-circle-outline'],
  Perfil: ['person', 'person-outline'],
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: colors.primaryLight,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color }) => <Ionicons name={tabIcons[route.name][focused ? 0 : 1]} size={route.name === 'Novo chamado' ? 29 : 23} color={color} />,
      })}
    >
      <Tab.Screen name="Início" component={HomeScreen} />
      <Tab.Screen name="Serviços" component={ServicesScreen} />
      <Tab.Screen name="Novo chamado" component={NewTicketScreen} />
      <Tab.Screen name="Chamados" component={TicketsScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { user } = useApp();
  return (
    <NavigationContainer theme={{ ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.background, card: colors.surface, primary: colors.primary } }}>
      <RootStack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.background }, headerTintColor: colors.text, headerShadowVisible: false, contentStyle: { backgroundColor: colors.background } }}>
        {!user ? (
          <RootStack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <RootStack.Screen name="Principal" component={MainTabs} options={{ headerShown: false }} />
            <RootStack.Screen name="Detalhe do serviço" component={ServiceDetailScreen} />
            <RootStack.Screen name="Detalhe do chamado" component={TicketDetailScreen} />
            <RootStack.Screen name="Planos" component={PlansScreen} />
            <RootStack.Screen name="ToolBot" component={ToolBotScreen} />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return <AppProvider><RootNavigator /></AppProvider>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.background },
  screenContent: { padding: 20, paddingBottom: 110 },
  authScreen: { minHeight: 760, justifyContent: 'center' },
  authHero: { marginBottom: 28 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandMark: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  brandMarkSmall: { width: 36, height: 36, borderRadius: 12 },
  brandName: { color: colors.text, fontSize: 29, fontWeight: '800', letterSpacing: -1 },
  brandNameSmall: { fontSize: 21 },
  brandTagline: { color: colors.primaryLight, fontSize: 12, marginTop: -2 },
  authTitle: { color: colors.text, fontSize: 34, lineHeight: 40, fontWeight: '800', letterSpacing: -1.1, marginTop: 32 },
  authSubtitle: { color: colors.muted, fontSize: 16, lineHeight: 24, marginTop: 12 },
  authCard: { backgroundColor: colors.surface, borderRadius: 24, padding: 20, borderWidth: 1, borderColor: colors.border },
  cardTitle: { color: colors.text, fontSize: 21, fontWeight: '700', marginBottom: 20 },
  fieldLabel: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  input: { minHeight: 52, borderRadius: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 15, color: colors.text, fontSize: 15 },
  textArea: { minHeight: 112, textAlignVertical: 'top', paddingTop: 14 },
  forgotText: { color: colors.primaryLight, fontSize: 13, fontWeight: '600', textAlign: 'right', marginVertical: 14 },
  demoHint: { color: colors.muted, textAlign: 'center', fontSize: 12, marginTop: 14 },
  button: { minHeight: 52, borderRadius: 15, backgroundColor: colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, marginTop: 16, paddingHorizontal: 18 },
  buttonSecondary: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.primary },
  buttonGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.background, fontWeight: '800', fontSize: 15 },
  buttonTextSecondary: { color: colors.text },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.55 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  eyebrow: { color: colors.primaryLight, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  clinicName: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: 3 },
  avatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.primaryLight, fontWeight: '800' },
  greeting: { color: colors.text, fontSize: 29, fontWeight: '800', letterSpacing: -0.8, marginTop: 28 },
  pageTitle: { color: colors.text, fontSize: 29, lineHeight: 35, fontWeight: '800', letterSpacing: -0.8 },
  pageSubtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 6, marginBottom: 20 },
  heroCard: { borderRadius: 25, padding: 22, overflow: 'hidden', borderWidth: 1, borderColor: '#1F4C57', marginTop: 22 },
  heroGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: '#00ACC122', right: -45, top: -75 },
  heroEyebrow: { color: colors.primaryLight, fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  heroTitle: { color: colors.text, fontSize: 25, lineHeight: 30, fontWeight: '800', marginTop: 10, maxWidth: 300 },
  heroText: { color: '#B6C8CE', fontSize: 14, lineHeight: 21, marginTop: 8 },
  metricRow: { flexDirection: 'row', gap: 9, marginTop: 14 },
  metricCard: { flex: 1, backgroundColor: colors.surface, borderRadius: 17, padding: 13, borderWidth: 1, borderColor: colors.border, minHeight: 91 },
  metricValue: { color: colors.primaryLight, fontSize: 24, fontWeight: '800' },
  metricLabel: { color: colors.muted, fontSize: 11, lineHeight: 15, marginTop: 5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 12 },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '800' },
  sectionAction: { color: colors.primaryLight, fontSize: 13, fontWeight: '700' },
  ticketCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 17, borderWidth: 1, borderColor: colors.border, marginBottom: 12 },
  ticketTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  ticketId: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 0.7 },
  ticketTitle: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 13 },
  ticketMeta: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 },
  pill: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 9, paddingVertical: 5, flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 10, fontWeight: '800' },
  nextAction: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 14, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 },
  nextActionText: { color: '#C4D3D8', fontSize: 12, flex: 1 },
  planCard: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border },
  botCard: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: '#102B32', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#1C5662', marginTop: 12 },
  botCardIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  planIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#00ACC118', alignItems: 'center', justifyContent: 'center' },
  planName: { color: colors.text, fontWeight: '800', fontSize: 15 },
  planText: { color: colors.muted, fontSize: 12, marginTop: 3 },
  serviceGrid: { gap: 12 },
  serviceCard: { backgroundColor: colors.surface, borderRadius: 21, padding: 18, borderWidth: 1, borderColor: colors.border },
  serviceIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: '#00ACC116', alignItems: 'center', justifyContent: 'center' },
  serviceTitle: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 14 },
  serviceDescription: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 6 },
  learnMore: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  learnMoreText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  detailIcon: { width: 66, height: 66, borderRadius: 21, backgroundColor: '#00ACC118', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  detailLead: { color: colors.muted, fontSize: 16, lineHeight: 24, marginTop: 9 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  checkText: { color: '#CFDADF', fontSize: 14, flex: 1 },
  infoBox: { backgroundColor: '#00ACC112', borderRadius: 17, padding: 15, flexDirection: 'row', gap: 11, borderWidth: 1, borderColor: '#00ACC144', marginTop: 18 },
  infoText: { color: '#BED5DA', fontSize: 13, lineHeight: 19, flex: 1 },
  choiceWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { borderRadius: 22, paddingHorizontal: 13, paddingVertical: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  choiceActive: { backgroundColor: '#00ACC122', borderColor: colors.primary },
  choiceText: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  choiceTextActive: { color: colors.primaryLight },
  radioRow: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: 1, borderBottomColor: colors.border },
  radioText: { color: colors.text, fontSize: 13 },
  attachmentBox: { flexDirection: 'row', gap: 12, alignItems: 'center', borderRadius: 17, padding: 15, borderStyle: 'dashed', borderWidth: 1, borderColor: colors.primary, marginTop: 18 },
  attachmentTitle: { color: colors.text, fontSize: 13, fontWeight: '700' },
  attachmentText: { color: colors.muted, fontSize: 11, marginTop: 2 },
  filterRow: { flexDirection: 'row', gap: 9, marginBottom: 14 },
  listContent: { paddingBottom: 180 },
  successBanner: { backgroundColor: '#35C98B18', borderWidth: 1, borderColor: '#35C98B55', borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  successText: { color: colors.success, fontWeight: '800' },
  highlightCard: { backgroundColor: '#00ACC115', borderRadius: 20, borderWidth: 1, borderColor: '#00ACC144', padding: 18, marginTop: 22 },
  highlightTitle: { color: colors.text, fontSize: 18, lineHeight: 25, fontWeight: '800', marginTop: 8 },
  highlightText: { color: colors.muted, fontSize: 12, marginTop: 7 },
  detailRow: { backgroundColor: colors.surface, padding: 16, borderRadius: 17, borderWidth: 1, borderColor: colors.border, marginTop: 12 },
  detailLabel: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  detailValue: { color: colors.text, fontSize: 14, fontWeight: '700', marginTop: 5 },
  timelineRow: { flexDirection: 'row', minHeight: 94 },
  timelineRail: { width: 26, alignItems: 'center' },
  timelineDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: colors.border, marginTop: 4 },
  timelineDotActive: { backgroundColor: colors.primary, borderWidth: 3, borderColor: '#004D58' },
  timelineLine: { width: 2, flex: 1, backgroundColor: colors.border, marginVertical: 4 },
  timelineContent: { flex: 1, paddingBottom: 20 },
  timelineTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  timelineDetail: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  timelineTime: { color: '#657A83', fontSize: 10, marginTop: 5 },
  pricingCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 19, marginBottom: 14 },
  pricingCardFeatured: { borderColor: colors.primary, backgroundColor: '#0E252B' },
  recommended: { color: colors.primaryLight, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 10 },
  pricingName: { color: colors.text, fontSize: 22, fontWeight: '800' },
  pricingAudience: { color: colors.muted, fontSize: 13, marginTop: 3, marginBottom: 17 },
  profileCard: { flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: colors.surface, padding: 18, borderRadius: 20, borderWidth: 1, borderColor: colors.border, marginVertical: 20 },
  profileAvatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#00ACC122', alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { color: colors.primaryLight, fontSize: 18, fontWeight: '900' },
  profileName: { color: colors.text, fontSize: 17, fontWeight: '800' },
  profileRole: { color: colors.muted, fontSize: 12, marginTop: 4 },
  menuRow: { flexDirection: 'row', gap: 13, alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  menuSubtitle: { color: colors.muted, fontSize: 11, marginTop: 3 },
  botHeader: { padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  botStatus: { color: colors.success, fontSize: 11, fontWeight: '700' },
  chatContent: { padding: 18, gap: 12 },
  message: { maxWidth: '84%', borderRadius: 18, padding: 14 },
  botMessage: { backgroundColor: colors.card, alignSelf: 'flex-start', borderBottomLeftRadius: 5 },
  userMessage: { backgroundColor: '#006A78', alignSelf: 'flex-end', borderBottomRightRadius: 5 },
  messageText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  humanHelp: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', padding: 12, borderRadius: 15, borderWidth: 1, borderColor: colors.border },
  humanHelpText: { color: colors.primaryLight, fontSize: 12, fontWeight: '700' },
  chatInputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
  chatInput: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: colors.card, paddingHorizontal: 14, color: colors.text },
  sendButton: { width: 48, height: 48, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  tabBar: { height: 72, paddingTop: 7, paddingBottom: 9, backgroundColor: '#0A171C', borderTopColor: colors.border },
  tabLabel: { fontSize: 9, fontWeight: '700' },
});
